/**
 * Element Bounds
 * Khung thật của phần tử trên canvas, dùng chung cho căn chỉnh, hút cạnh, xoay và thanh công cụ.
 * Gốc toạ độ của phần tử là góc trên-trái (trước khi xoay); Konva xoay quanh gốc này.
 */

import { EditorElement, Position } from "@/types/editor";

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Kích thước khung ngoài: chữ cộng thêm padding (size của chữ chỉ là vùng nội dung) */
export const outerSize = (el: EditorElement) => {
  if (el.type === "text" && el.padding) {
    return {
      width: el.size.width + el.padding.left + el.padding.right,
      height: el.size.height + el.padding.top + el.padding.bottom,
    };
  }
  return el.size;
};

/** Đổi điểm trong hệ toạ độ của phần tử (chưa xoay) sang toạ độ canvas */
export const toWorld = (
  origin: Position,
  rotation: number,
  local: Position,
): Position => {
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: origin.x + local.x * cos - local.y * sin,
    y: origin.y + local.x * sin + local.y * cos,
  };
};

/** Bốn góc của phần tử trên canvas (đã tính xoay) */
export const elementCorners = (el: EditorElement, origin = el.position): Position[] => {
  const { width: w, height: h } = outerSize(el);
  return [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ].map((p) => toWorld(origin, el.rotation, p));
};

/** Tâm phần tử trên canvas */
export const elementCenter = (el: EditorElement, origin = el.position): Position => {
  const { width: w, height: h } = outerSize(el);
  return toWorld(origin, el.rotation, { x: w / 2, y: h / 2 });
};

/** Khung bao thẳng trục (đã tính xoay) */
export const elementBox = (el: EditorElement, origin = el.position): Box => {
  const pts = elementCorners(el, origin);
  return {
    left: Math.min(...pts.map((p) => p.x)),
    top: Math.min(...pts.map((p) => p.y)),
    right: Math.max(...pts.map((p) => p.x)),
    bottom: Math.max(...pts.map((p) => p.y)),
  };
};

/** Khung bao chung của nhiều phần tử */
export const unionBox = (boxes: Box[]): Box | null =>
  boxes.length === 0
    ? null
    : {
        left: Math.min(...boxes.map((b) => b.left)),
        top: Math.min(...boxes.map((b) => b.top)),
        right: Math.max(...boxes.map((b) => b.right)),
        bottom: Math.max(...boxes.map((b) => b.bottom)),
      };

/**
 * Xoay phần tử thêm `delta` độ quanh điểm `pivot` (dùng cho xoay nhóm / nhiều phần tử).
 * Trả về gốc và góc mới; khung phần tử giữ nguyên kích thước.
 */
export const rotateAround = (
  el: EditorElement,
  pivot: Position,
  delta: number,
): { position: Position; rotation: number } => {
  const { width: w, height: h } = outerSize(el);
  const center = elementCenter(el);
  const rad = (delta * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = center.x - pivot.x;
  const dy = center.y - pivot.y;
  const newCenter = { x: pivot.x + dx * cos - dy * sin, y: pivot.y + dx * sin + dy * cos };
  const rotation = normalizeAngle(el.rotation + delta);
  const half = toWorld({ x: 0, y: 0 }, rotation, { x: w / 2, y: h / 2 });
  return { position: { x: newCenter.x - half.x, y: newCenter.y - half.y }, rotation };
};

/** Đưa góc về khoảng (-180, 180] */
export const normalizeAngle = (deg: number) => {
  const a = ((((deg + 180) % 360) + 360) % 360) - 180;
  return a === -180 ? 180 : Math.round(a * 100) / 100;
};
