import { LED_BACKDROPS, LED_THEMES, backdropLook, isParticleEffect, type LedContent, type LedKind, type LedScreenData, type LedTheme } from "./led";
import { LED_LAYOUT_TEMPLATES, createMeasure, currentLines, makePanel } from "./ledElements";

// Mẫu hoàn chỉnh = nền (động hoặc ảnh) + bố cục chữ + màu. Đổi mẫu giữ nguyên tên, ngày và lời nhắn đã điền.

export type LedTemplateGroup = "traditional" | "stage" | "sky" | "floral" | "minimal";

export const LED_TEMPLATE_GROUPS: Record<LedTemplateGroup, string> = {
  traditional: "Truyền thống",
  stage: "Sân khấu",
  sky: "Bầu trời",
  floral: "Hoa lá",
  minimal: "Tối giản",
};

export interface LedTemplate {
  key: string;
  label: string;
  hint: string;
  group: LedTemplateGroup;
  kinds: LedKind[];
  /** Nền động */
  theme?: LedTheme;
  /** Khoá ảnh nền trong LED_BACKDROPS */
  backdrop?: string;
  layout: string;
  /** Có dòng ngày âm lịch */
  lunar?: boolean;
  /** Tâm khối chữ theo chiều dọc (%), khi giữa khung là chỗ sáng của nền */
  textY?: number;
  /** Khung mờ tối sau chữ, cho nền có dải sáng chạy ngang */
  panel?: boolean;
}

const BOTH: LedKind[] = ["video", "led"];

export const LED_TEMPLATES: LedTemplate[] = [
  { key: "song-hy", label: "Song hỷ", hint: "Đỏ son, khung hồi văn vàng", group: "traditional", kinds: BOTH, theme: "songhy", layout: "script", lunar: true },
  { key: "dam-sen", label: "Đầm sen", hint: "Sen hồng dưới trăng", group: "traditional", kinds: BOTH, theme: "lotus", layout: "classic", lunar: true },
  { key: "hoa-dao", label: "Hoa đào", hint: "Cành đào, cánh hoa bay", group: "traditional", kinds: BOTH, theme: "peach", layout: "script", lunar: true },
  { key: "den-long", label: "Đèn lồng", hint: "Phố đêm, hoa đăng", group: "traditional", kinds: BOTH, theme: "lantern", layout: "classic", lunar: true },
  { key: "lua-do", label: "Lụa đỏ", hint: "Dải lụa vàng, chữ lồng", group: "traditional", kinds: BOTH, theme: "silk", layout: "monogram", lunar: true },
  { key: "sao-bang", label: "Sao băng", hint: "Mưa sao băng, chữ lồng tên", group: "sky", kinds: ["led"], theme: "stars", layout: "monogram" },
  { key: "ngan-ha", label: "Ngân hà", hint: "Tinh vân tím, bụi sao", group: "sky", kinds: ["led"], theme: "galaxy", layout: "script" },
  { key: "thien-ha", label: "Thiên hà 3D", hint: "Thiên hà xoắn ốc", group: "sky", kinds: ["led"], theme: "cosmos", layout: "minimal", textY: 82 },
  { key: "cuc-quang", label: "Cực quang", hint: "Dải sáng xanh uốn lượn", group: "sky", kinds: ["led"], theme: "aurora", layout: "script" },
  { key: "kim-tuyen", label: "Kim tuyến vàng", hint: "Bụi vàng dưới đèn sân khấu", group: "stage", kinds: ["led"], theme: "gold", layout: "script" },
  { key: "san-khau-bac", label: "Sân khấu bạc", hint: "Đèn chiếu, kim tuyến bạc", group: "stage", kinds: ["led"], theme: "stage", layout: "classic" },
  { key: "rem-den", label: "Rèm đèn", hint: "Dây đèn vàng buông", group: "stage", kinds: ["led"], theme: "curtain", layout: "save-date" },
  { key: "rem-nhung", label: "Rèm nhung", hint: "Rèm đỏ, đèn chùm", group: "stage", kinds: BOTH, theme: "velvet", layout: "classic" },
  { key: "lua-vang", label: "Lụa vàng 3D", hint: "Lụa vàng trên nền rượu vang", group: "minimal", kinds: BOTH, theme: "ribbons", layout: "minimal", panel: true },
  { key: "hoa-roi", label: "Hoa rơi", hint: "Nền kem, cánh hoa hồng", group: "minimal", kinds: BOTH, theme: "petals", layout: "minimal" },
  { key: "vuon-dao", label: "Vườn đào bên hồ", hint: "Tranh màu nước, cánh hoa rơi", group: "floral", kinds: BOTH, backdrop: "blossom-garden", layout: "script" },
  { key: "cong-hoa", label: "Cổng hoa hồng", hint: "Vòm hoa hồng, tên giữa cổng", group: "floral", kinds: BOTH, backdrop: "rose-arch", layout: "script" },
  { key: "vom-vuon", label: "Vòm vườn trắng", hint: "Chòi vườn, chữ in", group: "floral", kinds: BOTH, backdrop: "garden-pavilion", layout: "classic" },
  { key: "nha-kinh", label: "Nhà kính hoa cúc", hint: "Xanh lá dịu, đốm sáng", group: "floral", kinds: BOTH, backdrop: "greenhouse", layout: "script" },
];

/** Mẫu của từng loại. Màn hình LED xếp nhóm truyền thống xuống cuối, video thì ngược lại. */
export const templatesOf = (kind: LedKind) => {
  const list = LED_TEMPLATES.filter((template) => template.kinds.includes(kind));
  if (kind === "video") return list;
  const isLate = (template: LedTemplate) => template.group === "traditional";
  const order = ["stage", "sky", "floral", "minimal"];
  return [...list.filter((item) => !isLate(item)).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)), ...list.filter(isLate)];
};

/** Màu, vị trí chữ và nền của mẫu */
const lookOf = (template: LedTemplate, content: LedContent): Partial<LedContent> => {
  const backdrop = LED_BACKDROPS.find((item) => item.key === template.backdrop);
  if (backdrop) return backdropLook(backdrop);
  const theme = LED_THEMES[template.theme ?? "stars"];
  return {
    backdrop: "",
    // Hiệu ứng hạt (pháo hoa, tim bay…) người dùng đã bật thì giữ; còn lại nền động tự có chuyển động
    effect: isParticleEffect(content.effect) ? content.effect : "sparkle",
    textColor: theme.textColor,
    accentColor: theme.accentColor,
    textX: 50,
    textY: template.textY ?? 50,
    textWidth: 88,
    fontScale: 1,
    panel: "none",
  };
};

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

/** Áp mẫu vào bản đang sửa. Gọi khi font đã tải xong để đo chữ đúng. */
export const applyLedTemplate = (screen: LedScreenData, template: LedTemplate): LedScreenData => {
  const layout = LED_LAYOUT_TEMPLATES.find((item) => item.key === template.layout) ?? LED_LAYOUT_TEMPLATES[0];
  const ratio = screen.width / screen.height;
  const content: LedContent = { ...screen.content, ...lookOf(template, screen.content), ...currentLines(screen.content) };
  const texts = layout.build({ content, ratio, measure: createMeasure(ratio), lunar: template.lunar });
  if (template.panel && texts.length) {
    const top = Math.min(...texts.map((element) => element.y - element.size));
    const bottom = Math.max(...texts.map((element) => element.y + element.size));
    // Phần tử đầu mảng nằm dưới cùng
    texts.unshift(makePanel({ box: "dark", x: content.textX ?? 50, y: (top + bottom) / 2, width: 86, size: bottom - top + 6 }));
  }
  return { ...screen, theme: template.theme ?? screen.theme, content: { ...content, texts } };
};
