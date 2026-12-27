import type { WidgetElement } from "@/types/editor";
import { layoutCalendar, layoutCountdown } from "./widgetModel";

/**
 * Kiểu vẽ thêm cho lịch và đếm ngược, dùng chung cho trang xem thiệp (HTML) và trình thiết kế (Konva)
 * để hai bên luôn giống nhau.
 */

/** Lịch ẩn tháng và thứ thì các hàng ngày dùng hết chiều cao khung. */
export const calendarLayout = (el: WidgetElement, weeks: number) => {
  const { width, height } = el.size;
  const base = layoutCalendar(width, height, weeks);
  if (el.calendarHeader !== false) return { ...base, header: true };
  return { ...base, header: false, titleHeight: 0, weekdayHeight: 0, rowHeight: (height - base.padding * 2) / Math.max(weeks, 1) };
};

/**
 * Vệt cọ hình trái tim trong hộp 0..1: hai dấu vân tay chồng nhau và hai giọt nhỏ phía trên.
 * Mỗi mảnh là [đường vẽ, độ đậm]; độ đậm khác nhau tạo chỗ loang như màu nước.
 */
export const BRUSH_HEART: ReadonlyArray<readonly [string, number]> = [
  ["M0.60 0.90 C0.40 0.88 0.10 0.66 0.03 0.46 C-0.01 0.30 0.10 0.20 0.26 0.24 C0.46 0.29 0.72 0.52 0.78 0.70 C0.81 0.82 0.72 0.91 0.60 0.90 Z", 0.86],
  ["M0.56 0.90 C0.44 0.86 0.44 0.66 0.50 0.46 C0.56 0.26 0.70 0.08 0.85 0.09 C1.00 0.11 1.02 0.32 0.95 0.50 C0.88 0.70 0.70 0.94 0.56 0.90 Z", 0.72],
  ["M0.40 0.13 C0.35 0.09 0.33 0.04 0.37 0.02 C0.39 0.01 0.41 0.03 0.41 0.04 C0.42 0.02 0.45 0.02 0.46 0.04 C0.47 0.07 0.43 0.11 0.40 0.13 Z", 0.9],
  ["M0.43 0.17 a0.018 0.018 0 1 0 0.036 0 a0.018 0.018 0 1 0 -0.036 0 Z", 0.9],
];

/** Tim đánh dấu ngày cưới rộng bằng mấy phần ô (vệt cọ loang ra ngoài ô một chút). */
export const markerSize = (el: WidgetElement, colWidth: number, rowHeight: number) =>
  Math.min(colWidth, rowHeight) * (el.dayMarker === "brush" ? 1.08 : 0.92);

/** Đếm ngược kiểu "small": số và nhãn cùng cỡ, nét thường, nhãn viết thường. "column": như "small" nhưng bốn ô xếp dọc. */
export const countdownBoxes = (el: WidgetElement) => {
  const { width, height } = el.size;
  const style = el.countdownStyle ?? "boxes";
  if (style !== "small" && style !== "column") {
    return layoutCountdown(width, height, style).map((box) => ({ ...box, y: 0, small: false }));
  }
  const column = style === "column";
  const gap = height * 0.07;
  const boxHeight = column ? (height - gap * 3) / 4 : height;
  return layoutCountdown(width, height, "boxes").map((box, i) => {
    const boxWidth = column ? width : box.width;
    const size = Math.min(boxHeight * (column ? 0.27 : 0.22), boxWidth * 0.26);
    const top = (boxHeight - size * 2.6) / 2;
    return {
      ...box,
      x: column ? 0 : box.x,
      y: column ? i * (boxHeight + gap) : 0,
      width: boxWidth,
      height: boxHeight,
      small: true,
      label: box.label.toLocaleLowerCase("vi"),
      valueSize: size,
      labelSize: size,
      valueY: top,
      labelY: top + size * 1.35,
    };
  });
};
