import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { WORDPRESS_SECRET } from "./wordpress";

export function safeEqual(a: string | null | undefined, b: string) {
  const left = Buffer.from(a ?? "");
  const right = Buffer.from(b);
  return right.length > 0 && left.length === right.length && timingSafeEqual(left, right);
}

/** Link xem trước do WordPress ký (wedify-headless/publish.php), hết hạn sau 12 giờ */
export function isValidPreview(id: string, expires: string | undefined, sig: string | undefined) {
  if (!WORDPRESS_SECRET || !/^\d+$/.test(id) || !/^\d+$/.test(expires ?? "") || Number(expires) * 1000 < Date.now()) return false;
  return safeEqual(sig, createHmac("sha256", WORDPRESS_SECRET).update(`${id}.${expires}`).digest("hex"));
}
