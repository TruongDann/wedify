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
