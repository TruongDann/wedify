import { uploadPhoto } from "@/lib/upload";

// Ảnh khách thêm trong editor nằm thẳng trong nội dung thiệp dưới dạng data URL để dùng được ngay cả khi chưa
// đăng nhập. API chỉ nhận 5MB mỗi lần lưu, nên trước khi lưu phải tải từng ảnh lên và thay bằng link.
// Hoạ tiết SVG là chữ, nhẹ, máy chủ không nhận tải lên: để nguyên.
const EMBEDDED_IMAGE = /^data:image\/(?!svg)[^,]*;base64,/;

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
/** Giới hạn của `POST /uploads/photos` */
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_EDGE = 3000;
const PARALLEL_UPLOADS = 3;

/** data URL → link đã tải lên trong phiên này: lưu lại, hoàn tác hoặc thử lại thì không tải lần nữa */
const uploaded = new Map<string, string>();

const findEmbedded = (value: unknown, found = new Set<string>()): Set<string> => {
  if (typeof value === "string") {
    if (EMBEDDED_IMAGE.test(value)) found.add(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => findEmbedded(item, found));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => findEmbedded(item, found));
  }
  return found;
};

/** Ảnh quá nặng hoặc sai định dạng (vd. PNG lớn sau khi cắt, AVIF): thu nhỏ và nén lại thành WEBP, giữ nền trong suốt. */
const recompress = async (blob: Blob): Promise<Blob> => {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("Không nén được ảnh"))), "image/webp", 0.9),
  );
};

const uploadEmbedded = async (dataUrl: string) => {
  let blob = await (await fetch(dataUrl)).blob();
  if (!ACCEPTED_TYPES.includes(blob.type) || blob.size > MAX_BYTES) blob = await recompress(blob);
  const extension = blob.type.split("/")[1];
  uploaded.set(dataUrl, await uploadPhoto(new File([blob], `photo.${extension}`, { type: blob.type })));
};

/**
 * Tải lên mọi ảnh còn nhúng trong `content`. Ảnh nào lỗi thì dừng và báo lỗi; các ảnh đã xong được nhớ lại,
 * bấm lưu lần nữa sẽ làm tiếp từ đó.
 */
export const uploadEmbeddedImages = async (content: unknown, onProgress?: (done: number, total: number) => void) => {
  const queue = [...findEmbedded(content)].filter((src) => !uploaded.has(src));
  const total = queue.length;
  if (!total) return;
  let done = 0;
  onProgress?.(done, total);
  const worker = async () => {
    for (let src = queue.shift(); src; src = queue.shift()) {
      try {
        await uploadEmbedded(src);
      } catch (error) {
        queue.length = 0;
        // fetch báo TypeError khi mất mạng / không tới được máy chủ
        throw error instanceof TypeError
          ? new Error(`Mất kết nối khi tải ảnh (xong ${done}/${total}). Bấm lưu lần nữa để tải tiếp.`)
          : error;
      }
      onProgress?.(++done, total);
    }
  };
  await Promise.all(Array.from({ length: Math.min(PARALLEL_UPLOADS, total) }, worker));
};

/** Thay các ảnh nhúng đã tải lên bằng link. Phần không đổi giữ nguyên tham chiếu để không vẽ lại thừa. */
export const withUploadedImages = <T>(value: T): T => {
  if (typeof value === "string") return (uploaded.get(value) as T | undefined) ?? value;
  if (Array.isArray(value)) {
    const next = value.map((item) => withUploadedImages(item));
    return next.some((item, i) => item !== value[i]) ? (next as T) : value;
  }
  if (value && typeof value === "object") {
    let changed = false;
    const next = Object.fromEntries(
      Object.entries(value).map(([key, item]) => {
        const replaced = withUploadedImages(item);
        if (replaced !== item) changed = true;
        return [key, replaced];
      }),
    );
    return changed ? (next as T) : value;
  }
  return value;
};
