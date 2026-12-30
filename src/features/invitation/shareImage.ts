import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {
  isUploadedPhoto,
  SHARE_CROP_RATIO,
  SHARE_CROP_TOP,
  SHARE_HEIGHT,
  SHARE_PORTRAIT_RATIO,
  SHARE_PORTRAIT_TOP,
  SHARE_WIDTH,
  TEMPLATE_PHOTO,
} from "./shareFrame";

const MAX_BYTES = 15 * 1024 * 1024;

/** Đọc ảnh gốc: ảnh mẫu từ thư mục public, ảnh khách tải lên từ API. Địa chỉ khác thì trả `null`. */
export async function readSharePhoto(url: string, apiBase: string): Promise<Buffer | null> {
  if (TEMPLATE_PHOTO.test(url)) {
    return readFile(path.join(process.cwd(), "public/assets/images/templates", url.slice("/assets/images/templates/".length)));
  }
  if (!isUploadedPhoto(url, apiBase)) return null;
  const res = await fetch(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) });
  if (!res.ok || Number(res.headers.get("content-length")) > MAX_BYTES) return null;
  const photo = Buffer.from(await res.arrayBuffer());
  return photo.length > MAX_BYTES ? null : photo;
}

/** Dựng ảnh JPEG 1200×630 từ ảnh gốc. JPEG vì không phải ứng dụng chat nào cũng đọc được WebP. */
export async function composeShareImage(photo: Buffer): Promise<Buffer> {
  // Xoay đúng chiều ảnh chụp bằng điện thoại và thu nhỏ trước khi ghép
  const { data, info } = await sharp(photo)
    .autoOrient()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .png({ compressionLevel: 1 })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const jpeg = { quality: 84, mozjpeg: true };

  const cut = (ratio: number, top: number) => {
    const w = Math.min(width, Math.round(height * ratio));
    const h = Math.min(height, Math.round(width / ratio));
    return sharp(data).extract({ left: Math.round((width - w) / 2), top: Math.round((height - h) * top), width: w, height: h });
  };

  if (width / height >= SHARE_CROP_RATIO) {
    return cut(SHARE_WIDTH / SHARE_HEIGHT, SHARE_CROP_TOP).resize(SHARE_WIDTH, SHARE_HEIGHT).jpeg(jpeg).toBuffer();
  }
  const portrait = await cut(Math.max(SHARE_PORTRAIT_RATIO, Math.min(width / height, 1)), SHARE_PORTRAIT_TOP)
    .resize({ height: SHARE_HEIGHT })
    .toBuffer();
  return sharp(data)
    .resize(SHARE_WIDTH, SHARE_HEIGHT, { fit: "cover", position: "top" })
    .blur(40)
    .modulate({ brightness: 0.92 })
    .composite([{ input: portrait }])
    .jpeg(jpeg)
    .toBuffer();
}
