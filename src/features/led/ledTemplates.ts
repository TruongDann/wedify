import { LED_FONTS, LED_THEMES, isParticleEffect, type LedContent, type LedKind, type LedScreenData, type LedTheme } from "./led";
import { LED_LAYOUT_TEMPLATES, createMeasure, currentLines, namesText, type LedElement, type MeasureText, type NamesRows } from "./ledElements";
import { curveAngle } from "@/utils/textCurve";
import { seaSun } from "./ledCloudScenes";
import { paperSun } from "./ledPaperScenes";
import { LED_DEFAULT_EFFECT } from "./LedTextInk";

// Mẫu hoàn chỉnh = cảnh nhiều lớp + kiểu chữ + màu. Đổi mẫu giữ nguyên tên, ngày và lời nhắn đã điền.

export type LedTemplateGroup = "photo" | "asian" | "fairy";

export const LED_TEMPLATE_GROUPS: Record<LedTemplateGroup, string> = {
  photo: "Không gian cưới",
  asian: "Á Đông",
  fairy: "Cổ tích",
};

/**
 * Kiểu chữ riêng của một cảnh: tối đa hai font (hàng tên + các dòng nhỏ), bố cục bám theo hình của cảnh.
 * Cỡ chữ và vị trí tính theo % chiều cao khung 16:9; vị trí là khoảng cách tới tâm cảnh
 * (tâm vầng tròn với cảnh giấy cắt và biển mây).
 */
export interface LedDress {
  /** Tâm cảnh; "ring" = vầng tròn giấy, "sun" = mặt trời biển mây: dòng đầu uốn theo vành tròn, tên nằm gọn trong vầng */
  center: number | "ring" | "sun";
  /** Tỉ lệ khung mà dưới mức đó cả cụm chữ thu nhỏ theo bề ngang */
  fit?: number;
  /** Canh trái, mép chữ cách giữa khung bao nhiêu (% chiều cao); khung vuông hoặc dọc thì vẫn canh giữa */
  left?: number;
  /** Font của mọi dòng trừ hàng tên */
  font: string;
  at: { eyebrow?: number; names: number; line?: number; date: number; lunar?: number; footer: number };
  /** Hàng tên; max: bề ngang lớn nhất (% bề ngang khung), tall: bề ngang ở khung dọc */
  names: Partial<LedElement> & { font: string; size: number; rows?: NamesRows; max: number; tall?: number };
  /**
   * Dòng đầu ("Lễ thành hôn"): cùng nét chữ với hàng tên để đọc như một câu.
   * Chữ nổi ở cỡ nhỏ bị bết nên chỉ chữ vàng nét dày và neon giữ hiệu ứng của tên, còn lại tô phẳng.
   */
  eyebrow: Partial<LedElement>;
  date?: Partial<LedElement>;
  lunar?: Partial<LedElement>;
  /** Dòng cuối; twoLines: ngắt đôi cho gọn */
  footer: Partial<LedElement> & { twoLines?: boolean };
}

const metal = (color: string, intensity = 35) => ({ ...LED_DEFAULT_EFFECT, type: "metal" as const, color, intensity });
const puffy = (color: string) => ({ ...LED_DEFAULT_EFFECT, type: "puffy" as const, color, intensity: 45 });
const neon = (color: string) => ({ ...LED_DEFAULT_EFFECT, type: "neon" as const, color, intensity: 60, blur: 30, transparency: 15 });
/** Chữ giấy cắt: phẳng, đổ bóng sát như một lớp giấy đặt lên */
const cutout = (color: string) => ({ ...LED_DEFAULT_EFFECT, type: "lift" as const, color, intensity: 12 });

/* ---- Á Đông: Viaoda Libre, nét bút lông có chân, cho mọi dòng ---- */

const VIAODA = "Viaoda Libre";

/** Giấy cắt: tên xếp ba dòng nằm trọn trong vầng tròn */
const PAPER_DRESS: LedDress = {
  center: "ring",
  font: VIAODA,
  at: { names: -10, date: 11.5, footer: 21.5 },
  names: { font: VIAODA, size: 12.6, rows: 3, lineHeight: 0.8, max: 30, effect: cutout("#5a1d1d") },
  eyebrow: { size: 6, spacing: 0.05, tone: "main" },
  date: { size: 5.6, spacing: 0.12 },
  footer: { size: 4, twoLines: true },
};
const PAPER_LUNAR_DRESS: LedDress = {
  ...PAPER_DRESS,
  at: { names: -12, date: 7.5, lunar: 13.6, footer: 22 },
  names: { ...PAPER_DRESS.names, size: 11.6 },
  lunar: { size: 3.5 },
  footer: { size: 3.7, twoLines: true },
};
/** Biển mây: tranh phẳng nên chữ cũng phẳng, tên nằm trong mặt trời */
const SEA_DRESS: LedDress = {
  center: "sun",
  font: VIAODA,
  at: { names: -9, date: 11, footer: 20.5 },
  names: { font: VIAODA, size: 12, rows: 3, lineHeight: 0.8, max: 30 },
  eyebrow: { size: 5.2, spacing: 0.05, tone: "main" },
  date: { size: 5.2, spacing: 0.12 },
  footer: { size: 3.8, twoLines: true },
};
/** Đêm trăng: chữ dát vàng cùng chất với vòng hồi văn */
const FAN_DRESS: LedDress = {
  center: 49,
  font: VIAODA,
  at: { eyebrow: -12.4, names: -1.5, date: 9.8, footer: 17.4 },
  names: { font: VIAODA, size: 13, max: 54, tall: 76, effect: metal("#d9a441") },
  eyebrow: { size: 6.6, spacing: 0.02, effect: metal("#d9a441") },
  date: { size: 5.4, spacing: 0.16, shadow: true },
  footer: { size: 4.3, shadow: true },
};
/** Lễ gia tiên: chữ vàng như chữ dát trên phông lụa */
const RITE_DRESS: LedDress = {
  center: 32,
  font: VIAODA,
  at: { eyebrow: -19.5, names: -4, date: 9.5, lunar: 17, footer: 25.5 },
  names: { font: VIAODA, size: 15.5, max: 58, effect: metal("#d9a441", 25) },
  eyebrow: { size: 8, spacing: 0.02, effect: metal("#d9a441", 25) },
  date: { size: 6, spacing: 0.16 },
  lunar: { size: 3.9 },
  footer: { size: 4.4 },
};

/* ---- Cổ tích ---- */

/** Mây kẹo, đồi cỏ, vườn nắng: chữ tròn phồng như mây và bóng bay */
const CANDY_DRESS: LedDress = {
  center: 36,
  font: LED_FONTS.round,
  at: { eyebrow: -17.5, names: -3, date: 10.5, footer: 18 },
  names: { font: "Pacifico", size: 13.4, max: 56, lineHeight: 1.4, effect: puffy("#ee6c8f") },
  eyebrow: { font: "Pacifico", size: 6.6, lineHeight: 1.4 },
  date: { weight: 700, size: 5.4, spacing: 0.1 },
  footer: { size: 4.2 },
};
const MEADOW_DRESS: LedDress = { ...CANDY_DRESS, center: 41, names: { ...CANDY_DRESS.names, size: 14, max: 60, effect: puffy("#f5a3bd") } };
/** Bóng xanh sau chữ trắng, để chữ không chìm vào mây sáng */
const SKY_SHADE = { ...LED_DEFAULT_EFFECT, type: "lift" as const, color: "#0a5570", intensity: 45 };
const SPRING_DRESS: LedDress = {
  ...CANDY_DRESS,
  center: 38,
  names: { ...CANDY_DRESS.names, max: 50, effect: puffy("#ff9dbb") },
  eyebrow: { ...CANDY_DRESS.eyebrow, effect: SKY_SHADE },
  date: { ...CANDY_DRESS.date, effect: SKY_SHADE },
  footer: { weight: 600, size: 4.4, effect: SKY_SHADE },
};
/** Vườn cổ tích, thiên nga: chữ nghiêng hoàng gia mạ hồng vàng, dòng nhỏ có chân tương phản nét */
const GARDEN_DRESS: LedDress = {
  center: 54,
  font: "Playfair Display",
  at: { eyebrow: -19.5, names: -5, line: 7, date: 13, footer: 21.5 },
  names: { font: "Great Vibes", size: 16.5, max: 62, effect: metal("#d08a6e") },
  eyebrow: { font: "Great Vibes", size: 9 },
  date: { size: 5.4, spacing: 0.14 },
  footer: { size: 4.2, italic: true },
};
const SWAN_DRESS: LedDress = {
  ...GARDEN_DRESS,
  center: 44,
  fit: 1.31,
  at: { eyebrow: -8.5, names: 2.5, date: 13.6, footer: 20.6 },
  names: { ...GARDEN_DRESS.names, size: 12.4, max: 44, tall: 57, effect: metal("#c9785c") },
  eyebrow: { ...GARDEN_DRESS.eyebrow, size: 7.4 },
  date: { size: 4.6, spacing: 0.14 },
  footer: { size: 3.5, italic: true },
};

/* ---- Không gian cưới: chữ như bảng tên thật dựng trong khung cảnh ---- */

/** Vườn: thư pháp mềm như thiệp in */
const AISLE_DRESS: LedDress = {
  center: 31,
  font: LED_FONTS.serif,
  at: { eyebrow: -17.5, names: -2, date: 12.5, footer: 20.5 },
  names: { font: "Great Vibes", size: 17.5, max: 60 },
  eyebrow: { font: "Great Vibes", size: 9 },
  date: { weight: 700, size: 6, spacing: 0.18 },
  footer: { weight: 700, italic: true, size: 4.8 },
};
/** Biển: canh trái đối trọng với cổng bên phải, chữ có chân nằm ngang theo đường chân trời */
const BEACH_DRESS: LedDress = {
  center: 32,
  left: 64,
  font: LED_FONTS.serif,
  at: { eyebrow: -22, names: -4, date: 15.5, footer: 22.5 },
  names: { font: LED_FONTS.serif, weight: 600, size: 15.5, rows: 2, lineHeight: 0.92, max: 50, tall: 80 },
  eyebrow: { weight: 600, size: 7.2 },
  date: { weight: 700, size: 5.4, spacing: 0.2 },
  footer: { weight: 700, italic: true, size: 4.6 },
};
/** Tiệc tối: biển đèn neon ấm cùng màu với dây đèn */
const EVENING_DRESS: LedDress = {
  center: 37,
  font: LED_FONTS.label,
  at: { eyebrow: -17.5, names: -2, date: 13, footer: 20.5 },
  names: { font: "Send Flowers", size: 18, max: 60, effect: neon("#ff9a3d") },
  eyebrow: { font: "Send Flowers", size: 8.6, tone: "main", effect: neon("#ff9a3d") },
  date: { size: 5, spacing: 0.24 },
  footer: { size: 3.6, spacing: 0.06 },
};
/** Sảnh lụa: chữ đồng gắn trên rèm, cùng chất với chân nến */
const SILK_DRESS: LedDress = {
  center: 38,
  font: "Playfair Display",
  at: { eyebrow: -26.5, names: -3, date: 19.5, footer: 27 },
  names: { font: "Playfair Display", size: 10.8, rows: 3, lineHeight: 1, spacing: 0.1, upper: true, max: 56, effect: metal("#b08a4f", 15) },
  eyebrow: { italic: true, weight: 500, size: 6.4 },
  date: { size: 5, spacing: 0.18 },
  footer: { size: 3.9, italic: true },
};
/** Nhà kính: chữ viết tay buông hai dòng như dây leo */
const GLASS_DRESS: LedDress = {
  center: 36,
  font: LED_FONTS.serif,
  at: { eyebrow: -26.5, names: -3, date: 19.5, footer: 27 },
  names: { font: "Beau Rivage", size: 20, rows: 2, lineHeight: 0.88, max: 50, tall: 80 },
  eyebrow: { font: "Beau Rivage", size: 9.6 },
  date: { weight: 700, size: 5.6, spacing: 0.18 },
  footer: { weight: 700, italic: true, size: 4.6 },
};

/** Nhà nguyện: chữ bút sắt cổ điển như thiệp mời khắc, dòng nhỏ có chân */
const CHAPEL_DRESS: LedDress = {
  center: 37,
  font: "EB Garamond",
  at: { eyebrow: -17.5, names: -2, date: 13, footer: 20.5 },
  names: { font: "Imperial Script", size: 17, max: 62 },
  eyebrow: { font: "Imperial Script", size: 9.6 },
  date: { weight: 600, size: 5.4, spacing: 0.2 },
  footer: { weight: 600, italic: true, size: 4.5 },
};
/** Hội An: chữ như sơn tay trên tường vôi, hai hàng */
const HOIAN_DRESS: LedDress = {
  center: 37.5,
  font: "Lora",
  at: { eyebrow: -23.5, names: -3.5, date: 15.5, lunar: 22, footer: 28.5 },
  names: { font: "Yeseva One", size: 14.5, rows: 2, lineHeight: 1.02, max: 46, tall: 78 },
  eyebrow: { font: "Yeseva One", size: 6.6 },
  date: { weight: 700, size: 5.2, spacing: 0.16 },
  lunar: { weight: 600, italic: true, size: 3.8 },
  footer: { weight: 600, size: 4 },
};
/** Sảnh hồng: chữ ngà mảnh như bảng tên treo trước rèm, bóng đổ nhẹ lên vải */
const BALLROOM_DRESS: LedDress = {
  center: 39,
  font: "Prata",
  at: { eyebrow: -17.5, names: -2, date: 13, footer: 20.5 },
  names: { font: "Allura", size: 17, max: 60, effect: cutout("#4a1f24") },
  eyebrow: { font: "Allura", size: 9.6 },
  date: { size: 4.8, spacing: 0.2 },
  footer: { size: 3.7 },
};
/** Boho: nét cọ khô phóng khoáng, dòng nhỏ không chân */
const BOHO_DRESS: LedDress = {
  center: 32,
  font: LED_FONTS.label,
  at: { eyebrow: -17.5, names: -2, date: 13, footer: 20.5 },
  names: { font: "Moon Dance", size: 17, max: 66 },
  eyebrow: { font: "Moon Dance", size: 9 },
  date: { weight: 600, size: 5, spacing: 0.24 },
  footer: { weight: 600, size: 3.8, spacing: 0.04 },
};

export interface LedTemplate {
  key: string;
  label: string;
  hint: string;
  group: LedTemplateGroup;
  /** Cảnh nền nhiều lớp */
  theme: LedTheme;
  /** Có dòng ngày âm lịch */
  lunar?: boolean;
  /** Kiểu chữ và chỗ đặt từng dòng theo cảnh */
  dress: LedDress;
}

export const LED_TEMPLATES: LedTemplate[] = [
  { key: "dem-trang-quat", label: "Đêm trăng quạt lụa", hint: "Trăng tròn, hồi văn vàng, quạt hoa mai", group: "asian", theme: "fan-moon", dress: FAN_DRESS },
  { key: "vuon-thien-nga", label: "Vườn thiên nga", hint: "Khung hoa văn hồng, đôi thiên nga", group: "fairy", theme: "swan", dress: SWAN_DRESS },
  { key: "may-keo-hong", label: "Mây kẹo hồng", hint: "Đồi sóng hồng, bóng bay, thư tình", group: "fairy", theme: "cloud-candy", dress: CANDY_DRESS },
  { key: "bien-may-xanh", label: "Biển mây xanh", hint: "Mặt trời trên biển mây lam, hoa đào", group: "asian", theme: "cloud-sea", dress: SEA_DRESS },
  { key: "nha-nguyen", label: "Nhà nguyện đá", hint: "Tường đá sáng, hoa trắng, nến trụ", group: "photo", theme: "chapel", dress: CHAPEL_DRESS },
  { key: "san-hoi-an", label: "Sân nhà cổ Hội An", hint: "Tường vàng, đèn lồng lụa, hoa giấy", group: "photo", theme: "hoi-an", lunar: true, dress: HOIAN_DRESS },
  { key: "sanh-hong", label: "Sảnh tiệc hồng", hint: "Rèm hồng trầm, đèn chùm, bánh cưới", group: "photo", theme: "ballroom", dress: BALLROOM_DRESS },
  { key: "boho", label: "Lễ cưới boho", hint: "Cỏ lau, hoa màu đất, ghế mây", group: "photo", theme: "boho", dress: BOHO_DRESS },
  { key: "vuon-nang", label: "Vườn nắng", hint: "Mây vàng, hoa anh đào trong nắng", group: "fairy", theme: "spring", dress: SPRING_DRESS },
  { key: "vuon-cuoi", label: "Lễ cưới trong vườn", hint: "Lối cỏ cánh hồng, hoa cưới, vải voan", group: "photo", theme: "garden-aisle", dress: AISLE_DRESS },
  { key: "cuoi-bien", label: "Lễ cưới bên biển", hint: "Cổng gỗ vải lanh, hoa trắng, đèn nến", group: "photo", theme: "beach-vow", dress: BEACH_DRESS },
  { key: "tiec-toi", label: "Tiệc tối dây đèn", hint: "Vườn chạng vạng, đèn vàng, bàn nến", group: "photo", theme: "evening-party", dress: EVENING_DRESS },
  { key: "sanh-lua", label: "Sảnh rèm lụa", hint: "Rèm lụa ngà, hoa trắng, chân nến", group: "photo", theme: "silk-hall", dress: SILK_DRESS },
  { key: "nha-kinh", label: "Nhà kính hoa", hint: "Nhà kính ngập sáng, hoa leo, dương xỉ", group: "photo", theme: "glass-house", dress: GLASS_DRESS },
  { key: "giay-sen-hong", label: "Giấy cắt sen hồng", hint: "Tranh giấy nhiều lớp, tên trong vầng trăng", group: "asian", theme: "paper-pink", dress: PAPER_DRESS },
  { key: "vuon-co-tich", label: "Vườn cổ tích", hint: "Cột cẩm thạch, hoa hồng, vương miện", group: "fairy", theme: "garden", dress: GARDEN_DRESS },
  { key: "doi-co", label: "Đồi cỏ trên mây", hint: "Mây bông, bóng bay, chữ bông", group: "fairy", theme: "meadow", dress: MEADOW_DRESS },
  { key: "giay-do-vang", label: "Giấy cắt đỏ vàng", hint: "Tranh giấy đỏ son, vầng trăng vàng", group: "asian", theme: "paper-red", lunar: true, dress: PAPER_LUNAR_DRESS },
  { key: "le-gia-tien", label: "Lễ gia tiên", hint: "Phông lụa đỏ, tráp cưới, trầu cau", group: "photo", theme: "family-rite", lunar: true, dress: RITE_DRESS },
  { key: "giay-dem-trang", label: "Giấy cắt đêm trăng", hint: "Tranh giấy xanh đêm, trăng tròn", group: "asian", theme: "paper-moon", dress: PAPER_DRESS },
];

/** Mọi font mà các mẫu dùng: tải xong mới đo và dựng chữ */
export const LED_TEMPLATE_FONTS = Array.from(new Set([...Object.values(LED_FONTS), ...LED_TEMPLATES.flatMap(({ dress }) => [dress.font, dress.names.font])]));

/** Video dạm ngõ: các mẫu Á Đông lên trước, đầu tiên là mẫu đỏ vàng có ngày âm lịch */
const VIDEO_TEMPLATES = [...LED_TEMPLATES].sort((a, b) => Number(!!b.lunar) - Number(!!a.lunar) || Number(b.group === "asian") - Number(a.group === "asian"));

/** Mẫu của từng loại; bản mới tạo mở sẵn bằng mẫu đầu danh sách */
export const templatesOf = (kind: LedKind) => (kind === "video" ? VIDEO_TEMPLATES : LED_TEMPLATES);

/** Màu, vị trí chữ và nền của mẫu */
const lookOf = (template: LedTemplate, content: LedContent): Partial<LedContent> => ({
  backdrop: "",
  // Hiệu ứng hạt (pháo hoa, tim bay…) người dùng đã bật thì giữ; còn lại cảnh tự có chuyển động
  effect: isParticleEffect(content.effect) ? content.effect : "sparkle",
  textColor: LED_THEMES[template.theme].textColor,
  accentColor: LED_THEMES[template.theme].accentColor,
  textX: 50,
  textY: 50,
  textWidth: 88,
  fontScale: 1,
  panel: "none",
});

/** Thông tin đủ để xem trước một mẫu */
export type LedPreviewInfo = Pick<LedContent, "groom" | "bride" | "joiner" | "date" | "eyebrow" | "footer"> & { monogram?: string };

/** Khung 16:9 của một mẫu với tên, ngày cho trước. Gọi khi font đã tải xong. */
export const previewTemplate = (template: LedTemplate, info: LedPreviewInfo): LedScreenData =>
  applyLedTemplate(
    {
      title: "",
      aspect: "16:9",
      width: 1920,
      height: 1080,
      theme: "gold",
      content: { layout: "script", textColor: "#ffffff", accentColor: "#ffffff", fontScale: 1, ...info },
    },
    template,
  );

/** Bề ngang hẹp nhất để chữ ngắt thành hai dòng cân nhau */
const twoLineWidth = (element: LedElement, measure: MeasureText) => {
  const words = element.text.trim().split(/\s+/);
  const whole = measure(element);
  if (words.length < 4) return whole;
  const widths = words.slice(1).map((_, i) =>
    Math.max(measure({ ...element, text: words.slice(0, i + 1).join(" ") }), measure({ ...element, text: words.slice(i + 1).join(" ") })),
  );
  return Math.min(...widths);
};

/** Vầng tròn của cảnh: tâm, bán kính vành chữ uốn cong (% chiều cao) và tỉ lệ thu nhỏ */
const discOf = (dress: LedDress, ratio: number) => {
  if (dress.center === "ring") {
    const { y, radius, band } = paperSun(ratio);
    return { y, band, inner: radius * 0.54, k: radius / 60 };
  }
  if (dress.center !== "sun") return null;
  const { y, radius } = seaSun(ratio);
  return { y, band: radius * 1.075, inner: radius, k: radius / 31 };
};

/** Đặt lại kiểu và vị trí các dòng theo cảnh. Khung hẹp (dọc) thì thu cả cụm cho vừa bề ngang. */
const dressLines = (texts: LedElement[], dress: LedDress, ratio: number, measure: MeasureText, stacked: string): LedElement[] => {
  const disc = discOf(dress, ratio);
  const k = Math.min(1, disc ? disc.k : ratio / (dress.fit ?? 1.05));
  const center = disc ? disc.y : (dress.center as number);
  const edge = dress.left !== undefined && ratio >= 1.2 ? 50 - dress.left / ratio : null;
  const fit = (element: LedElement, max: number) => {
    const wide = measure(element);
    if (wide > max) element.size *= max / wide;
  };
  // Tên dài mà để một hàng thì chữ nhỏ quá: xếp hai hàng để vẫn đọc được từ xa, các dòng khác giãn ra nhường chỗ
  const oneRow = texts.find((element) => element.field === "names");
  const { rows, max, tall, ...namesStyle } = dress.names;
  const nameRoom = ratio < 1 ? (tall ?? 90) : max;
  const long = !!oneRow && !rows && measure({ ...oneRow, ...namesStyle, size: namesStyle.size * k }) > nameRoom * (ratio < 1 ? 1.8 : 1.45);
  /** Bề ngang vừa trong vầng tròn, ở độ cao `offset` so với tâm vầng */
  const chord = (offset: number, height: number) =>
    disc ? ((2 * Math.sqrt(Math.max(1, disc.inner ** 2 - (Math.abs(offset) + height / 2) ** 2)) * 0.96) / ratio) : 88;

  return texts.flatMap((source) => {
    const slot = source.kind === "line" ? "line" : source.field;
    const offset = slot && slot in dress.at ? dress.at[slot as keyof LedDress["at"]] : undefined;
    const base: LedElement = { ...source, width: 88, font: dress.font, weight: 400, italic: false, spacing: 0, lineHeight: 1.2, upper: false, shadow: false, opacity: 1 };

    if (slot === "eyebrow") {
      const element = { ...base, ...dress.eyebrow };
      element.size *= k;
      if (disc) {
        // Chữ dài quá 130° thì thu nhỏ để không chạm hoa hai bên
        const limit = disc.band * 2.27;
        let length = measure(element) * ratio;
        if (length > limit) {
          element.size *= limit / length;
          length = limit;
        }
        const angle = length / disc.band;
        const amount = Math.round((angle / curveAngle(100)) * 1000) / 10;
        const height = disc.band * (1 - Math.cos(angle / 2)) + element.size;
        element.effect = { ...LED_DEFAULT_EFFECT, type: "curve", curveAmount: amount };
        return [{ ...element, y: disc.y - disc.band - element.size * 0.4 + height / 2 }];
      }
      fit(element, 60);
      return offset === undefined ? [] : [place(element, offset)];
    }
    if (offset === undefined) return [];
    if (slot === "line") return [{ ...source, width: Math.min(source.width, (14 * k) / ratio), y: center + offset * k }];
    if (slot === "names") {
      const element = { ...base, ...namesStyle, size: namesStyle.size * k };
      // Trong vầng tròn: dòng trên cùng quyết định bề ngang. Khung dọc: hai bên không còn cảnh che nên được rộng hơn
      const room = disc ? chord(offset * k, element.size * element.lineHeight * (rows ?? 1) * 0.8) : nameRoom;
      if (long) Object.assign(element, { text: stacked, size: element.size * 0.6, lineHeight: element.lineHeight * 0.88 });
      fit(element, room);
      return [place(element, offset)];
    }
    const { twoLines, ...style }: LedDress["footer"] = (slot === "date" ? dress.date : slot === "lunar" ? dress.lunar : dress.footer) ?? {};
    const element = { ...base, ...style, size: (style.size ?? source.size) * k };
    if (twoLines) {
      fit(element, chord(offset * k, element.size * 2.4) * 1.9);
      element.width = Math.min(88, twoLineWidth(element, measure) * 1.04);
    } else fit(element, disc ? chord(offset * k, element.size) : 60);
    return [place(element, offset)];
  });

  function place(element: LedElement, offset: number): LedElement {
    const spread = !long || element.field === "names" ? 0 : element.field === "eyebrow" ? -1.4 : 1.8;
    const y = center + (offset + spread) * k;
    if (edge === null) return { ...element, y };
    const width = Math.min(100 - edge, measure(element) * 1.06);
    return { ...element, y, align: "left", width, x: edge + width / 2 };
  }
};

/** Bố cục "script" cho đủ các dòng; kiểu và vị trí từng dòng do `dress` quyết định */
const SCRIPT_LAYOUT = LED_LAYOUT_TEMPLATES.find((item) => item.key === "script") ?? LED_LAYOUT_TEMPLATES[0];

/** Áp mẫu vào bản đang sửa. Gọi khi font đã tải xong để đo chữ đúng. */
export const applyLedTemplate = (screen: LedScreenData, template: LedTemplate): LedScreenData => {
  const ratio = screen.width / screen.height;
  const content: LedContent = { ...screen.content, ...lookOf(template, screen.content), ...currentLines(screen.content) };
  const measure = createMeasure(ratio);
  const lines = SCRIPT_LAYOUT.build({ content, ratio, measure, lunar: template.lunar });
  for (const line of lines) if (line.field === "names") line.text = namesText(content, template.dress.names.rows);
  const texts = dressLines(lines, template.dress, ratio, measure, namesText(content, 2));
  return { ...screen, theme: template.theme, content: { ...content, texts } };
};
