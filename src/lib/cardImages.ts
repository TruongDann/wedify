// Ảnh khách tự tải lên trong nội dung thiệp. Giữ đồng bộ với api/src/common/card-images.ts.
// Tính: ảnh nhúng thẳng (data:) và ảnh đã tải lên /uploads/images. Không tính: ảnh mẫu, ảnh thư viện,
// link ngoài và nền hoạ tiết SVG của Wedify (data:image/svg+xml;charset=...).
const OWN_IMAGE = /^data:image\/[^,]*;base64,|\/uploads\/images\/[^/]+$/;

// Bản gốc giữ lại để hoàn tác xoá nền, không phải một ảnh nữa trên thiệp
const SKIP_KEYS = new Set(["originalSrc"]);

/** Các ảnh khác nhau khách đã tải lên; một ảnh dùng nhiều chỗ chỉ tính một lần. */
export function ownImages(content: unknown): Set<string> {
  const found = new Set<string>();
  const walk = (value: unknown) => {
    if (typeof value === "string") {
      if (OWN_IMAGE.test(value)) found.add(value);
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) if (!SKIP_KEYS.has(key)) walk(child);
    }
  };
  walk(content);
  return found;
}

// Ảnh dùng được làm ảnh đại diện: ảnh chụp của mẫu (đặt tên shot-, photo-, wide- hoặc nằm trong couple/) hoặc ảnh có link riêng.
// Bỏ họa tiết của Wedify, SVG và ảnh nhúng thẳng (Zalo, Messenger không tải được data:).
const isPhoto = (src: unknown): src is string =>
  typeof src === "string" &&
  !/\.svg(?:[?#]|$)/i.test(src) &&
  (/^https?:\/\//i.test(src) || /^\/assets\/images\/templates\/(?:couple\/(?!bouquet|cover)|[^/]+\/(?:shot|photo|wide)-)/.test(src));

/**
 * Ảnh đại diện của thiệp khi chủ thiệp chưa tự chọn. Zalo, Messenger cắt ảnh theo khung ngang nên ưu tiên
 * ảnh ngang đầu tiên (rộng từ 60% trang), rồi ảnh rộng đầu tiên, cuối cùng là ảnh lớn nhất. Ảnh tách nền xếp sau cùng.
 * Dùng cho ảnh chia sẻ link, danh sách thiệp và trang khách.
 */
export function cardPhoto(content: unknown): string | null {
  const { canvasSettings, elements } = (content ?? {}) as { canvasSettings?: { width?: number }; elements?: unknown };
  if (!Array.isArray(elements)) return null;
  const pageWidth = Number(canvasSettings?.width) || 500;
  const photos = elements
    .filter((el) => el?.type === "image" && el.opacity !== 0 && isPhoto(el.src))
    .map((el) => ({
      src: el.src as string,
      y: Number(el.position?.y) || 0,
      width: Number(el.size?.width) || 0,
      height: Number(el.size?.height) || 0,
      cutout: el.objectFit === "contain",
    }));
  const wide = photos.filter((photo) => !photo.cutout && photo.width >= pageWidth * 0.6).sort((a, b) => a.y - b.y);
  const largest = [...photos].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  return (wide.find((photo) => photo.width >= photo.height * 1.2) ?? wide[0] ?? largest)?.src ?? null;
}
