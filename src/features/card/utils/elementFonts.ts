import type { EditorElement } from "@/types/editor";

/** Các font một phần tử dùng, để tải trước khi vẽ. */
export const elementFonts = (el: EditorElement): string[] => {
  if (el.type === "text") return [el.fontFamily];
  if (el.type === "widget") return el.titleFontFamily ? [el.fontFamily, el.titleFontFamily] : [el.fontFamily];
  return [];
};
