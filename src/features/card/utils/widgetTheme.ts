import type { CanvasSettings, EditorElement, WidgetElement, WidgetKind, WidgetStylePreset } from "@/types/editor";
import { normalizeHex } from "@/utils/cardColors";

/**
 * Phong cách của thiệp, đoán từ chính các phần tử đang có, để tiện ích mới thêm vào "hợp" với thiệp:
 * font chữ thường, màu chữ, màu nhấn và màu giấy (nền thẻ).
 */
export interface CardTheme {
  font: string;
  text: string;
  accent: string;
  /** Nền sáng của thẻ (pha từ màu nền thiệp) */
  paper: string;
  /** Màu nào đọc được từ thiệp; false = đang dùng màu mặc định */
  found?: { text: boolean; accent: boolean };
}

const FALLBACK: CardTheme = { font: "Quicksand", text: "#333333", accent: "#c0394b", paper: "#ffffff" };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

/** Độ "có màu" (0 = xám) */
const chroma = (hex: string) => {
  const c = rgb(hex);
  return (Math.max(...c) - Math.min(...c)) / 255;
};

/** Pha với trắng (amount > 0) hoặc đen (amount < 0) */
export const mix = (hex: string, amount: number) => {
  const target = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  return `#${rgb(hex)
    .map((c) => Math.round(c + (target - c) * k).toString(16).padStart(2, "0"))
    .join("")}`;
};

/** Màu chữ đọc được trên nền `color`: trắng trên nền tối, gần đen trên nền sáng. */
export const onColor = (color: string) => {
  const hex = normalizeHex(color);
  if (!hex || hex.length !== 7) return "#ffffff";
  return luminance(hex) > 0.62 ? "#2f2f2f" : "#ffffff";
};

const top = (counts: Map<string, number>) => [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

const add = (counts: Map<string, number>, key: string | null | undefined, weight: number) => {
  if (key) counts.set(key, (counts.get(key) ?? 0) + weight);
};

export const cardTheme = (elements: EditorElement[], canvasSettings: CanvasSettings): CardTheme => {
  const fonts = new Map<string, number>();
  const texts = new Map<string, number>();
  const accents = new Map<string, number>();

  for (const el of elements) {
    if (el.type === "text") {
      const weight = Math.max(1, String(el.content ?? "").length);
      const color = normalizeHex(el.color);
      // Chữ thường (không phải tiêu đề lớn / chữ ký) quyết định font; màu chữ tính cả tiêu đề (nhẹ hơn)
      if (el.fontSize <= 26) add(fonts, el.fontFamily, weight);
      if (color?.length === 7) add(texts, color, el.fontSize <= 26 ? weight : weight / 2);
      if (color?.length === 7 && chroma(color) > 0.18) add(accents, color, weight);
    } else if (el.type === "shape") {
      const fill = normalizeHex(el.fill);
      if (fill?.length === 7 && chroma(fill) > 0.18 && luminance(fill) < 0.8) add(accents, fill, 20);
    } else if (el.type === "widget" && presetsApply(el.widget)) {
      // Tiện ích có sẵn của mẫu là gợi ý mạnh nhất (phong bì, hiệu ứng hạt không có chữ nên bỏ qua)
      add(fonts, el.fontFamily, 200);
      const accent = normalizeHex(el.accentColor);
      if (accent?.length === 7 && chroma(accent) > 0.12) add(accents, accent, 400);
    }
  }

  const bg = normalizeHex(canvasSettings.backgroundColor);
  const bgLight = bg?.length === 7 ? luminance(bg) : 1;
  // Màu chữ chính: trong các màu dùng nhiều (≥ 10% lượng chữ), màu tương phản nhất với nền thiệp;
  // chữ phụ (nhãn, chú thích) thường nhạt hơn nên không bị chọn dù nhiều chữ hơn
  // Chữ không đọc được trên nền thiệp (chữ trắng đặt trên ảnh) không tính
  for (const color of [...texts.keys()]) if (Math.abs(luminance(color) - bgLight) < 0.35) texts.delete(color);
  const total = [...texts.values()].reduce((sum, w) => sum + w, 0);
  const text =
    [...texts.entries()]
      .filter(([, w]) => w >= total * 0.1)
      .sort((a, b) => Math.abs(luminance(b[0]) - bgLight) - Math.abs(luminance(a[0]) - bgLight))[0]?.[0] ??
    FALLBACK.text;
  // Màu nhấn: màu có sắc độ dùng nhiều nhất, khác màu chữ; không có thì dùng màu chữ nếu đủ đậm
  accents.delete(text);
  const foundAccent = accents.size > 0;
  const accent = top(accents) ?? (luminance(text) < 0.45 && chroma(text) > 0.1 ? text : FALLBACK.accent);

  const paper = bg?.length === 7 && bgLight > 0.7 ? mix(bg, 0.55) : FALLBACK.paper;

  return { font: top(fonts) ?? FALLBACK.font, text, accent, paper, found: { text: total > 0, accent: foundAccent } };
};

// ---------------------------------------------------------------------------
// Kiểu có sẵn
// ---------------------------------------------------------------------------

export const WIDGET_PRESETS: { key: WidgetStylePreset; label: string }[] = [
  { key: "card", label: "Trơn" },
  { key: "paper", label: "Thẻ giấy" },
  { key: "outline", label: "Có viền" },
  { key: "filled", label: "Nền màu" },
];

export const COUNTDOWN_STYLES: { key: NonNullable<WidgetElement["countdownStyle"]>; label: string }[] = [
  { key: "boxes", label: "Ô vuông" },
  { key: "circles", label: "Ô tròn" },
  { key: "plain", label: "Chữ số" },
  { key: "small", label: "Số nhỏ" },
  { key: "column", label: "Xếp dọc" },
];

type Group = "countdown" | "button" | "framed";
const groupOf = (kind: WidgetKind): Group =>
  kind === "countdown" ? "countdown" : kind === "call" || kind === "reminder" ? "button" : "framed";

/** Tiện ích mà kiểu không áp dụng (tự vẽ theo cài đặt riêng) */
export const presetsApply = (kind: WidgetKind) => kind !== "envelope" && kind !== "particle";

/** Thuộc tính của một kiểu cho một loại tiện ích, theo phong cách thiệp. */
export const presetStyle = (
  kind: WidgetKind,
  preset: WidgetStylePreset,
  theme: CardTheme,
  current?: Pick<WidgetElement, "rsvp">,
): Partial<WidgetElement> => {
  const base: Partial<WidgetElement> = {
    stylePreset: preset,
    fontFamily: theme.font,
    borderWidth: 0,
    shadow: false,
  };
  const group = groupOf(kind);

  if (group !== "framed") {
    // Ô đếm ngược / nút: accentColor là màu ô, color là chữ trên ô
    const radius = group === "button" ? 24 : 8;
    switch (preset) {
      case "card":
        return { ...base, accentColor: theme.accent, color: onColor(theme.accent), borderRadius: radius };
      case "paper":
        return { ...base, accentColor: theme.paper, color: theme.text, borderRadius: radius, shadow: true };
      case "outline":
        return {
          ...base,
          accentColor: "transparent",
          color: theme.accent,
          borderColor: theme.accent,
          borderWidth: 1.5,
          borderRadius: radius,
        };
      case "filled":
        return { ...base, accentColor: theme.text, color: theme.paper, borderRadius: group === "button" ? 6 : 2 };
    }
  }

  // Form / QR cần nền để đọc được
  const needsPaper = kind === "rsvp" || kind === "giftQr";
  const rsvp = current?.rsvp;
  const rsvpColors = (button: string, buttonText: string) =>
    kind === "rsvp" && rsvp ? { rsvp: { ...rsvp, buttonColor: button, buttonTextColor: buttonText } } : {};

  switch (preset) {
    case "card":
      return {
        ...base,
        color: theme.text,
        accentColor: theme.accent,
        backgroundColor: needsPaper ? theme.paper : "transparent",
        borderRadius: 8,
        ...rsvpColors(theme.accent, onColor(theme.accent)),
      };
    case "paper":
      return {
        ...base,
        color: theme.text,
        accentColor: theme.accent,
        backgroundColor: theme.paper,
        borderRadius: 14,
        shadow: true,
        ...rsvpColors(theme.accent, onColor(theme.accent)),
      };
    case "outline":
      return {
        ...base,
        color: theme.text,
        accentColor: theme.accent,
        backgroundColor: needsPaper ? theme.paper : "transparent",
        borderColor: theme.accent,
        borderWidth: 1.5,
        borderRadius: 10,
        ...rsvpColors(theme.accent, onColor(theme.accent)),
      };
    case "filled": {
      const ink = onColor(theme.accent);
      return {
        ...base,
        // Dải dưới của bản đồ luôn nền trắng nên giữ màu chữ thường
        color: kind === "map" ? theme.text : ink,
        accentColor: kind === "map" ? theme.accent : theme.paper,
        backgroundColor: theme.accent,
        borderRadius: 14,
        ...rsvpColors(theme.paper, theme.accent),
      };
    }
  }
};
