import type { CanvasSettings, EditorElement } from "@/types/editor";

/**
 * Gom và thay màu đang dùng trên thiệp.
 * Duyệt sâu mọi thuộc tính của phần tử + cài đặt nền; chỉ tính giá trị là nguyên chuỗi mã hex
 * (#rgb, #rrggbb, #rrggbbaa) nên không đụng vào nội dung chữ hay đường dẫn ảnh.
 */

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** #ABC → #aabbcc; #rrggbbff → #rrggbb; giá trị không phải hex → null */
export const normalizeHex = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!HEX_RE.test(v)) return null;
  let hex = v.toLowerCase();
  if (hex.length === 4) hex = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  if (hex.length === 9 && hex.endsWith("ff")) hex = hex.slice(0, 7);
  return hex;
};

type Obj = Record<string, unknown>;

/** Nhóm thuộc tính đang tắt / không hiện (viền dày 0, bóng tắt, hiệu ứng "none") — màu trong đó không thấy trên thiệp */
const isHidden = (obj: Obj) =>
  obj.enabled === false ||
  obj.type === "none" ||
  obj.style === "none" ||
  (typeof obj.width === "number" && obj.width <= 0 && "color" in obj);

/** Thuộc tính màu không hiện vì độ dày bằng 0 (vd. stroke khi strokeWidth = 0) */
const isHiddenKey = (obj: Obj, key: string) =>
  key === "stroke" && typeof obj.strokeWidth === "number" && obj.strokeWidth <= 0;

const walk = (value: unknown, visit: (hex: string) => void) => {
  const hex = normalizeHex(value);
  if (hex) return visit(hex);
  if (Array.isArray(value)) value.forEach((v) => walk(v, visit));
  else if (value && typeof value === "object") {
    const obj = value as Obj;
    if (isHidden(obj)) return;
    for (const [k, v] of Object.entries(obj)) if (!isHiddenKey(obj, k)) walk(v, visit);
  }
};

const replaceDeep = <T,>(value: T, from: string, to: string): T => {
  if (normalizeHex(value) === from) return to as T;
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((v) => {
      const r = replaceDeep(v, from, to);
      if (r !== v) changed = true;
      return r;
    });
    return (changed ? next : value) as T;
  }
  if (value && typeof value === "object") {
    const obj = value as Obj;
    // Chỉ đổi màu đang thấy — giữ nguyên màu của viền / bóng / hiệu ứng đang tắt
    if (isHidden(obj)) return value;
    let changed = false;
    const next: Obj = {};
    for (const [k, v] of Object.entries(obj)) {
      const r = isHiddenKey(obj, k) ? v : replaceDeep(v, from, to);
      if (r !== v) changed = true;
      next[k] = r;
    }
    return (changed ? next : value) as T;
  }
  return value;
};

export interface CardColor {
  hex: string;
  /** Số phần tử dùng màu này (nền thiệp tính là một) */
  count: number;
}

/** Danh sách màu trên thiệp, dùng nhiều nhất lên trước */
export const collectCardColors = (
  elements: EditorElement[],
  canvasSettings: CanvasSettings,
): CardColor[] => {
  const counts = new Map<string, number>();
  const countOwner = (owner: unknown) => {
    const seen = new Set<string>();
    walk(owner, (hex) => seen.add(hex));
    seen.forEach((hex) => counts.set(hex, (counts.get(hex) ?? 0) + 1));
  };
  elements.forEach(countOwner);
  countOwner({ bg: canvasSettings.backgroundColor, icon: canvasSettings.backgroundMusic?.iconColor });
  return [...counts.entries()]
    .map(([hex, count]) => ({ hex, count }))
    .sort((a, b) => b.count - a.count || a.hex.localeCompare(b.hex));
};

/** Thay mọi chỗ dùng màu `from` bằng `to`; trả về đối tượng mới (giữ nguyên tham chiếu chỗ không đổi) */
export const replaceCardColor = (
  elements: EditorElement[],
  canvasSettings: CanvasSettings,
  from: string,
  to: string,
) => ({
  elements: elements.map((el) => replaceDeep(el, from, to)),
  canvasSettings: replaceDeep(canvasSettings, from, to),
});

/** Màu sáng (cần chữ tối để đọc được) */
export const isLightColor = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
};
