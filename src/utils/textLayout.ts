/**
 * Text Layout
 * Đo khung chữ bằng chính Konva (cùng cách vẽ trên canvas) để khung luôn ôm vừa nội dung:
 * - Chiều cao = chiều cao các dòng chữ sau khi xuống dòng theo chiều ngang khung.
 * - Chiều ngang không nhỏ hơn từ dài nhất, tránh bẻ giữa chữ ("ADVENTU / RE").
 * Kích thước ở đây là vùng nội dung (element.size), chưa gồm padding.
 */

import Konva from "konva";
import { TextElement } from "@/types/editor";
import { curveBoxSize } from "./textCurve";

const MIN_WIDTH = 20;

type TextMetrics = Pick<
  TextElement,
  "content" | "fontFamily" | "fontSize" | "fontWeight" | "fontStyle" | "lineHeight" | "letterSpacing"
>;

/** fontStyle theo cú pháp Konva ("bold italic"…), dùng chung cho đo và vẽ */
export const konvaFontStyle = (el: Pick<TextElement, "fontWeight" | "fontStyle">) =>
  `${el.fontWeight >= 700 ? "bold" : ""} ${el.fontStyle === "italic" ? "italic" : ""}`.trim() ||
  "normal";

// Dùng lại một node Konva để đo, không tạo mới mỗi lần
let probe: Konva.Text | null = null;
const getProbe = () => {
  if (!probe) probe = new Konva.Text({ wrap: "word" });
  return probe;
};

const applyFont = (node: Konva.Text, el: TextMetrics) =>
  node.setAttrs({
    fontFamily: el.fontFamily,
    fontSize: el.fontSize,
    fontStyle: konvaFontStyle(el),
    lineHeight: el.lineHeight,
    letterSpacing: el.letterSpacing,
    padding: 0,
  });

/** Độ rộng từ dài nhất (để khung không bẻ giữa một từ) */
export const measureLongestWord = (el: TextMetrics): number => {
  if (typeof window === "undefined") return 0;
  const node = applyFont(getProbe(), el);
  const words = el.content.split(/\s+/).filter(Boolean);
  let max = 0;
  for (const word of words) {
    node.setAttrs({ text: word, width: undefined, wrap: "none" });
    max = Math.max(max, node.width());
  }
  return Math.ceil(max);
};

/** Độ rộng tự nhiên của dòng dài nhất khi không tự xuống dòng */
export const measureNaturalWidth = (el: TextMetrics): number => {
  if (typeof window === "undefined") return 0;
  const node = applyFont(getProbe(), el);
  node.setAttrs({ text: el.content || " ", width: undefined, wrap: "none" });
  return Math.ceil(node.width());
};

/** Chiều cao nội dung khi xuống dòng theo `width` */
export const measureTextHeight = (el: TextMetrics, width: number): number => {
  if (typeof window === "undefined") return 0;
  const node = applyFont(getProbe(), el);
  node.setAttrs({ text: el.content || " ", width, height: undefined, wrap: "word" });
  return Math.ceil(Math.max(node.height(), el.fontSize * el.lineHeight));
};

/** Chữ uốn cong vẽ theo cung tròn, không xuống dòng: khung tính theo cung (xem utils/textCurve) */
export const isFreeformText = (el: TextElement) => el.textEffect?.type === "curve";

/** Khung không có chữ (chỉ dùng nền hoặc viền làm thẻ, khung trang trí): không có gì để ôm nên giữ kích thước đã đặt */
export const isEmptyFrame = (el: TextElement) => !el.content.trim();

/**
 * Kích thước vùng nội dung ôm vừa chữ cho một chiều ngang mong muốn.
 * `maxWidth` giới hạn trên (thường là chiều ngang canvas trừ padding).
 */
export const fitTextSize = (
  el: TextElement,
  desiredWidth = el.size.width,
  maxWidth = Infinity,
): { width: number; height: number } => {
  const minWidth = Math.min(Math.max(MIN_WIDTH, measureLongestWord(el)), maxWidth);
  const width = Math.round(Math.min(Math.max(desiredWidth, minWidth), Math.max(maxWidth, minWidth)));
  return { width, height: isEmptyFrame(el) ? el.size.height : measureTextHeight(el, width) };
};

/**
 * Khung chữ sau khi ôm lại nội dung, giữ đúng chỗ trên thiệp:
 * - Chiều ngang phải nới ra (từ dài hơn khung) thì nới về phía ngược với kiểu căn
 *   (căn giữa nới đều hai bên, căn phải nới sang trái).
 * - Chiều cao đổi thì giữ mép trên ("top", khi người dùng gõ thêm dòng)
 *   hoặc giữ tâm ("center", khi đo lại thiết kế cũ để chữ không xê dịch).
 * Có tính góc xoay: dịch theo trục của chính phần tử.
 */
export const fitTextElement = (
  el: TextElement,
  options: { anchor?: "top" | "center"; maxWidth?: number } = {},
): TextElement => {
  if (typeof window === "undefined") return el;
  if (isEmptyFrame(el)) return el;
  if (isFreeformText(el)) return fitCurvedText(el);
  const { width, height } = fitTextSize(el, el.size.width, options.maxWidth);
  if (width === el.size.width && height === el.size.height) return el;

  const dw = width - el.size.width;
  const shiftX = dw > 0 ? (el.textAlign === "center" ? dw / 2 : el.textAlign === "right" ? dw : 0) : 0;
  const shiftY = options.anchor === "center" ? (height - el.size.height) / 2 : 0;
  const rad = (el.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  return {
    ...el,
    size: { width, height },
    position: {
      x: el.position.x - shiftX * cos + shiftY * sin,
      y: el.position.y - shiftX * sin - shiftY * cos,
    },
  };
};

/**
 * Phần cung dài hơn dòng chữ: Konva bỏ hẳn chữ cuối nếu cung không đủ chỗ cho cả khoảng giãn sau chữ đó,
 * và nó cộng bề rộng từng chữ một (không tính kerning) nên có khi dài hơn cả dòng một chút.
 */
const curveSlack = (el: TextElement) => 2 * Math.max(el.letterSpacing, 0) + el.fontSize * 0.2;

/**
 * Chữ cong: khung vừa khít cung tròn (dài bằng dòng chữ), giữ nguyên tâm khi đổi độ cong / cỡ chữ
 * để chữ cong quanh chỗ cũ chứ không trôi đi.
 */
const fitCurvedText = (el: TextElement): TextElement => {
  const { width, height } = curveBoxSize(
    measureNaturalWidth(el) + curveSlack(el),
    el.fontSize,
    el.textEffect?.curveAmount ?? 0,
    el.lineHeight,
  );
  if (width === el.size.width && height === el.size.height) return el;
  const shiftX = (width - el.size.width) / 2;
  const shiftY = (height - el.size.height) / 2;
  const rad = (el.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    ...el,
    size: { width, height },
    position: {
      x: el.position.x - shiftX * cos + shiftY * sin,
      y: el.position.y - shiftX * sin - shiftY * cos,
    },
  };
};

/** Các thuộc tính làm đổi kích thước chữ: đổi một trong số này thì đo lại khung */
export const TEXT_LAYOUT_KEYS = [
  "content",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "lineHeight",
  "letterSpacing",
  "size",
  "padding",
  "textEffect",
] as const;
