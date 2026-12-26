import {
  isParticleEffect,
  LED_FONTS,
  LED_PAGE_SECONDS,
  type LedContent,
  type LedPage,
  type LedScreenData,
  type LedTransition,
} from "./led";
import { fieldText, LED_TEXT_PRESETS, makeLine, makeText, newElementId, refitElements, type LedElement } from "./ledElements";

// Màn hình LED nhiều trang. Trang đầu là chính `theme` + `content` của màn hình (màn hình một trang không đổi gì),
// các trang sau nằm trong `content.pages`. Mỗi trang có nền, màu, hiệu ứng và chữ riêng;
// tên hai bạn, ngày cưới, nhạc và khung hình dùng chung.
// Trình sửa làm việc trên một "khung nhìn" (LedScreenData của đúng một trang) rồi ghép lại vào màn hình.

/** Phần riêng của từng trang nằm trong content */
const PAGE_KEYS = [
  "backdrop",
  "backdropX",
  "backdropY",
  "effect",
  "textX",
  "textY",
  "textWidth",
  "fontScale",
  "textColor",
  "accentColor",
  "duration",
  "texts",
] as const satisfies ReadonlyArray<keyof LedContent>;

type PageLook = Pick<LedContent, (typeof PAGE_KEYS)[number]>;

/** Lấy đủ các khoá (kể cả khoá trống) để đè hết phần của trang khác khi ghép */
const lookOfPage = (source: PageLook): PageLook => Object.fromEntries(PAGE_KEYS.map((key) => [key, source[key]])) as unknown as PageLook;

export const pageCount = (screen: Pick<LedScreenData, "content">) => 1 + (screen.content.pages?.length ?? 0);

/** Một trang dưới dạng màn hình một trang, để vẽ và để sửa */
export const pageView = (screen: LedScreenData, index: number): LedScreenData => {
  const page = index > 0 ? screen.content.pages?.[index - 1] : undefined;
  return page ? { ...screen, theme: page.theme, content: { ...screen.content, ...lookOfPage(page) } } : screen;
};

export const pageViews = (screen: LedScreenData): LedScreenData[] =>
  Array.from({ length: pageCount(screen) }, (_, index) => pageView(screen, index));

const toPage = (view: LedScreenData, id: string): LedPage => {
  const look = lookOfPage(view.content);
  return { ...look, id, theme: view.theme, duration: look.duration ?? LED_PAGE_SECONDS, texts: look.texts ?? [] };
};

/** Ghép một trang vừa sửa lại vào màn hình; phần dùng chung (tên, ngày, nhạc, khung hình) lấy theo bản vừa sửa */
export const withPageView = (screen: LedScreenData, index: number, view: LedScreenData): LedScreenData => {
  const page = index > 0 ? screen.content.pages?.[index - 1] : undefined;
  if (!page) return view;
  return {
    ...view,
    theme: screen.theme,
    content: {
      ...view.content,
      ...lookOfPage(screen.content),
      pages: screen.content.pages?.map((item) => (item === page ? toPage(view, page.id) : item)),
    },
  };
};

/** Dựng lại màn hình từ danh sách trang (sau khi thêm, xoá, đổi thứ tự) */
const fromViews = (screen: LedScreenData, views: LedScreenData[]): LedScreenData => {
  const [first, ...rest] = views;
  const ids = new Map(screen.content.pages?.map((page) => [page.texts, page.id]));
  return {
    ...screen,
    theme: first.theme,
    content: {
      ...screen.content,
      ...lookOfPage(first.content),
      // Trang giữ nguyên id khi đổi chỗ; trang mới (hoặc trang đầu cũ) nhận id mới
      pages: rest.length ? rest.map((view) => toPage(view, (view.content.texts && ids.get(view.content.texts)) || newElementId())) : undefined,
    },
  };
};

export const insertPage = (screen: LedScreenData, at: number, view: LedScreenData) => {
  const views = pageViews(screen);
  return fromViews(screen, [...views.slice(0, at), view, ...views.slice(at)]);
};

export const removePage = (screen: LedScreenData, index: number) =>
  fromViews(
    screen,
    pageViews(screen).filter((_, i) => i !== index),
  );

export const movePage = (screen: LedScreenData, from: number, to: number) => {
  const views = pageViews(screen);
  const [moved] = views.splice(from, 1);
  views.splice(to, 0, moved);
  return fromViews(screen, views);
};

const mapTexts = (screen: LedScreenData, change: (texts: LedElement[]) => LedElement[]): LedScreenData => ({
  ...screen,
  content: {
    ...screen.content,
    ...(screen.content.texts ? { texts: change(screen.content.texts) } : {}),
    ...(screen.content.pages ? { pages: screen.content.pages.map((page) => ({ ...page, texts: change(page.texts) })) } : {}),
  },
});

/** Đổi tên, ngày: cập nhật mọi dòng gắn với thông tin cưới, ở mọi trang */
export const setWeddingInfo = (screen: LedScreenData, changes: Partial<Pick<LedContent, "groom" | "bride" | "joiner" | "date">>) => {
  const content = { ...screen.content, ...changes };
  return mapTexts({ ...screen, content }, (texts) =>
    texts.map((element) => {
      const text = element.field ? fieldText(element.field, content, element.text) : null;
      return text === null ? element : { ...element, text };
    }),
  );
};

/** Đổi khung hình: thu phóng chữ của mọi trang theo tỉ lệ mới */
export const resizeScreen = (screen: LedScreenData, changes: Pick<LedScreenData, "aspect" | "width" | "height">) =>
  mapTexts({ ...screen, ...changes }, (texts) => refitElements(texts, screen.width / screen.height, changes.width / changes.height));

/** Trang đầu tiên khác nhau giữa hai bản (hoàn tác thì nhảy tới trang vừa đổi); null: chỉ đổi phần dùng chung */
export const changedPage = (before: LedScreenData, after: LedScreenData): number | null => {
  const a = pageViews(before);
  const b = pageViews(after);
  const look = (view: LedScreenData) => JSON.stringify([view.theme, lookOfPage(view.content)]);
  const index = b.findIndex((view, i) => !a[i] || look(view) !== look(a[i]));
  if (index >= 0) return index;
  return a.length > b.length ? b.length - 1 : null;
};

/** Hai khung nhìn vẽ ra giống hệt nhau (khỏi vẽ lại ảnh thu nhỏ của trang không đổi) */
export const sameView = (a: LedScreenData, b: LedScreenData) =>
  a === b ||
  (a.theme === b.theme &&
    a.width === b.width &&
    a.height === b.height &&
    a.content.joiner === b.content.joiner &&
    PAGE_KEYS.every((key) => a.content[key] === b.content[key]));

/** Kiểu trang có sẵn khi bấm "Thêm trang": giữ nền và màu của trang đang mở, thay chữ */
export const LED_PAGE_PRESETS: Array<{ key: string; label: string; texts: (content: LedContent) => LedElement[] }> = [
  {
    key: "welcome",
    label: "Chào mừng khách",
    texts: () => [
      makeText({ text: "Trân trọng kính chào", font: LED_FONTS.label, size: 4.6, spacing: 0.2, upper: true, y: 34, width: 86, tone: "accent" }),
      makeText({ text: "Quý khách", font: LED_FONTS.names, size: 19, y: 53, width: 86, tone: "main" }),
      makeLine({ y: 69, width: 14 }),
    ],
  },
  {
    key: "date",
    label: "Tên và ngày cưới",
    texts: (content) => {
      const make = (key: string) => LED_TEXT_PRESETS.find((item) => item.key === key)?.make(content);
      const names = make("names");
      const date = make("date");
      return [...(names ? [{ ...names, y: 44, width: 90 }] : []), ...(date ? [{ ...date, y: 66, width: 80 }] : [])];
    },
  },
  {
    key: "thanks",
    label: "Lời cảm ơn",
    texts: () => [
      makeText({ text: "Cảm ơn", font: LED_FONTS.names, size: 19, y: 42, width: 86, tone: "main" }),
      makeText({ text: "Sự hiện diện của quý khách\nlà niềm vinh hạnh của gia đình chúng tôi", font: LED_FONTS.serif, size: 5.4, lineHeight: 1.4, y: 64, width: 70, tone: "accent" }),
    ],
  },
  { key: "blank", label: "Trang trống", texts: () => [] },
];

/** Hai trang cùng nền thì khi chuyển cảnh nền chạy tiếp, chỉ đổi chữ */
export const backgroundKey = ({ theme, content }: Pick<LedScreenData, "theme" | "content">) => {
  const effect = content.effect ?? "sparkle";
  const particles = isParticleEffect(effect);
  return JSON.stringify([
    content.backdrop ? [content.backdrop, content.backdropX ?? 50, content.backdropY ?? 50] : theme,
    content.backdrop || particles ? effect : "",
    particles ? content.accentColor : "",
  ]);
};

/* ---------- Chuyển cảnh: dùng chung cho trang trình chiếu và file MP4 ---------- */

export const LED_TRANSITION_MS = 1000;

export type LayerRole = "enter" | "leave";
export type LayerKind = "background" | "text";
export interface LayerMotion {
  opacity: number;
  /** Dịch ngang, tính theo bề ngang khung */
  x: number;
  scale: number;
}

const ease = (value: number) => {
  const k = Math.min(1, Math.max(0, value));
  return k * k * (3 - 2 * k);
};

/** Trạng thái của một lớp tại thời điểm k (0 – 1). Lớp vào luôn nằm trên lớp ra. */
export const layerMotion = (transition: LedTransition, role: LayerRole, layer: LayerKind, k: number): LayerMotion => {
  const enter = role === "enter";
  if (transition === "none") return { opacity: enter ? 1 : 0, x: 0, scale: 1 };
  if (transition === "slide") return { opacity: 1, x: enter ? 1 - ease(k) : -ease(k), scale: 1 };
  // Mờ dần / phóng: nền mới hiện dần đè lên nền cũ; chữ cũ tắt trước rồi chữ mới mới hiện, để hai dòng chữ không chồng nhau
  const opacity = layer === "background" ? (enter ? ease(k) : 1) : enter ? ease((k - 0.4) / 0.6) : 1 - ease(k / 0.5);
  if (transition === "fade") return { opacity, x: 0, scale: 1 };
  const grow = layer === "background" ? 0.12 : 0.14;
  // Nền phải luôn phủ kín khung nên chỉ phóng to hơn 1, không thu nhỏ
  const scale = layer === "background" ? (enter ? 1 + grow * (1 - ease(k)) : 1 + grow * ease(k)) : enter ? 1 - grow * (1 - ease(k)) : 1 + grow * ease(k);
  return { opacity, x: 0, scale };
};
