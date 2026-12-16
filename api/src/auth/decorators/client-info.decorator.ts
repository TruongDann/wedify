import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/** Thiet bi gui request, luu vao phien dang nhap de nguoi dung nhan ra may cua minh. Chi de hien thi, khong dung de xac thuc. */
export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

const firstHeader = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || null;

export function getClientInfo(req: Request): ClientInfo {
  // Sau Cloudflare Tunnel: IP that cua khach nam o CF-Connecting-IP / X-Forwarded-For
  const forwarded = firstHeader(req.headers['x-forwarded-for'])?.split(',')[0]?.trim() || null;
  const ip = firstHeader(req.headers['cf-connecting-ip']) ?? forwarded ?? req.socket?.remoteAddress ?? null;
  return {
    userAgent: firstHeader(req.headers['user-agent'])?.slice(0, 512) ?? null,
    ipAddress: ip ? ip.replace(/^::ffff:/, '').slice(0, 64) : null,
  };
}

export const Client = createParamDecorator((_data: unknown, ctx: ExecutionContext): ClientInfo =>
  getClientInfo(ctx.switchToHttp().getRequest<Request>()),
);
