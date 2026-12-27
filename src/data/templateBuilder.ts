/**
 * Bộ hàm dựng mẫu thiệp / khối mẫu bằng code: toạ độ viết như CSS (xoay quanh tâm),
 * mỗi phần tử có sẵn hiệu ứng xuất hiện. Dùng cho các mẫu trong data/editorTemplates.ts và data/sectionBlocks.ts.
 */

import type {
  AnimationType,
  ClickAction,
  EditorElement,
  ElementAnimation,
  ImageElement,
  ShapeElement,
  TextElement,
  WidgetElement,
  WidgetKind,
} from "@/types/editor";
import {
  createImageElement,
  createShapeElement,
  createTextElement,
  createWidgetElement,
} from "@/features/editor/store/helpers/elementHelpers";
import { MAX_CURVE_TURN } from "@/utils/textCurve";

export const WHITE = "#ffffff";
export const INK = "#1f1f1f";

export const unsplash = (id: string, width = 1000) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`;

/** Ảnh cưới mẫu: cùng một cặp đôi (nhân vật tạo bằng AI), đã cắt sẵn theo từng kiểu khung. */
export const couplePhoto = (
  name: "cover" | "walk" | "walk-square" | "lake" | "lake-square" | "bride" | "groom" | "faces" | "hands" | "smile" | "bouquet",
) => `/assets/images/templates/couple/${name}.webp`;

/** Sáu ảnh vuông cho khối album */
export const COUPLE_ALBUM = [
  couplePhoto("cover"),
  couplePhoto("walk-square"),
  couplePhoto("bouquet"),
  couplePhoto("hands"),
  couplePhoto("lake-square"),
  couplePhoto("bride"),
];

/** Bo đều bốn góc. */
export const round = (r: number) => ({ topLeft: r, topRight: r, bottomLeft: r, bottomRight: r });

/** Vòm: bo tròn hai góc trên của khung rộng `w`. */
export const arch = (w: number, base = 0) => ({ topLeft: w / 2, topRight: w / 2, bottomLeft: base, bottomRight: base });

/** [left, top, width, height, rotation?] — toạ độ như CSS: phần tử xoay quanh tâm. */
export type Box = [number, number, number, number, number?];

/** Đổi sang toạ độ Konva: xoay quanh góc trên-trái. */
export const place = ([left, top, width, height, rotation = 0]: Box) => {
  const r = (rotation * Math.PI) / 180;
  const cx = left + width / 2;
  const cy = top + height / 2;
  const dx = -width / 2;
  const dy = -height / 2;
  return {
    position: {
      x: cx + dx * Math.cos(r) - dy * Math.sin(r),
      y: cy + dx * Math.sin(r) + dy * Math.cos(r),
    },
    size: { width, height },
    rotation,
  };
};

/**
 * Khung và độ cong cho một dòng chữ chạy theo đường tròn tâm (cx, cy) bán kính `radius`, giữa dòng nằm ở góc `angle`
 * (độ, 0 = đỉnh, dương = theo chiều kim đồng hồ). `span` là góc cung chữ chiếm, chừa rộng hơn chữ một chút.
 * `below`: chữ võng xuống theo nửa dưới đường tròn, `angle` tính từ đáy.
 */
export const onCircle = (cx: number, cy: number, radius: number, size: number, span: number, angle = 0, below = false): { box: Box; curve: number } => {
  const half = (span * Math.PI) / 360;
  const width = 2 * radius * (span > 180 ? 1 : Math.sin(half)) + size;
  const height = radius * (1 - Math.cos(half)) + size;
  const turn = (angle * Math.PI) / 180;
  // Từ tâm đường tròn tới tâm khung, trước khi xoay
  const reach = (radius + size / 2 - height / 2) * (below ? -1 : 1);
  const x = cx + reach * Math.sin(turn);
  const y = cy - reach * Math.cos(turn);
  const amount = (span / 360 / MAX_CURVE_TURN) * 100;
  // Làm tròn để máy chủ và trình duyệt vẽ ra cùng một con số
  const r = (n: number) => Math.round(n * 100) / 100;
  return { box: [r(x - width / 2), r(y - height / 2), r(width), r(height), angle], curve: r(below ? -amount : amount) };
};

export const anim = (type: AnimationType, delay = 0): ElementAnimation => ({
  enabled: true,
  continuous: false,
  type,
  duration: 1.3,
  delay,
});

export interface TextStyle {
  font: string;
  size: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  align?: TextElement["textAlign"];
  spacing?: number;
  lineHeight?: number;
  /** Bóng mờ để chữ đọc được trên ảnh (mặc định bật cho chữ trắng) */
  shadow?: boolean;
  /** Khuôn có mã hồ sơ cưới (`{cô dâu}`…), xem features/wedding-profile/tokens.ts */
  bind?: string;
  /** Nền, bo góc, khoảng đệm: dùng làm nút hoặc tấm nền bo góc (để trống nội dung) */
  bg?: string;
  radius?: number;
  pad?: number;
  /** Viền mảnh quanh khung chữ */
  outline?: { width: number; color: string; style?: TextElement["border"]["style"] };
  click?: ClickAction;
  /** Gắn với hồ sơ cưới, vd. "ceremony:1" để nút chỉ đường theo địa chỉ lễ 1 */
  profile?: string;
  opacity?: number;
  /** Độ cong của chữ (-100..100), khung lấy từ `onCircle` */
  curve?: number;
}

/**
 * Tạo một bộ dựng: các hàm text/photo/decor/widget thêm phần tử vào `elements`
 * theo thứ tự vẽ (phần tử sau nằm trên). `idPrefix` để id dễ đọc khi debug.
 */
export const createBuilder = (idPrefix: string, eventDate = "2027-05-20T11:00") => {
  const elements: EditorElement[] = [];

  const push = (el: Omit<EditorElement, "id" | "zIndex">) => {
    const index = elements.length + 1;
    elements.push({ ...el, id: `${idPrefix}-${index}`, zIndex: index } as EditorElement);
  };

  const text = (content: string, box: Box, s: TextStyle, animation: AnimationType = "slideUp", delay = 0) =>
    push(
      createTextElement({
        content,
        ...place(box),
        fontFamily: s.font,
        fontSize: s.size,
        fontWeight: s.bold ? 700 : 400,
        fontStyle: s.italic ? "italic" : "normal",
        textAlign: s.align ?? "center",
        color: s.color ?? INK,
        letterSpacing: s.spacing ?? 0,
        lineHeight: s.lineHeight ?? 1.3,
        padding: { top: 0, right: 0, bottom: 0, left: 0 },
        shadow: {
          enabled: s.shadow ?? s.color === WHITE,
          x: 0,
          y: 1,
          blur: 6,
          color: s.color === WHITE ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.8)",
        },
        animation: anim(animation, delay),
        ...(s.bind && { bindText: s.bind }),
        ...(s.bg && { backgroundColor: s.bg }),
        ...(s.radius && { borderRadius: { topLeft: s.radius, topRight: s.radius, bottomLeft: s.radius, bottomRight: s.radius } }),
        ...(s.pad && { padding: { top: s.pad, right: s.pad, bottom: s.pad, left: s.pad } }),
        ...(s.outline && { border: { style: "solid" as const, ...s.outline, position: "all" as const } }),
        ...(s.click && { clickAction: s.click }),
        ...(s.profile && { bindProfile: s.profile }),
        ...(s.opacity !== undefined && { opacity: s.opacity }),
        ...(s.curve && { textEffect: { ...createTextElement().textEffect, type: "curve" as const, curveAmount: s.curve } }),
      }),
    );

  const photo = (src: string, box: Box, animation: AnimationType = "slideUp", delay = 0.2, extra?: Partial<ImageElement>) =>
    push(
      createImageElement(src, {
        alt: "Ảnh cưới",
        ...place(box),
        objectFit: "cover",
        animation: anim(animation, delay),
        ...extra,
      }),
    );

  const decor = (name: string, box: Box, animation: AnimationType = "slideUp", delay = 0.2) =>
    push(
      createImageElement(`/assets/images/decor/${name}.svg`, {
        alt: "Họa tiết",
        ...place(box),
        objectFit: "fill",
        animation: anim(animation, delay),
      }),
    );

  const widget = (kind: WidgetKind, box: Box, overrides: Partial<WidgetElement> = {}) => {
    // Chiều cao 0 = lấy chiều cao mặc định của tiện ích (vd. form xác nhận tham dự)
    const size = box[3] ? undefined : createWidgetElement(kind).size;
    push(
      createWidgetElement(kind, {
        ...place(box),
        ...(size && { size: { width: box[2], height: size.height } }),
        eventDate,
        animation: anim("slideUp", 0.3),
        ...overrides,
      }),
    );
  };

  const shape = (
    shapeType: ShapeElement["shapeType"],
    box: Box,
    overrides: Partial<ShapeElement> = {},
    animation: AnimationType = "slideUp",
    delay = 0.2,
  ) =>
    push(
      createShapeElement(shapeType, {
        ...place(box),
        animation: anim(animation, delay),
        ...overrides,
      }),
    );

  /** Gom các phần tử thêm trong `draw` thành một nhóm để kéo cùng nhau trong editor. */
  const group = (groupId: string, draw: () => void) => {
    const from = elements.length;
    draw();
    elements.slice(from).forEach((el) => {
      el.groupId = groupId;
    });
  };

  /**
   * Ảnh chụp lấy liền đặt nghiêng: khung giấy, ảnh và chú thích ở chân khung xoay cùng nhau quanh tâm khung.
   * Chú thích là [chữ, khoảng cách từ đỉnh khung, chiều cao, kiểu chữ].
   */
  const polaroid = (
    groupId: string,
    src: string,
    [left, top, width, height, rotation = 0]: Box,
    { paper = "#f8f6f2", margin = 9, foot = 40 }: { paper?: string; margin?: number; foot?: number } = {},
    captions: [content: string, top: number, height: number, style: TextStyle][] = [],
    delay = 0.2,
  ) => {
    const rad = (rotation * Math.PI) / 180;
    // Khung con tính từ góc khung chưa xoay → khung cùng góc xoay, đúng chỗ trên tấm ảnh
    const inside = (x: number, y: number, w: number, h: number): Box => {
      const dx = x + w / 2 - width / 2;
      const dy = y + h / 2 - height / 2;
      const cx = left + width / 2 + dx * Math.cos(rad) - dy * Math.sin(rad);
      const cy = top + height / 2 + dx * Math.sin(rad) + dy * Math.cos(rad);
      return [cx - w / 2, cy - h / 2, w, h, rotation];
    };
    group(groupId, () => {
      shape(
        "rectangle",
        [left, top, width, height, rotation],
        { fill: paper, stroke: "transparent", strokeWidth: 0, shadow: { enabled: true, x: 0, y: 4, blur: 12, color: "rgba(40,30,20,0.28)" } },
        "fadeIn",
        delay,
      );
      photo(src, inside(margin, margin, width - margin * 2, height - margin - foot), "fadeIn", delay);
      captions.forEach(([content, y, h, style]) => text(content, inside(margin, y, width - margin * 2, h), style, "fadeIn", delay));
    });
  };

  return { elements, text, photo, decor, widget, shape, group, polaroid };
};
