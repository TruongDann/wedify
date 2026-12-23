import { userAuth } from "@/lib/auth";
import type { LedElement } from "./ledElements";

// Màn hình LED (#20): GET/POST /led-screens, GET/PUT/DELETE /led-screens/:id,
// GET /led-screens/:id/display (công khai, cho trang trình chiếu /led/[id]).

/** led: màn hình LED tiệc cưới · video: video dạm ngõ 16:9, xuất MP4 (cùng dữ liệu, cùng trình sửa) */
export type LedKind = "led" | "video";
export type LedAspect = "16:9" | "21:9" | "32:9" | "4:3" | "9:16" | "3:4" | "custom";
export type LedTheme =
  | "stage"
  | "gold"
  | "curtain"
  | "stars"
  | "galaxy"
  | "dusk"
  | "velvet"
  | "silk"
  | "petals"
  // Cảnh truyền thống (dạm ngõ, đám hỏi)
  | "songhy"
  | "lotus"
  | "peach"
  | "lantern"
  // Cảnh 3D nhiều lớp
  | "garden"
  | "meadow"
  | "swan"
  | "spring"
  // Cảnh nhiều lớp kiểu ảnh chụp lễ cưới
  | "garden-aisle"
  | "beach-vow"
  | "evening-party"
  | "silk-hall"
  | "glass-house"
  | "family-rite"
  | "fan-moon"
  // Mây minh hoạ phẳng nhiều lớp
  | "cloud-candy"
  | "cloud-sea"
  // Giấy cắt lớp
  | "paper-pink"
  | "paper-red"
  | "paper-moon"
  // Nền 3D (three.js, WebGL)
  | "aurora"
  | "ribbons"
  | "cosmos";
/** script: tên viết tay · monogram: chữ lồng · classic: chữ in có chân */
export type LedLayout = "script" | "monogram" | "classic";
/** Khung phía sau chữ: không / nền sáng mờ / nền tối mờ */
export type LedPanel = "none" | "light" | "dark";
/**
 * Hiệu ứng động. sparkle / petals / bokeh (canvas) chỉ phủ lên ảnh nền vì nền động đã có chuyển động riêng;
 * các hiệu ứng hạt (tsParticles) chạy trên mọi nền.
 */
export type LedEffect = "none" | "sparkle" | "petals" | "bokeh" | LedParticleEffect;
export type LedParticleEffect = "fireworks" | "hearts" | "confetti" | "snow" | "bubbles" | "fireflies";

export interface LedTrack {
  id: string;
  name: string;
  artist?: string;
  /** URL file nhạc (đã tải lên hoặc trong thư viện) */
  src: string;
}

/** all: hết danh sách thì phát lại từ đầu · one: lặp một bài */
export type LedMusicRepeat = "all" | "one";

export interface LedMusic {
  tracks: LedTrack[];
  repeat: LedMusicRepeat;
  shuffle: boolean;
  /** 0 – 100 */
  volume: number;
}

export const LED_TRACK_LIMIT = 30;
export const DEFAULT_LED_MUSIC: LedMusic = { tracks: [], repeat: "all", shuffle: false, volume: 80 };

export interface LedContent {
  /** Màn hình cũ chưa có: coi như "script" */
  layout?: LedLayout;
  /** Chữ lồng tự đặt, VD "B&C"; trống thì lấy chữ cái đầu tên gọi */
  monogram?: string;
  /** Ảnh nền (ảnh có sẵn hoặc ảnh tải lên); trống thì dùng nền động `theme` */
  backdrop?: string;
  /** Điểm lấy nét của ảnh nền khi khung cắt bớt ảnh (%) */
  backdropX?: number;
  backdropY?: number;
  /** Hiệu ứng phủ lên ảnh nền */
  effect?: LedEffect;
  /** Tâm khối chữ (% khung) và độ rộng tối đa (% chiều ngang) */
  textX?: number;
  textY?: number;
  textWidth?: number;
  panel?: LedPanel;
  eyebrow: string;
  groom: string;
  bride: string;
  joiner: string;
  date: string;
  footer: string;
  textColor: string;
  accentColor: string;
  /** 0.6 – 1.6 */
  fontScale: number;
  /**
   * Hộp văn bản, đường kẻ, khung mờ (vẽ theo thứ tự, phần tử sau nằm trên).
   * Màn hình cũ chưa có: vẽ khối chữ theo bố cục `layout`; trang sửa đổi sang phần tử khi mở.
   */
  texts?: LedElement[];
  /** Nhạc phát khi trình chiếu */
  music?: LedMusic;
  /** Số giây hiện trang đầu (chỉ dùng khi có nhiều trang) */
  duration?: number;
  /** Kiểu chuyển giữa các trang; trống là "fade" */
  transition?: LedTransition;
  /** Các trang sau trang đầu (chỉ có ở màn hình LED). Đọc và sửa qua `ledPages.ts` */
  pages?: LedPage[];
}

export type LedTransition = "fade" | "slide" | "zoom" | "none";

export const LED_TRANSITIONS: Array<{ value: LedTransition; label: string }> = [
  { value: "fade", label: "Mờ dần" },
  { value: "slide", label: "Trượt" },
  { value: "zoom", label: "Phóng" },
  { value: "none", label: "Không" },
];

/** Một trang thêm của màn hình LED: nền, màu, hiệu ứng, chữ riêng */
export interface LedPage
  extends Pick<LedContent, "backdrop" | "backdropX" | "backdropY" | "effect" | "textX" | "textY" | "textWidth" | "fontScale" | "textColor" | "accentColor"> {
  id: string;
  theme: LedTheme;
  /** Số giây hiện trang */
  duration: number;
  texts: LedElement[];
}

/** Tính cả trang đầu (API: LedPageDto) */
export const LED_PAGE_LIMIT = 8;
export const LED_PAGE_SECONDS = 8;

export interface LedScreenData {
  title: string;
  aspect: LedAspect;
  width: number;
  height: number;
  theme: LedTheme;
  content: LedContent;
}

export interface LedScreen extends LedScreenData {
  id: string;
  kind: LedKind;
  /** Đã trả phí nâng cấp lẻ: không tính vào hạn mức của gói */
  upgradedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const LED_ASPECTS: Array<{ value: LedAspect; label: string; width: number; height: number; hint: string }> = [
  { value: "16:9", label: "16:9", width: 1920, height: 1080, hint: "TV, máy chiếu, màn LED thông thường" },
  { value: "21:9", label: "21:9", width: 2560, height: 1080, hint: "Màn LED sân khấu rộng" },
  { value: "32:9", label: "32:9", width: 3840, height: 1080, hint: "Vách LED dài phía sau sân khấu" },
  { value: "4:3", label: "4:3", width: 1600, height: 1200, hint: "Máy chiếu, màn chiếu đời cũ" },
  { value: "9:16", label: "9:16", width: 1080, height: 1920, hint: "Cột LED đứng hai bên sân khấu, standee" },
  { value: "3:4", label: "3:4", width: 1080, height: 1440, hint: "Màn đứng thấp ở cửa đón khách" },
  { value: "custom", label: "Tuỳ chỉnh", width: 1920, height: 1080, hint: "Nhập đúng độ phân giải màn hình" },
];

// Trình sửa chỉ cho chọn các cảnh `layered`. Những nền còn lại đã ngừng, giữ phần vẽ để bản lưu từ trước vẫn chiếu đúng.
export const LED_THEMES: Record<LedTheme, { label: string; description: string; textColor: string; accentColor: string; webgl?: boolean; layered?: boolean }> = {
  stage: { label: "Sân khấu bạc", description: "Đèn chiếu, kim tuyến bạc rơi, sàn hạt sáng", textColor: "#ffffff", accentColor: "#dfe7f5" },
  gold: { label: "Kim tuyến vàng", description: "Bụi vàng rơi dưới đèn sân khấu", textColor: "#fff8e7", accentColor: "#e8c879" },
  curtain: { label: "Rèm đèn", description: "Dây đèn vàng buông trên nền xanh đêm", textColor: "#ffffff", accentColor: "#f3d48b" },
  stars: { label: "Trời sao", description: "Sao lấp lánh và sao băng", textColor: "#ffffff", accentColor: "#f5d27a" },
  galaxy: { label: "Ngân hà", description: "Tinh vân tím xanh, bụi sao xoay chậm", textColor: "#ffffff", accentColor: "#f3c7ff" },
  dusk: { label: "Hoàng hôn", description: "Trời chiều hồng cam, mây trôi chậm", textColor: "#ffffff", accentColor: "#ffe3c2" },
  velvet: { label: "Rèm nhung", description: "Rèm nhung đỏ, đèn chùm, ánh vàng ấm", textColor: "#fff3dc", accentColor: "#e9c27a" },
  silk: { label: "Lụa đỏ", description: "Dải lụa vàng trên nền đỏ song hỷ", textColor: "#fff3d6", accentColor: "#f2c46b" },
  petals: { label: "Hoa rơi", description: "Nền kem sáng, cánh hoa hồng rơi nhẹ", textColor: "#7a2e3b", accentColor: "#c0566b" },
  songhy: { label: "Song hỷ", description: "Nền đỏ son, khung hồi văn vàng, bùa hỷ đung đưa", textColor: "#fff3d6", accentColor: "#f2c46b" },
  lotus: { label: "Đầm sen", description: "Sen hồng dưới trăng, mặt nước lăn tăn", textColor: "#fff6ea", accentColor: "#f7c6d3" },
  peach: { label: "Hoa đào", description: "Cành đào nở, cánh hoa bay theo gió", textColor: "#8a2438", accentColor: "#b06a1c" },
  lantern: { label: "Đèn lồng", description: "Phố đêm đèn lồng, hoa đăng trôi lên", textColor: "#fff1d8", accentColor: "#ffc46b" },
  garden: { label: "Vườn cổ tích", description: "Cột cẩm thạch, hoa hồng, vương miện pha lê, cánh hoa xoay vòng", textColor: "#7a2e4f", accentColor: "#9a5a2a", layered: true },
  meadow: { label: "Đồi cỏ trên mây", description: "Đồi cỏ, mây bông, bóng bay và bong bóng, cảnh 3D tươi sáng", textColor: "#2f5a4a", accentColor: "#b4527a", layered: true },
  swan: { label: "Thiên nga hồng", description: "Khung hoa văn, đôi thiên nga, đèn lồng cổ và mẫu đơn hồng", textColor: "#8a2f55", accentColor: "#a8552f", layered: true },
  spring: { label: "Vườn nắng", description: "Mây vàng, cây hoa anh đào, hoa cận cảnh trong nắng", textColor: "#ffffff", accentColor: "#fff3c9", layered: true },
  "garden-aisle": { label: "Lễ cưới trong vườn", description: "Lối cỏ rải cánh hồng, hoa cưới và vải voan hai bên", textColor: "#3b4a3f", accentColor: "#9c5f5c", layered: true },
  "beach-vow": { label: "Lễ cưới bên biển", description: "Biển sớm, cổng gỗ vải lanh, hoa trắng và đèn nến", textColor: "#2e4a5c", accentColor: "#9c6540", layered: true },
  "evening-party": { label: "Tiệc tối dây đèn", description: "Vườn chạng vạng, dây đèn vàng, bàn tiệc nến và hoa", textColor: "#fff3df", accentColor: "#f0cf9a", layered: true },
  "silk-hall": { label: "Sảnh rèm lụa", description: "Rèm lụa ngà, hoa trắng, chân nến đồng", textColor: "#4d4038", accentColor: "#94694a", layered: true },
  "glass-house": { label: "Nhà kính hoa", description: "Nhà kính trắng ngập sáng, hoa leo và dương xỉ", textColor: "#35493c", accentColor: "#96604f", layered: true },
  "family-rite": { label: "Lễ gia tiên", description: "Phông lụa đỏ, tráp cưới, trầu cau, nến và hoa", textColor: "#fbe7c4", accentColor: "#f0c683", layered: true },
  "fan-moon": { label: "Đêm trăng quạt lụa", description: "Trăng tròn, vòng hồi văn vàng, quạt lụa hoa mai trên sóng", textColor: "#fff6de", accentColor: "#f6d68c", layered: true },
  "cloud-candy": { label: "Mây kẹo hồng", description: "Trời hồng, đồi sóng uốn lượn, bóng bay và thư tình", textColor: "#a02c5a", accentColor: "#c23d6c", layered: true },
  "cloud-sea": { label: "Biển mây xanh", description: "Mặt trời trên biển mây lam, hoa đào, bánh xe hoa văn", textColor: "#1b3566", accentColor: "#8a4a1c", layered: true },
  "paper-pink": { label: "Giấy cắt sen hồng", description: "Tranh giấy nhiều lớp: cánh hoa hồng, ruộng bậc thang, sóng và sen", textColor: "#8a2a45", accentColor: "#b0552f", layered: true },
  "paper-red": { label: "Giấy cắt đỏ vàng", description: "Tranh giấy nhiều lớp tông đỏ son, vàng kim cho ngày hỷ", textColor: "#8a1218", accentColor: "#7a2a0c", layered: true },
  "paper-moon": { label: "Giấy cắt đêm trăng", description: "Tranh giấy nhiều lớp dưới trăng, tông xanh đêm", textColor: "#1c2f5c", accentColor: "#6b4a14", layered: true },
  aurora: { label: "Cực quang 3D", description: "Dải sáng xanh tím uốn lượn như cực quang", textColor: "#ffffff", accentColor: "#b9f3e4", webgl: true },
  ribbons: { label: "Lụa vàng 3D", description: "Dải lụa vàng bồng bềnh trên nền rượu vang", textColor: "#fff6e3", accentColor: "#f1cf86", webgl: true },
  cosmos: { label: "Thiên hà 3D", description: "Thiên hà xoắn ốc hàng vạn ngôi sao xoay chậm", textColor: "#ffffff", accentColor: "#f6d9a8", webgl: true },
};

export const LED_EFFECTS: Array<{ value: LedEffect; label: string; backdropOnly?: boolean }> = [
  { value: "none", label: "Không" },
  { value: "sparkle", label: "Kim tuyến", backdropOnly: true },
  { value: "petals", label: "Cánh hoa", backdropOnly: true },
  { value: "bokeh", label: "Đốm sáng", backdropOnly: true },
  { value: "fireworks", label: "Pháo hoa" },
  { value: "hearts", label: "Tim bay" },
  { value: "confetti", label: "Giấy màu" },
  { value: "snow", label: "Tuyết rơi" },
  { value: "bubbles", label: "Bong bóng" },
  { value: "fireflies", label: "Đom đóm" },
];

export const isParticleEffect = (effect: LedEffect | undefined): effect is LedParticleEffect =>
  !!effect && !["none", "sparkle", "petals", "bokeh"].includes(effect);

export const LED_PANELS: Array<{ value: LedPanel; label: string }> = [
  { value: "none", label: "Không" },
  { value: "light", label: "Nền sáng" },
  { value: "dark", label: "Nền tối" },
];

export interface LedBackdrop {
  key: string;
  label: string;
  src: string;
  /** Ảnh nhỏ 480×270 cho lưới chọn */
  thumb: string;
  /** Màu và vị trí chữ đề xuất: đặt chữ vào khoảng trống của ảnh (lòng vòm, khoảng trời…) */
  textColor: string;
  accentColor: string;
  textX: number;
  textY: number;
  textWidth: number;
  /** Cỡ chữ đề xuất để cả khối chữ nằm gọn trong khoảng trống của ảnh */
  fontScale: number;
  panel: LedPanel;
  effect: LedEffect;
}

const backdrop = (
  key: string,
  label: string,
  look: Pick<LedBackdrop, "textColor" | "accentColor" | "effect"> & Partial<Pick<LedBackdrop, "textX" | "textY" | "textWidth" | "fontScale" | "panel">>,
): LedBackdrop => ({
  key,
  label,
  src: `/assets/images/led/${key}.webp`,
  thumb: `/assets/images/led/thumbs/${key}.webp`,
  textX: 50,
  textY: 50,
  textWidth: 70,
  fontScale: 0.85,
  panel: "none",
  ...look,
});

/** Ảnh đều là tông pastel sáng nên chữ dùng màu đậm, không dùng chữ trắng */
const ROSE = { textColor: "#7a2e3b", accentColor: "#9a6a12" };
const DUSK = { textColor: "#4a4470", accentColor: "#9a6a12" };
const OLIVE = { textColor: "#4a5a3c", accentColor: "#8f6f24" };

/** Thư viện ảnh nền vẽ minh hoạ (tạo riêng cho Wedify), mỗi ảnh có sẵn vị trí chữ hợp với khoảng trống của ảnh. */
export const LED_BACKDROPS: LedBackdrop[] = [
  backdrop("rose-arch", "Cổng hoa hồng", { ...ROSE, effect: "petals", textY: 48, textWidth: 46 }),
  backdrop("cloud-columns", "Cột trắng trên mây", { ...ROSE, effect: "bokeh", textY: 48, textWidth: 56 }),
  backdrop("garden-pavilion", "Vòm vườn trắng", { ...DUSK, effect: "petals", textY: 46, textWidth: 48 }),
  backdrop("pink-clouds", "Mây hồng bay", { ...ROSE, effect: "bokeh", textY: 48, textWidth: 62 }),
  backdrop("pink-podium", "Bục hồng vòm sáng", { ...ROSE, effect: "sparkle", textY: 44, textWidth: 48 }),
  backdrop("cloud-room", "Ban công mây hồng", { ...ROSE, effect: "petals", textY: 44, textWidth: 46 }),
  backdrop("meadow-sunset", "Đồng hoa hoàng hôn", { ...DUSK, effect: "bokeh", textY: 38, textWidth: 64 }),
  backdrop("misty-arches", "Lối vòm sương", { ...ROSE, effect: "sparkle", textY: 42, textWidth: 46 }),
  backdrop("greenhouse", "Nhà kính hoa cúc", { ...OLIVE, effect: "bokeh", textY: 46, textWidth: 50 }),
  backdrop("blossom-garden", "Vườn đào bên hồ", { ...ROSE, effect: "petals", textY: 40, textWidth: 52 }),
  backdrop("golden-stage", "Sân khấu mây vàng", { ...ROSE, effect: "sparkle", textY: 40, textWidth: 60 }),
  backdrop("forest-columns", "Rừng cột đá", { ...OLIVE, effect: "sparkle", textY: 42, textWidth: 56 }),
];

/** Màu, vị trí chữ đề xuất khi chọn một ảnh nền có sẵn */
export const backdropLook = (item: LedBackdrop): Partial<LedContent> => ({
  backdrop: item.src,
  backdropX: 50,
  backdropY: 50,
  effect: item.effect,
  textColor: item.textColor,
  accentColor: item.accentColor,
  textX: item.textX,
  textY: item.textY,
  textWidth: item.textWidth,
  fontScale: item.fontScale,
  panel: item.panel,
});

export const LED_LAYOUTS: Array<{ value: LedLayout; label: string; hint: string }> = [
  { value: "script", label: "Viết tay", hint: "Tên cô dâu chú rể viết tay, mềm mại" },
  { value: "monogram", label: "Chữ lồng", hint: "Hai chữ cái đầu lồng trong vòng tròn, tên nhỏ bên dưới" },
  { value: "classic", label: "Chữ in", hint: "Chữ in hoa có chân, giãn rộng, trang trọng" },
];

/** Chữ cái đầu của tên gọi (chữ cuối cùng): "Quốc Bảo" -> "B" */
const initialOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words[words.length - 1] ?? "").charAt(0).toLocaleUpperCase("vi");
};

/** Hai chữ của chữ lồng: ô tự đặt ("B&C", "B C", "BC") hoặc lấy từ tên. */
export const monogramLetters = (content: Pick<LedContent, "monogram" | "groom" | "bride">): [string, string] => {
  const custom = (content.monogram ?? "").trim();
  if (custom) {
    const parts = custom.split(/[\s&+.|/-]+/).filter(Boolean);
    if (parts.length >= 2) return [parts[0], parts[1]];
    const chars = Array.from(custom);
    return chars.length >= 2 ? [chars[0], chars.slice(1).join("")] : [custom, ""];
  }
  return [initialOf(content.groom), initialOf(content.bride)];
};

export const LED_THEME_KEYS = Object.keys(LED_THEMES) as LedTheme[];

export const LED_JOINERS = ["&", "♥", "∞", "và"];

/** Font chữ trên màn hình: nhãn, tên viết tay, ngày, chữ in có chân. Đều có đủ dấu tiếng Việt. */
export const LED_FONTS = { label: "Josefin Sans", names: "Ephesis", date: "Noto Serif Display", serif: "Cormorant Garamond", round: "Baloo 2", display: "Yeseva One" };

export const ledDisplayPath = (id: string) => `/led/${id}`;

export const toLedData = (screen: LedScreenData): LedScreenData => ({
  title: screen.title,
  aspect: screen.aspect,
  width: screen.width,
  height: screen.height,
  theme: screen.theme,
  content: { ...screen.content },
});

/** Tên gọi theo loại, dùng trong thông báo và nhãn nút */
export const LED_KIND_NOUN: Record<LedKind, string> = { led: "màn hình", video: "video" };

export const ledEditorPath = (kind: LedKind, id?: string) => `/dashboard/${kind === "video" ? "videos" : "led"}${id ? `/${id}` : ""}`;

const api = userAuth.apiFetch;

export const fetchLedScreens = (kind: LedKind = "led") => api<LedScreen[]>(`/led-screens?kind=${kind}`);

export const fetchLedScreen = (id: string) => api<LedScreen>(`/led-screens/${encodeURIComponent(id)}`);

export interface LedQuota {
  used: number;
  limit: number;
  /** Đang dùng gói Free (hoặc gói đã hết hạn) */
  free: boolean;
}

export const fetchLedQuota = (kind: LedKind) => api<LedQuota>(`/led-screens/quota?kind=${kind}`);

/** Không truyền screen: API tạo màn hình (hoặc video) mặc định từ hồ sơ cưới. */
export const createLedScreen = (kind: LedKind = "led", screen?: LedScreenData) =>
  api<LedScreen>("/led-screens", { method: "POST", body: JSON.stringify({ kind, ...(screen ? { screen } : {}) }) });

export const saveLedScreen = (id: string, screen: LedScreenData) =>
  api<LedScreen>(`/led-screens/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(screen) });

export const deleteLedScreen = (id: string) =>
  api<{ deleted: boolean }>(`/led-screens/${encodeURIComponent(id)}`, { method: "DELETE" });

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

/** Trang trình chiếu không cần đăng nhập: gọi thẳng, không kèm token. */
export const fetchLedDisplay = async (id: string): Promise<LedScreen> => {
  const response = await fetch(`${API_BASE_URL}/led-screens/${encodeURIComponent(id)}/display`, { cache: "no-store" });
  if (response.status === 404) throw new Error("Màn hình không tồn tại hoặc đã bị xoá.");
  if (!response.ok) throw new Error("Không tải được màn hình, đang thử lại…");
  return response.json() as Promise<LedScreen>;
};
