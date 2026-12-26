import type { ElementAnimation, TextElement } from "@/types/editor";
import { lunarText } from "@/utils/lunarDate";
import { LED_FONTS, monogramLetters, type LedContent } from "./led";

// Phần tử trên màn hình LED, giống phần tử trong editor thiệp nhưng đo theo % khung để
// khung xem trước nhỏ và vách LED 4K trông giống hệt nhau:
// x / y là tâm phần tử (% khung), width là % bề ngang, size là % chiều cao khung (cqh).

/** text: hộp văn bản · line: đường kẻ trang trí · panel: khung mờ phía sau chữ */
export type LedElementKind = "text" | "line" | "panel";
/** Khung quanh chữ: không / nền sáng mờ / nền tối mờ / vòng tròn (chữ lồng) */
export type LedTextBox = "none" | "light" | "dark" | "ring";
/** Phần tử gắn với thông tin cưới: đổi tên, ngày ở một chỗ là cập nhật theo */
export type LedTextField = "eyebrow" | "names" | "monogram" | "date" | "lunar" | "footer";
export type LedTextAlign = "left" | "center" | "right";

export interface LedElement {
  id: string;
  kind: LedElementKind;
  text: string;
  x: number;
  y: number;
  width: number;
  /** Chữ: cỡ chữ · đường kẻ: độ dày · khung mờ: chiều cao (đều là % chiều cao khung) */
  size: number;
  font: string;
  color: string;
  weight: number;
  italic: boolean;
  align: LedTextAlign;
  /** Giãn chữ (em) */
  spacing: number;
  lineHeight: number;
  upper: boolean;
  shadow: boolean;
  /** Chữ: khung quanh chữ · khung mờ: "light" | "dark" */
  box: LedTextBox;
  opacity: number;
  rotation: number;
  /** Màu theo nền: main = màu chữ, accent = màu nhấn. Đổi nền thì đổi theo; tự chọn màu thì bỏ. */
  tone?: "main" | "accent";
  field?: LedTextField;
  /** Các phần tử cùng groupId là một nhóm: bấm một phần tử là chọn cả nhóm */
  groupId?: string;
  /** Khóa vị trí: không kéo, xoay, đổi cỡ trên khung */
  locked?: boolean;
  // Kiểu chữ như editor thiệp (TextElement). Số đo px tính theo độ phân giải thật của màn hình.
  decoration?: TextElement["textDecoration"];
  /** Màu nền khung chữ; "transparent" hoặc bỏ trống = không nền */
  background?: string;
  padding?: TextElement["padding"];
  border?: TextElement["border"];
  radius?: TextElement["borderRadius"];
  /** Đổ bóng như editor thiệp; chưa có thì dùng bóng mềm mặc định khi shadow = true */
  dropShadow?: TextElement["shadow"];
  /** Hiệu ứng chữ (bóng, nổi, rỗng, viền, vọng, nhiễu, neon, chữ cong) */
  effect?: TextElement["textEffect"];
  /** Hiệu ứng xuất hiện / lặp như editor thiệp */
  animation?: ElementAnimation;
}

export const LED_ELEMENT_LIMIT = 40;

export const newElementId = () => `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const round = (value: number, digits = 2) => Math.round(value * 10 ** digits) / 10 ** digits;

const BASE: Omit<LedElement, "id" | "kind" | "text" | "size" | "font"> = {
  x: 50,
  y: 50,
  width: 80,
  color: "#ffffff",
  weight: 400,
  italic: false,
  align: "center",
  spacing: 0,
  lineHeight: 1.2,
  upper: false,
  shadow: true,
  box: "none",
  opacity: 1,
  rotation: 0,
};

export const makeText = (props: Partial<LedElement> & Pick<LedElement, "text" | "size" | "font">): LedElement => ({
  ...BASE,
  id: newElementId(),
  kind: "text",
  ...props,
});

export const makeLine = (props: Partial<LedElement> = {}): LedElement => ({
  ...BASE,
  id: newElementId(),
  kind: "line",
  text: "",
  font: LED_FONTS.label,
  size: 0.25,
  width: 10,
  shadow: false,
  tone: "accent",
  ...props,
});

export const makePanel = (props: Partial<LedElement> = {}): LedElement => ({
  ...BASE,
  id: newElementId(),
  kind: "panel",
  text: "",
  font: LED_FONTS.label,
  size: 50,
  width: 60,
  shadow: false,
  box: "light",
  ...props,
});

/** Màu thật của phần tử: theo màu chủ đạo của màn hình nếu có tone */
export const elementColor = (element: LedElement, content: Pick<LedContent, "textColor" | "accentColor">) =>
  element.tone === "main" ? content.textColor : element.tone === "accent" ? content.accentColor : element.color;

/** Tên xếp mấy dòng: 1 = một hàng · 2 = chữ nối đầu dòng dưới · 3 = chữ nối đứng riêng một dòng */
export type NamesRows = 1 | 2 | 3;

/** Dòng tên: "Quốc Bảo & Lan Chi" */
export const namesText = (content: Pick<LedContent, "groom" | "bride" | "joiner">, rows: NamesRows = 1) => {
  const [groom, bride] = [content.groom.trim(), content.bride.trim()];
  const joiner = groom && bride ? content.joiner.trim() : "";
  if (!joiner) return [groom, bride].filter(Boolean).join(rows > 1 ? "\n" : " ");
  return `${groom}${rows > 1 ? "\n" : " "}${joiner}${rows > 2 ? "\n" : " "}${bride}`;
};

/** Số dòng của hàng tên đang có, để đổi tên mà không mất cách xếp */
const namesRows = (text: string) => Math.min(3, text.split("\n").length) as NamesRows;

/** Chữ theo thông tin cưới; null = phần tử không gắn thông tin */
export const fieldText = (field: LedTextField, content: LedContent, current = ""): string | null => {
  switch (field) {
    case "names":
      return namesText(content, namesRows(current));
    case "monogram":
      return monogramLetters(content).filter(Boolean).join(" ");
    case "date":
      return content.date;
    case "lunar":
      return lunarText(content.date) ?? "";
    default:
      return null;
  }
};

/* ---------------------------------------------------------------------- */
/* Mẫu bố cục                                                              */
/* ---------------------------------------------------------------------- */

/** Đo bề ngang một dòng chữ (% bề ngang khung) để thu nhỏ chữ cho vừa một dòng */
export type MeasureText = (element: LedElement) => number;

/** Đo bằng canvas trên một khung ảo cao 1000px. Font chưa tải xong thì đo bằng font dự phòng (hơi lệch). */
export const createMeasure = (ratio: number): MeasureText => {
  const canvas = typeof document === "undefined" ? null : document.createElement("canvas");
  const ctx = canvas?.getContext("2d") ?? null;
  return (element) => {
    if (!ctx || element.kind !== "text") return 0;
    const px = element.size * 10;
    ctx.font = `${element.italic ? "italic " : ""}${element.weight} ${px}px "${element.font}", serif`;
    const text = element.upper ? element.text.toLocaleUpperCase("vi") : element.text;
    const longest = Math.max(...text.split("\n").map((line) => ctx.measureText(line).width + px * element.spacing * Array.from(line).length), 0);
    const boxPad = element.box === "light" || element.box === "dark" ? px * 1.2 : 0;
    return ((longest + boxPad) / (1000 * ratio)) * 100;
  };
};

interface StackItem {
  element: LedElement;
  /** Khoảng cách phía trên (% chiều cao khung, trước khi nhân cỡ) */
  gap: number;
}

export interface LayoutInput {
  content: LedContent;
  /** Tỉ lệ ngang / dọc của khung */
  ratio: number;
  measure?: MeasureText;
  /** Thêm dòng ngày âm lịch dưới ngày cưới */
  lunar?: boolean;
}

/**
 * Xếp các dòng chồng lên nhau quanh tâm vùng chữ (textX, textY), rộng textWidth, nhân fontScale.
 * Dòng nào dài hơn vùng chữ thì thu nhỏ cho vừa một dòng (không đè lên dòng dưới).
 */
const stack = ({ content, ratio, measure, lunar }: LayoutInput, rows: StackItem[]): LedElement[] => {
  const lunarRow = lunar && content.date && lunarText(content.date) ? [{ element: lunarEl(content), gap: 1.8 }] : [];
  const items = rows.flatMap((row) => (row.element.field === "date" ? [row, ...lunarRow] : [row]));
  const scale = (content.fontScale || 1) * Math.min(1, ratio / (16 / 9));
  const width = content.textWidth ?? 88;
  const cx = content.textX ?? 50;
  const cy = content.textY ?? 50;
  const sized = items.map(({ element, gap }) => {
    let el: LedElement = { ...element, size: element.size * scale, width: element.kind === "line" ? element.width : width };
    if (el.kind === "line") el = { ...el, size: element.size, width: (element.width * scale) / ratio };
    if (measure && el.kind === "text" && el.box !== "ring") {
      const measured = measure(el);
      if (measured > width * 0.98) el = { ...el, size: (el.size * width * 0.98) / measured };
    }
    const height = el.kind === "line" ? Math.max(el.size, 0.2) : el.box === "ring" ? el.size * 2.1 : el.size * el.lineHeight;
    return { el, height, gap: gap * scale };
  });
  const total = sized.reduce((sum, item, index) => sum + item.height + (index ? item.gap : 0), 0);
  let top = cy - total / 2;
  return sized.map((item, index) => {
    if (index) top += item.gap;
    const el = { ...item.el, x: cx, y: round(top + item.height / 2), size: round(item.el.size), width: round(item.el.width) };
    top += item.height;
    return el;
  });
};

const eyebrowEl = (content: LedContent, text = content.eyebrow) =>
  makeText({ text, font: LED_FONTS.label, size: 4.2, spacing: 0.38, upper: true, tone: "accent", field: "eyebrow" });
const scriptNamesEl = (content: LedContent, size = 18.7) =>
  makeText({ text: namesText(content), font: LED_FONTS.names, size, lineHeight: 1.15, tone: "main", field: "names" });
const classicNamesEl = (content: LedContent, size = 9.96) =>
  makeText({ text: namesText(content), font: LED_FONTS.serif, size, lineHeight: 1.1, spacing: 0.16, upper: true, tone: "main", field: "names" });
const dateEl = (content: LedContent, size = 6.4) =>
  makeText({ text: content.date, font: LED_FONTS.date, size, spacing: 0.16, tone: "main", field: "date" });
const lunarEl = (content: LedContent) =>
  makeText({ text: lunarText(content.date) ?? "", font: LED_FONTS.serif, size: 4.4, italic: true, spacing: 0.04, opacity: 0.9, tone: "main", field: "lunar" });
const footerEl = (content: LedContent, text = content.footer) =>
  makeText({ text, font: LED_FONTS.label, size: 3.6, spacing: 0.12, opacity: 0.85, tone: "main", field: "footer" });
const divider = () => makeLine({ width: 14, size: 0.25 });

/** Bỏ các dòng trống (giống màn hình cũ: để trống dòng nào thì ẩn dòng đó) */
const visible = (items: StackItem[]) => items.filter(({ element }) => element.kind !== "text" || element.text.trim());

export interface LedLayoutTemplate {
  key: string;
  label: string;
  hint: string;
  build: (input: LayoutInput) => LedElement[];
}

export const LED_LAYOUT_TEMPLATES: LedLayoutTemplate[] = [
  {
    key: "script",
    label: "Viết tay",
    hint: "Tên cô dâu chú rể viết tay, mềm mại",
    build: (input) => {
      const { content } = input;
      return stack(
        input,
        visible([
          { element: eyebrowEl(content), gap: 0 },
          { element: scriptNamesEl(content), gap: 2.5 },
          ...(content.date ? [{ element: divider(), gap: 3 }] : []),
          { element: dateEl(content), gap: 3 },
          { element: footerEl(content), gap: 6.5 },
        ]),
      );
    },
  },
  {
    key: "monogram",
    label: "Chữ lồng",
    hint: "Hai chữ cái đầu lồng trong vòng tròn, tên nhỏ bên dưới",
    build: (input) => {
      const { content } = input;
      const ring = makeText({
        text: monogramLetters(content).filter(Boolean).join(" "),
        font: LED_FONTS.serif,
        size: 16.9,
        italic: true,
        lineHeight: 1,
        box: "ring",
        tone: "main",
        field: "monogram",
      });
      return stack(
        input,
        visible([
          { element: eyebrowEl(content), gap: 0 },
          { element: ring, gap: 2.5 },
          { element: scriptNamesEl(content, 8.5), gap: 2.5 },
          { element: dateEl(content), gap: 2 },
          { element: footerEl(content), gap: 6.5 },
        ]),
      );
    },
  },
  {
    key: "classic",
    label: "Chữ in",
    hint: "Chữ in hoa có chân, giãn rộng, trang trọng",
    build: (input) => {
      const { content } = input;
      return stack(
        input,
        visible([
          { element: eyebrowEl(content), gap: 0 },
          { element: classicNamesEl(content), gap: 2.5 },
          ...(content.date ? [{ element: divider(), gap: 3 }] : []),
          { element: dateEl(content), gap: 3 },
          { element: footerEl(content), gap: 6.5 },
        ]),
      );
    },
  },
  {
    key: "save-date",
    label: "Save the date",
    hint: "Ngày cưới thật lớn, tên viết tay phía trên",
    build: (input) => {
      const { content } = input;
      return stack(
        input,
        visible([
          { element: eyebrowEl(content, "Save the date"), gap: 0 },
          { element: scriptNamesEl(content, 14), gap: 2 },
          { element: dateEl(content, 11), gap: 2.5 },
          { element: footerEl(content), gap: 4 },
        ]),
      );
    },
  },
  {
    key: "welcome",
    label: "Chào mừng",
    hint: "Lời chào lớn ở giữa, tên và ngày nhỏ bên dưới",
    build: (input) => {
      const { content } = input;
      return stack(
        input,
        visible([
          { element: makeText({ text: "Welcome", font: LED_FONTS.names, size: 20, lineHeight: 1.1, tone: "main" }), gap: 0 },
          { element: eyebrowEl(content, "to our wedding"), gap: 1.5 },
          { element: divider(), gap: 3.5 },
          { element: classicNamesEl(content, 6.5), gap: 3.5 },
          { element: dateEl(content, 4.6), gap: 2 },
        ]),
      );
    },
  },
  {
    key: "minimal",
    label: "Tối giản",
    hint: "Chỉ tên và ngày, chữ in mảnh, nhiều khoảng trống",
    build: (input) => {
      const { content } = input;
      return stack(
        input,
        visible([
          { element: { ...classicNamesEl(content, 9), weight: 300, spacing: 0.22 }, gap: 0 },
          { element: { ...eyebrowEl(content, content.date), field: "date" as const }, gap: 3.5 },
        ]),
      );
    },
  },
];

/** Dòng trên, dòng dưới đang có trên khung, để giữ lại khi đổi bố cục hoặc đổi mẫu */
export const currentLines = (content: LedContent) => {
  const texts = content.texts ?? [];
  const eyebrow = texts.find((element) => element.field === "eyebrow")?.text;
  return {
    // "Save the date", "to our wedding" là chữ riêng của bố cục, không phải chữ người dùng nhập
    eyebrow: eyebrow === undefined || ["Save the date", "to our wedding"].includes(eyebrow) ? content.eyebrow : eyebrow,
    footer: texts.find((element) => element.field === "footer")?.text ?? content.footer,
  };
};

/** Đổi tỉ lệ khung: thu phóng cả khối chữ quanh tâm như lúc dựng bố cục, để màn dọc không tràn chữ */
export const refitElements = (texts: LedElement[], from: number, to: number): LedElement[] => {
  const fit = (ratio: number) => Math.min(1, ratio / (16 / 9));
  const k = fit(to) / fit(from);
  const kx = (k * from) / to;
  return texts.map((element) => ({
    ...element,
    x: round(50 + (element.x - 50) * kx),
    y: round(50 + (element.y - 50) * k),
    width: round(Math.max(1, Math.min(100, element.width * kx))),
    // Đường kẻ giữ độ dày như lúc dựng bố cục; API chỉ nhận cỡ từ 0.1
    size: element.kind === "line" ? element.size : round(Math.max(0.1, element.size * k), 3),
  }));
};

/**
 * Màn hình tạo trước khi có hộp văn bản: dựng lại các dòng chữ từ bố cục cũ, giữ màu và vị trí.
 * Khung sau chữ cũ (panel) thành một khung mờ phía sau.
 */
export const legacyElements = (content: LedContent, ratio: number, measure?: MeasureText): LedElement[] => {
  const template = LED_LAYOUT_TEMPLATES.find((item) => item.key === (content.layout ?? "script")) ?? LED_LAYOUT_TEMPLATES[0];
  const elements = template.build({ content, ratio, measure }).map((element) =>
    content.panel === "light" && element.kind === "text" ? { ...element, shadow: false } : element,
  );
  if (!content.panel || content.panel === "none" || !elements.length) return elements;
  const tops = elements.map((element) => element.y - (element.kind === "text" ? (element.size * element.lineHeight) / 2 : element.size / 2));
  const bottoms = elements.map((element) => element.y + (element.kind === "text" ? (element.size * element.lineHeight) / 2 : element.size / 2));
  const scale = content.fontScale || 1;
  const height = Math.max(...bottoms) - Math.min(...tops) + 8 * scale;
  const panel = makePanel({
    box: content.panel,
    x: content.textX ?? 50,
    y: round((Math.max(...bottoms) + Math.min(...tops)) / 2),
    width: round(Math.min(100, (content.textWidth ?? 88) + (6 * scale) / ratio * 2)),
    size: round(height),
  });
  return [panel, ...elements];
};

/** Kiểu chữ có sẵn để thêm nhanh (tab Văn bản) */
export const LED_TEXT_PRESETS: Array<{ key: string; label: string; make: (content: LedContent) => LedElement }> = [
  { key: "names", label: "Tên cô dâu chú rể", make: (content) => ({ ...scriptNamesEl(content, 14), text: namesText(content) || "Tên cô dâu chú rể" }) },
  { key: "date", label: "Ngày cưới", make: (content) => ({ ...dateEl(content, 6.4), text: content.date || "20.12.2026" }) },
  { key: "lunar", label: "Ngày âm lịch", make: (content) => ({ ...lunarEl(content), size: 5, text: lunarText(content.date) ?? "Tức ngày 12 tháng 11 năm Bính Ngọ" }) },
  {
    key: "groom-family",
    label: "Nhà trai",
    make: () => makeText({ text: "NHÀ TRAI\nÔng Nguyễn Văn A\nBà Trần Thị B", font: LED_FONTS.serif, size: 4.2, lineHeight: 1.5, x: 28, y: 78, width: 36, tone: "main" }),
  },
  {
    key: "bride-family",
    label: "Nhà gái",
    make: () => makeText({ text: "NHÀ GÁI\nÔng Lê Văn C\nBà Phạm Thị D", font: LED_FONTS.serif, size: 4.2, lineHeight: 1.5, x: 72, y: 78, width: 36, tone: "main" }),
  },
  { key: "eyebrow", label: "Lễ thành hôn", make: (content) => ({ ...eyebrowEl(content, "Lễ thành hôn"), field: undefined }) },
  { key: "save", label: "Save the date", make: (content) => ({ ...eyebrowEl(content, "Save the date"), field: undefined, size: 5 }) },
  { key: "welcome", label: "Welcome", make: () => makeText({ text: "Welcome", font: LED_FONTS.names, size: 16, tone: "main" }) },
  { key: "thanks", label: "Lời cảm ơn", make: (content) => ({ ...footerEl(content, "Cảm ơn quý khách đã đến chung vui"), field: undefined }) },
  { key: "classic", label: "Chữ in", make: (content) => ({ ...classicNamesEl(content, 8), text: namesText(content) || "Tên cô dâu chú rể" }) },
  {
    key: "love",
    label: "Trăm năm hạnh phúc",
    make: () => makeText({ text: "Trăm năm hạnh phúc", font: LED_FONTS.serif, size: 7, italic: true, tone: "accent" }),
  },
];

// ---------------------------------------------------------------------------
// Chọn nhiều, nhóm, nhân đôi, thứ lớp: như editor thiệp. Thứ tự trong mảng là thứ lớp (cuối = trên cùng).
// ---------------------------------------------------------------------------

/** Mở rộng danh sách id để gồm mọi phần tử cùng nhóm */
export const expandGroups = (texts: LedElement[], ids: string[]) => {
  const groups = new Set(texts.filter((el) => ids.includes(el.id) && el.groupId).map((el) => el.groupId));
  if (!groups.size) return ids;
  return [...ids, ...texts.filter((el) => el.groupId && groups.has(el.groupId) && !ids.includes(el.id)).map((el) => el.id)];
};

/** Cả danh sách là đúng một nhóm */
export const isSingleGroup = (texts: LedElement[], ids: string[]) => {
  const picked = texts.filter((el) => ids.includes(el.id));
  const groupId = picked[0]?.groupId;
  return picked.length > 1 && !!groupId && picked.every((el) => el.groupId === groupId);
};

/** Nhóm: gán chung groupId và xếp các lớp của nhóm liền nhau, tại lớp cao nhất của nhóm */
export const groupElements = (texts: LedElement[], ids: string[]): LedElement[] => {
  if (ids.length < 2) return texts;
  const groupId = `g-${newElementId().slice(3)}`;
  const top = texts.reduce((last, el, index) => (ids.includes(el.id) ? index : last), -1);
  const members = texts.filter((el) => ids.includes(el.id)).map((el) => ({ ...el, groupId }));
  const before = texts.slice(0, top + 1).filter((el) => !ids.includes(el.id));
  const after = texts.slice(top + 1);
  return [...before, ...members, ...after];
};

export const ungroupElements = (texts: LedElement[], ids: string[]): LedElement[] =>
  texts.map((el) => (ids.includes(el.id) && el.groupId ? { ...el, groupId: undefined } : el));

/** Nhân đôi các phần tử (giữ nhóm, nhóm mới riêng), lệch một chút; trả về id bản sao để chọn */
export const duplicateElements = (texts: LedElement[], ids: string[], dx = 2, dy = 3) => {
  const groupMap = new Map<string, string>();
  const copies = texts
    .filter((el) => ids.includes(el.id))
    .map((el) => {
      let groupId = el.groupId;
      if (groupId) {
        if (!groupMap.has(groupId)) groupMap.set(groupId, `g-${newElementId().slice(3)}`);
        groupId = groupMap.get(groupId);
      }
      return { ...el, id: newElementId(), groupId, x: round(clampPct(el.x + dx)), y: round(clampPct(el.y + dy)) };
    })
    .slice(0, Math.max(0, LED_ELEMENT_LIMIT - texts.length));
  return { texts: [...texts, ...copies], ids: copies.map((el) => el.id) };
};

export const removeElements = (texts: LedElement[], ids: string[]) => texts.filter((el) => !ids.includes(el.id));

export type LedLayerMove = "front" | "back" | "forward" | "backward";

/** Đổi thứ lớp một phần tử */
export const reorderElement = (texts: LedElement[], id: string, move: LedLayerMove): LedElement[] => {
  const index = texts.findIndex((el) => el.id === id);
  if (index < 0) return texts;
  const target =
    move === "front" ? texts.length - 1 : move === "back" ? 0 : move === "forward" ? Math.min(texts.length - 1, index + 1) : Math.max(0, index - 1);
  if (target === index) return texts;
  const next = [...texts];
  const [element] = next.splice(index, 1);
  next.splice(target, 0, element);
  return next;
};

/** Dịch các phần tử (bỏ qua phần tử đã khóa) */
export const nudgeElements = (texts: LedElement[], ids: string[], dx: number, dy: number): LedElement[] =>
  texts.map((el) => (ids.includes(el.id) && !el.locked ? { ...el, x: round(clampPct(el.x + dx)), y: round(clampPct(el.y + dy)) } : el));

const clampPct = (value: number) => Math.min(100, Math.max(0, value));
