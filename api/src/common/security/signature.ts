import { createHmac, timingSafeEqual } from 'crypto';

/** So hai chuoi bi mat, thoi gian so khong phu thuoc vi tri ky tu sai */
export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export const hmacHex = (secret: string, payload: unknown) =>
  createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
