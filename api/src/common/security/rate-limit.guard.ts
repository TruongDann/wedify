import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { clientIp } from './client-ip';
import { RateLimitService, TooManyRequestsException } from './rate-limit.service';

interface RateLimitRule {
  /** So luot toi da trong `windowSeconds`, tinh theo IP va tung route */
  limit: number;
  windowSeconds: number;
}

const RATE_LIMIT_KEY = 'rateLimit';

/** Gioi han rieng cho route de bi lam dung. Nhieu khach co the chung mot IP (wifi nha hang, 4G) nen dung dat qua chat. */
export const RateLimit = (limit: number, windowSeconds: number) =>
  SetMetadata(RATE_LIMIT_KEY, { limit, windowSeconds } satisfies RateLimitRule);

/** Bo qua moi gioi han: anh, video cua thiep (mot thiep co hang tram anh) va webhook thanh toan */
export const SkipRateLimit = () => SetMetadata(RATE_LIMIT_KEY, false);

/** Tong so request cua mot IP, moi route cong lai */
const GLOBAL: RateLimitRule = { limit: 900, windowSeconds: 60 };

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private limits: RateLimitService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const rule = this.reflector.getAllAndOverride<RateLimitRule | false | undefined>(RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (rule === false) return true;

    const http = context.switchToHttp();
    const ip = clientIp(http.getRequest<Request>()) ?? 'unknown';
    try {
      this.limits.consume(`ip:${ip}`, GLOBAL.limit, GLOBAL.windowSeconds);
      if (rule) {
        const route = `${context.getClass().name}.${context.getHandler().name}`;
        this.limits.consume(`route:${route}:${ip}`, rule.limit, rule.windowSeconds);
      }
    } catch (error) {
      if (error instanceof TooManyRequestsException) {
        http.getResponse<Response>().setHeader('Retry-After', String(error.retryAfter));
      }
      throw error;
    }
    return true;
  }
}
