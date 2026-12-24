import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { allowedOrigins } from '../common/security/origins';

/**
 * Khong cho trang web khac nhung thang anh, video, nhac cua khach.
 * Khong co Referer thi van tra: robot xem truoc link (Zalo, Facebook), trinh phat nhac, mo thang link.
 */
@Injectable()
export class HotlinkGuard implements CanActivate {
  private readonly hosts: Set<string>;

  constructor(config: ConfigService) {
    const own = config.get<string>('PUBLIC_API_URL', 'http://localhost:4000/api/v1');
    this.hosts = new Set([...allowedOrigins(config), own].flatMap((url) => (URL.canParse(url) ? [new URL(url).host] : [])));
  }

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const referer = http.getRequest<Request>().headers.referer;
    if (!referer || !URL.canParse(referer) || this.hosts.has(new URL(referer).host)) return true;
    // Cloudflare khong duoc giu lai loi nay roi tra cho khach that
    http.getResponse<Response>().setHeader('Cache-Control', 'no-store');
    throw new ForbiddenException('Không được nhúng tệp này từ trang khác');
  }
}
