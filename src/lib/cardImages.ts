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
