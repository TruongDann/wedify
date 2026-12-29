import type { CSSProperties } from "react";
import type { CanvasSettings } from "@/types/editor";
import { isCssGradient } from "@/utils/gradient";

/** Nền cho khoảng chừa dưới thiệp: nối tiếp màu, dải chuyển màu hoặc ảnh nền lặp dọc của thiệp để không lộ dải trắng */
export const cardTailStyle = (settings: Partial<CanvasSettings>, displayWidth: number): CSSProperties => {
  const { backgroundColor: color, backgroundImage: image, width = 500, height = 0 } = settings;
  const cardHeight = (height * displayWidth) / width;
  if (image) {
    return {
      backgroundColor: isCssGradient(color) ? undefined : color,
      backgroundImage: `url(${JSON.stringify(image)})`,
      backgroundRepeat: "repeat-y",
      backgroundSize: "100% auto",
      backgroundPosition: `0 ${-cardHeight}px`,
    };
  }
  if (isCssGradient(color)) return { backgroundImage: color, backgroundRepeat: "no-repeat", backgroundSize: `100% ${cardHeight}px`, backgroundPosition: "bottom" };
  return { backgroundColor: color };
};
