import type { CookieOptions, Request, Response } from 'express';

/**
 * Phien dang nhap cua trinh duyet nam trong cookie HttpOnly: JavaScript tren trang (ke ca ma doc chen vao) khong doc duoc.
 * SameSite=Strict nen web va API phai chung ten mien goc (vd wedify.vn va api.wedify.vn).
 */
const PRODUCTION = process.env.NODE_ENV === 'production';
// __Host-: chi chinh ten mien API dat duoc cookie nay, trang khac cung ten mien goc khong ghi de duoc
const PREFIX = PRODUCTION ? '__Host-' : '';
const NAMES = { access: `${PREFIX}wedify_access`, refresh: `${PREFIX}wedify_refresh` };
const OPTIONS: CookieOptions = { httpOnly: true, sameSite: 'strict', secure: PRODUCTION, path: '/' };

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** Trinh duyet luon gui Origin khi POST tu trang web; Postman, script thi khong */
export const isBrowser = (req: Request) => Boolean(req.headers.origin);

/** Cookie het han cung luc voi token ben trong */
const expiryOf = (token: string) => {
  const { exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()) as { exp: number };
  return new Date(exp * 1000);
};

export function setSessionCookies(res: Response, { accessToken, refreshToken }: Tokens) {
  res.cookie(NAMES.access, accessToken, { ...OPTIONS, expires: expiryOf(accessToken) });
  res.cookie(NAMES.refresh, refreshToken, { ...OPTIONS, expires: expiryOf(refreshToken) });
}

export function clearSessionCookies(res: Response) {
  res.clearCookie(NAMES.access, OPTIONS);
  res.clearCookie(NAMES.refresh, OPTIONS);
}

/** Doc token tu cookie. Lenh ghi ma khong ro gui tu trang nao thi khong nhan (Origin la da bi originCheck chan). */
export function cookieToken(req: Request, kind: keyof typeof NAMES): string | null {
  if (!SAFE_METHODS.has(req.method) && !isBrowser(req)) return null;
  const start = `${NAMES[kind]}=`;
  const pair = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(start));
  return pair?.slice(start.length) || null;
}
