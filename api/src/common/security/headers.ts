import type { NextFunction, Request, Response } from 'express';

const DOCS_PATH = '/api/docs';

/** Header an toan cho moi phan hoi. API chi tra JSON va file nen cam trinh duyet chay hay nhung bat cu gi. */
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  // Trang Swagger can chay script cua chinh no
  if (!req.path.startsWith(DOCS_PATH)) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; sandbox");
  }
  next();
}
