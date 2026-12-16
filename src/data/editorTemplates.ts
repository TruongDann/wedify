/**
 * Danh sách mẫu thiệp dùng chung cho tab "Mẫu" trong editor và thư viện mẫu ở Dashboard.
 * Thêm mẫu mới: dựng bằng data/templateBuilder.ts rồi thêm vào EDITOR_TEMPLATES.
 */

import type { EditorElement, Template } from "@/types/editor";
import {
  createImageElement,
  createShapeElement,
  createTextElement,
  createWidgetElement,
} from "@/features/editor/store/helpers/elementHelpers";
import { ivoryKeepsakeTemplate } from "./ivoryKeepsakeTemplate";
import { oliveGroveTemplate } from "./oliveGroveTemplate";

export const EDITOR_TEMPLATES: Template[] = [oliveGroveTemplate, ivoryKeepsakeTemplate];

export const getEditorTemplate = (id: string | null | undefined): Template | null =>
  (id && EDITOR_TEMPLATES.find((template) => template.id === id)) || null;

/** Đường dẫn mở editor với mẫu đã chọn. */
export const editorTemplateHref = (id: string) => `/editor?template=${encodeURIComponent(id)}`;

/** Bổ sung thuộc tính còn thiếu cho phần tử mẫu (mẫu có thể chỉ khai báo một phần). */
export const withTemplateDefaults = (el: EditorElement): EditorElement => {
  const base = (() => {
    switch (el.type) {
      case "text":
        return createTextElement();
      case "image":
        return createImageElement(el.src);
      case "shape":
        return createShapeElement(el.shapeType);
      case "widget":
        return createWidgetElement(el.widget);
      default:
        return {};
    }
  })();
  return { ...base, ...el } as EditorElement;
};
