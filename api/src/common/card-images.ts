// Anh khach tu tai len trong noi dung thiep (contentJson). Giu dong bo voi src/lib/cardImages.ts.
// Tinh: anh nhung thang (data:) va anh da tai len /uploads/images. Khong tinh: anh mau, anh thu vien,
// link ngoai va nen hoa tiet SVG cua Wedify (data:image/svg+xml;charset=...).
const OWN_IMAGE = /^data:image\/[^,]*;base64,|\/uploads\/images\/[^/]+$/;

// Ban goc giu lai de hoan tac xoa nen, khong phai mot anh nua tren thiep
const SKIP_KEYS = new Set(['originalSrc']);

/** So anh khac nhau khach da tai len; mot anh dung nhieu cho chi tinh mot lan. */
export function countOwnImages(content: unknown): number {
  const found = new Set<string>();
  const walk = (value: unknown) => {
    if (typeof value === 'string') {
      if (OWN_IMAGE.test(value)) found.add(value);
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) if (!SKIP_KEYS.has(key)) walk(child);
    }
  };
  walk(content);
  return found.size;
}

// Anh dung duoc lam anh dai dien: anh chup cua mau (dat ten shot-, photo-, wide- hoac nam trong couple/) hoac anh co link rieng.
// Bo hoa tiet cua Wedify, SVG va anh nhung thang (Zalo, Messenger khong tai duoc data:).
const isPhoto = (src: unknown): src is string =>
  typeof src === 'string' &&
  !/\.svg(?:[?#]|$)/i.test(src) &&
  (/^https?:\/\//i.test(src) || /^\/assets\/images\/templates\/(?:couple\/(?!bouquet|cover)|[^/]+\/(?:shot|photo|wide)-)/.test(src));

/**
 * Anh dai dien cua thiep khi chu thiep chua tu chon. Zalo, Messenger cat anh theo khung ngang nen uu tien
 * anh ngang dau tien (rong tu 60% trang), roi anh rong dau tien, cuoi cung la anh lon nhat. Anh tach nen xep sau cung.
 * Giu dong bo voi cardPhoto trong src/lib/cardImages.ts.
 */
export function cardPhoto(content: unknown): string | null {
  const { canvasSettings, elements } = (content ?? {}) as { canvasSettings?: { width?: number }; elements?: unknown };
  if (!Array.isArray(elements)) return null;
  const pageWidth = Number(canvasSettings?.width) || 500;
  const photos = elements
    .filter((el) => el?.type === 'image' && el.opacity !== 0 && isPhoto(el.src))
    .map((el) => ({
      src: el.src as string,
      y: Number(el.position?.y) || 0,
      width: Number(el.size?.width) || 0,
      height: Number(el.size?.height) || 0,
      cutout: el.objectFit === 'contain',
    }));
  const wide = photos.filter((photo) => !photo.cutout && photo.width >= pageWidth * 0.6).sort((a, b) => a.y - b.y);
  const largest = [...photos].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  return (wide.find((photo) => photo.width >= photo.height * 1.2) ?? wide[0] ?? largest)?.src ?? null;
}
