import type { NextFunction, Request, Response } from 'express';

/**
 * Chan trang web la gui lenh thay nguoi dung (CSRF): cookie dang nhap tu di theo request,
 * nen lenh ghi chi duoc den tu trang cua Wedify. Request khong co Origin (webhook, Postman) di qua, chung khong dung cookie.
 */
export function originCheck(allowed: string[]) {
  const origins = new Set(allowed);
  return (req: Request, res: Response, next: NextFunction) => {
    const { origin, host } = req.headers;
    const isRead = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
    const isOwn = origin === `http://${host}` || origin === `https://${host}`;
    if (isRead || !origin || isOwn || origins.has(origin)) return next();
    res.status(403).json({ statusCode: 403, message: 'Yêu cầu đến từ trang không được phép' });
  };
}
