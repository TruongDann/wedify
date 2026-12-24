import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { clientIp } from '../../common/security/client-ip';

/** Thiet bi gui request, luu vao phien dang nhap de nguoi dung nhan ra may cua minh. Chi de hien thi, khong dung de xac thuc. */
export interface ClientInfo {
  userAgent: string | null;
  ipAddress: string | null;
}

export function getClientInfo(req: Request): ClientInfo {
  return {
    userAgent: req.headers['user-agent']?.slice(0, 512) ?? null,
    ipAddress: clientIp(req),
  };
}

export const Client = createParamDecorator((_data: unknown, ctx: ExecutionContext): ClientInfo =>
  getClientInfo(ctx.switchToHttp().getRequest<Request>()),
);
