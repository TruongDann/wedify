export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export type AnimationType =
  | "none"
  | "fadeIn"
  | "slideIn" // cũ: trượt lên có nảy — giữ để thiệp đã lưu vẫn chạy như trước
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight"
  | "bounce"
  | "pulse"
  | "shake"
  | "zoom";

export interface ElementAnimation {
  enabled: boolean;
  /** true = lặp liên tục, false = chạy một lần khi cuộn tới */
  continuous: boolean;
  type: AnimationType;
  /** Thời lượng hiệu ứng xuất hiện (giây); bỏ trống thì dùng mặc định của từng loại */
  duration?: number;
  /** Chờ bao lâu (giây) sau khi cuộn tới mới chạy */
  delay?: number;
}

export interface BaseElement {
  id: string;
  type: "text" | "image" | "shape" | "sticker" | "widget" | "tool";
  position: Position;
  size: Size;
  rotation: number;
  opacity: number;
  zIndex: number;
  locked: boolean;
  /** Các phần tử cùng groupId được chọn, kéo, nhân đôi và xóa cùng nhau trong editor */
  groupId?: string;
  /** Việc xảy ra khi khách bấm vào phần tử ở trang xem thiệp */
  clickAction?: ClickAction;
}

export type ClickAction =
  | { type: "none" }
  | { type: "link"; url: string }
  | { type: "scroll"; targetId: string }
  | { type: "call"; phone: string }
  | { type: "gift" };

export interface TextElement extends BaseElement {
  type: "text";
  content: string;
  /** Khuôn chữ có mã hồ sơ cưới (`{cô dâu} & {chú rể}`): nút "Hồ sơ cưới" điền lại `content` từ đây */
  bindText?: string;
  /** "ceremony:2": nút chữ mở chỉ đường tới địa chỉ lễ thứ 2 trong hồ sơ cưới */
  bindProfile?: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  textDecoration: "none" | "underline" | "line-through";
  textAlign: "left" | "center" | "right";
  color: string;
  backgroundColor: string;
  lineHeight: number;
  letterSpacing: number;
  // Padding
  padding: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  // Border
  border: {
    width: number;
    color: string;
    style: "solid" | "dashed" | "dotted" | "none";
    position: "all" | "top" | "bottom" | "left" | "right";
  };
  // Border Radius
  borderRadius: {
    topLeft: number;
    topRight: number;
    bottomLeft: number;
    bottomRight: number;
  };
  // Shadow
  shadow: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
  // Link
  hyperlink: string;
  // Animation
  animation: ElementAnimation;
  // Text Effects
  textEffect: {
    type:
      | "none"
      | "shadow"
      | "lift"
      | "hollow"
      | "splice"
      | "outline"
      | "echo"
      | "glitch"
      | "neon"
      | "background"
      | "curve"
      // Chữ nổi 3D, chỉ có ở màn hình LED
      | "metal"
      | "puffy";
    offset: number;
    direction: number;
    blur: number;
    transparency: number;
    color: string;
    intensity: number;
    spread: number;
    roundness: number;
    curveAmount: number;
  };
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  /** Ảnh trước khi xóa nền — để khôi phục lại */
  originalSrc?: string;
  alt: string;
  /** Lật ảnh ngang / dọc (chỉ lật nội dung ảnh, khung giữ nguyên) */
  flipX?: boolean;
  flipY?: boolean;
  objectFit: "cover" | "contain" | "fill";
  // Padding
  padding: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  // Border
  border: {
    width: number;
    color: string;
    style: "solid" | "dashed" | "dotted" | "none";
    position: "all" | "top" | "bottom" | "left" | "right";
  };
  // Border Radius
  borderRadius: {
    topLeft: number;
    topRight: number;
    bottomLeft: number;
    bottomRight: number;
  };
  // Shadow
  shadow: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
  // Link
  hyperlink: string;
  // Animation
  animation: ElementAnimation;
  // Image filters
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
    grayscale: number;
  };
}

export interface ShapeElement extends BaseElement {
  type: "shape";
  shapeType:
    | "rectangle"
    | "circle"
    | "triangle"
    | "heart"
    | "star"
    | "line"
    | "diamond"
    | "pentagon"
    | "hexagon"
    | "arrow"
    | "cloud"
    | "speechBubble"
    | "cross"
    | "ring";
  fill: string;
  stroke: string;
  strokeWidth: number;
  animation?: ElementAnimation;
  // Shadow
  shadow?: {
    enabled: boolean;
    x: number;
    y: number;
    blur: number;
    color: string;
  };
}

export interface StickerElement extends BaseElement {
  type: "sticker";
  src: string;
  category: string;
}

export type WidgetKind =
  | "calendar"
  | "countdown"
  | "rsvp"
  | "map"
  | "call"
  | "reminder"
  | "youtube"
  | "slideshow"
  | "album"
  | "giftQr"
  | "envelope"
  | "particle";

/** Nút gọi điện / Lời nhắc lịch */
export interface ButtonSettings {
  label: string;
  /** Số điện thoại cho nút gọi */
  phone: string;
  /** Tên sự kiện khi khách thêm vào lịch */
  eventTitle: string;
}

/** Video YouTube, trình chiếu ảnh, album ảnh */
export interface MediaSettings {
  videoUrl: string;
  images: string[];
  /** Số giây giữa hai ảnh khi trình chiếu */
  interval: number;
  /** Số cột của album */
  columns: number;
}

/** Phong bì trong thân thiệp: khách cuộn tới / chạm vào thì nắp mở, thiệp ảnh trượt ra */
export interface EnvelopeSettings {
  /** Ảnh trên tấm thiệp bên trong */
  image: string;
  /** Màu giấy phong bì */
  paperColor: string;
  /** Màu lót bên trong (thấy khi nắp mở) */
  liningColor: string;
  /** Màu dấu sáp */
  sealColor: string;
  /** Chữ trên dấu sáp, vd. "M & N"; trống = dấu trơn */
  sealText: string;
  /** "scroll" = tự mở khi cuộn tới, "tap" = khách chạm để mở */
  openOn: "scroll" | "tap";
  /** Giấy phẳng, mỗi mặt gấp một sắc độ (mặc định: giấy có vân) */
  flat?: boolean;
}

/** Hiệu ứng hạt trong một vùng của thiệp (khác hiệu ứng rơi phủ cả thiệp) */
export interface ParticleSettings {
  kind: FallingKind;
  /** Rơi xuống hay bay lên */
  direction: "down" | "up";
  /** Số hạt trong vùng */
  density: number;
  /** 0.5 = chậm … 2 = nhanh */
  speed: number;
  /** Màu hạt; trống = màu mặc định của loại hạt */
  color: string;
}

/** Mã QR nhận tiền mừng (VietQR) */
export interface GiftSettings {
  title: string;
  /** Mã ngân hàng theo VietQR, vd. VCB, TCB, MB */
  bankCode: string;
  accountNumber: string;
  accountName: string;
  /** Nội dung chuyển khoản gợi ý */
  note: string;
}

export interface RsvpSettings {
  title: string;
  nameLabel: string;
  attendLabel: string;
  attendYesText: string;
  attendNoText: string;
  /** Hỏi số người đi cùng */
  enableGuestCount: boolean;
  guestCountLabel: string;
  /** Hỏi khách nhà trai hay nhà gái */
  enableGuestSide: boolean;
  guestSideLabel: string;
  groomSideText: string;
  brideSideText: string;
  /** Ô lời chúc */
  enableMessage: boolean;
  messageLabel: string;
  submitText: string;
  thankYouText: string;
  buttonColor: string;
  buttonTextColor: string;
}

export interface MapSettings {
  /** Địa chỉ để tìm trên Google Maps */
  address: string;
  /** Tên địa điểm hiện trên thẻ bản đồ */
  placeName: string;
  buttonText: string;
}

/** Tiện ích tương tác: lịch, đếm ngược, form xác nhận tham dự, bản đồ. */
export interface WidgetElement extends BaseElement {
  type: "widget";
  widget: WidgetKind;
  /** Thời điểm cưới, dạng "YYYY-MM-DDTHH:mm" (giờ địa phương) — dùng cho lịch và đếm ngược */
  eventDate: string;
  /** Lấy dữ liệu nào từ hồ sơ cưới: "ceremony:2" (bản đồ lễ thứ 2), "gift:bride" / "gift:groom" (QR mừng cưới) */
  bindProfile?: string;
  fontFamily: string;
  /** Font riêng cho dòng "Tháng … / …" của lịch; bỏ trống = dùng `fontFamily` */
  titleFontFamily?: string;
  /** Màu chữ */
  color: string;
  /** Màu nhấn: ô đếm ngược, ngày được đánh dấu trên lịch, ghim bản đồ */
  accentColor: string;
  backgroundColor: string;
  borderRadius: number;
  /** Viền (vẽ phía trong khung); 0 / bỏ trống = không viền */
  borderWidth?: number;
  borderColor?: string;
  /** Đổ bóng mềm dưới khung */
  shadow?: boolean;
  /** Kiểu có sẵn đang dùng (để đánh dấu trong bảng chọn); sửa màu tay vẫn giữ giá trị này */
  stylePreset?: WidgetStylePreset;
  /** Cách vẽ đếm ngược */
  countdownStyle?: "boxes" | "circles" | "plain" | "small" | "column";
  /** Lịch: false = chỉ hiện các ngày, ẩn dòng tháng và thứ */
  calendarHeader?: boolean;
  /** Lịch: dấu ở ngày cưới, trái tim đặc hoặc vệt cọ hình tim */
  dayMarker?: "heart" | "brush";
  animation: ElementAnimation;
  rsvp: RsvpSettings;
  map: MapSettings;
  /** Thêm sau: thiệp lưu trước đó có thể thiếu — đọc qua widgetButton/widgetMedia/widgetGift */
  button?: ButtonSettings;
  media?: MediaSettings;
  gift?: GiftSettings;
  envelope?: EnvelopeSettings;
  particle?: ParticleSettings;
}

export type WidgetStylePreset = "card" | "paper" | "outline" | "filled";

export type ToolKind = "contactCard" | "guestbook";

/**
 * Tiện ích mở rộng của Wedify mà nhánh dev chưa có (thẻ liên hệ nhiều kênh, sổ lưu bút kết nối API).
 * Cấu hình nằm trong `props`.
 * Tách khỏi `WidgetElement` (tiện ích gốc của nhánh dev) để hai hệ cùng tồn tại.
 */
/** Một dòng của thẻ liên hệ: tên, kênh (phone, zalo, email…) và số / link */
export interface ContactItem {
  label?: string;
  type?: string;
  value?: string;
}

/** Cấu hình tiện ích DOM (thẻ liên hệ, sổ lưu bút); mọi trường đều tuỳ chọn vì thiệp cũ có thể thiếu */
export interface ToolProps {
  title?: string;
  description?: string;
  /** Sổ lưu bút: cho khách viết lời chúc */
  showForm?: boolean;
  /** Thẻ liên hệ */
  items?: ContactItem[];
  accent?: string;
  textColor?: string;
  bgColor?: string;
  fontFamily?: string;
  radius?: number;
}

export interface ToolElement extends BaseElement {
  type: "tool";
  tool: ToolKind;
  props: ToolProps;
  animation?: ElementAnimation;
}

export type EditorElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | StickerElement
  | WidgetElement
  | ToolElement;

export interface BackgroundMusic {
  name: string;
  artist: string;
  duration: string;
  src?: string;
  icon?: string;
  iconColor?: string;
  /** Đoạn được phát (giây); bỏ trống = từ đầu / tới hết bài. Phát lặp trong đoạn này */
  startTime?: number;
  endTime?: number;
  /** Âm lượng khách nghe trên thiệp, 0–100; bỏ trống = DEFAULT_MUSIC_VOLUME */
  volume?: number;
  /** Tự phát khi khách mở thiệp; bỏ trống = có */
  autoPlay?: boolean;
}

export interface CanvasSettings {
  /** Loại thiệp (cưới, đính hôn, sinh nhật...), lấy từ mẫu; bỏ trống = thiệp cưới */
  category?: string;
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage: string | null;
  backgroundSize: "cover" | "contain" | "fill";
  /** Video chạy lặp, không tiếng, phủ trên màu / ảnh nền và nằm dưới mọi phần tử */
  backgroundVideo?: BackgroundVideo | null;
  backgroundMusic: BackgroundMusic | null;
  /** Đang nghe thử trong trình sửa (chỉ để xoay nút nhạc trên khung vẽ) */
  isMusicPlaying: boolean;
  /** Hiệu ứng rơi phủ lên thiệp (hoa, tim, tuyết...) */
  fallingEffect?: FallingEffect | null;
  /** Màn chào khách trước khi vào thiệp */
  intro?: IntroSettings | null;
  /** Cách trang xem thiệp hiển thị (tự cuộn, bố cục máy tính) */
  viewer?: ViewerSettings;
  /** Thanh tương tác cho khách: lời chúc, thích, mừng cưới */
  interaction?: InteractionSettings;
}

export interface BackgroundVideo {
  /** Link video MP4 / WEBM (đã tải lên máy chủ hoặc link ngoài) */
  src: string;
  /** 0 … 1 */
  opacity: number;
  /** "top" = ở đầu thiệp, rộng bằng thiệp, cao theo tỉ lệ video; "cover" = phủ cả thiệp */
  fit: "top" | "cover";
}

export interface ViewerSettings {
  /** Tự cuộn chậm xuống sau khi khách mở thiệp; khách chạm vào thì dừng */
  autoScroll: boolean;
  /** Tốc độ tự cuộn, px mỗi giây */
  scrollSpeed: number;
  /** Trên máy tính: "split" = thiệp ở giữa, thông tin + lời chúc hai bên; "classic" = chỉ thiệp */
  desktopLayout: "classic" | "split";
  /** Tiêu đề và lời giới thiệu hiện ở cột trái bố cục split */
  title: string;
  description: string;
  /**
   * Ẩn logo và chữ "Made with Wedify" ở trang xem thiệp. Chỉ có tác dụng khi gói của chủ thiệp có
   * `hasWatermarkRemoval` và còn hạn: API trả `hideBranding` đã kiểm tra gói.
   */
  hideBranding?: boolean;
}

export interface InteractionSettings {
  enabled: boolean;
  wishes: boolean;
  like: boolean;
  /** Nút mừng cưới — mở hộp QR của tiện ích QR mừng cưới */
  gift: boolean;
  /** Lời chúc hiện nổi trên thiệp cho mọi khách, hay chỉ người gửi thấy */
  showWishesPublicly: boolean;
}

export type FallingKind = "petals" | "hearts" | "snow" | "leaves" | "confetti" | "stars";

export interface FallingEffect {
  kind: FallingKind;
  /** Số hạt trên màn hình */
  density: number;
  /** Tốc độ rơi, 0.5 = chậm … 2 = nhanh */
  speed: number;
  /** Màu chính; bỏ trống dùng màu mặc định của từng loại */
  color?: string;
}

/** "gate-*" = màn mở hai cánh dùng ảnh có sẵn (xem GATE_INTROS); "letter-*" = phong thư kèm ảnh cưới (xem LETTER_INTROS) */
export type IntroStyle =
  | "envelope"
  | "curtain"
  | "gate-ivory"
  | "gate-floral"
  | "gate-olive"
  | "gate-lace"
  | "letter-calla"
  | "letter-rose"
  | "letter-daisy";

export interface IntroSettings {
  style: IntroStyle;
  /** Dòng chữ lớn, vd. tên cô dâu chú rể */
  title: string;
  subtitle: string;
  buttonText: string;
  /** Màu phong bì / rèm */
  color: string;
  textColor: string;
}

export interface Template {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
  /** Màu nhấn của mẫu, dùng cho nhãn/thẻ mẫu */
  accent?: string;
  /** Mã mẫu hiển thị ở kho mẫu, tìm được (vd. "W001") */
  code?: string;
  /** Gói tối thiểu để dùng mẫu; bỏ trống = Free */
  tier?: "FREE" | "BASIC" | "PREMIUM";
  /** Một câu giới thiệu phong cách mẫu (trang chi tiết mẫu) */
  description?: string;
  /** Ngày đưa mẫu lên (YYYY-MM-DD), dùng để sắp xếp "Mới nhất" */
  publishedAt?: string;
  canvasSettings: CanvasSettings;
  elements: EditorElement[];
}

/** Toàn bộ dữ liệu một thiệp — thứ được lưu lại và dùng để hiển thị cho khách. */
export interface CardDocument {
  version: 1;
  canvasSettings: CanvasSettings;
  elements: EditorElement[];
  savedAt: string;
  /** Bản nháp của thiệp đã lưu: dấu của nội dung trên máy chủ mà bản nháp này sửa tiếp từ đó */
  base?: string;
}

export interface HistoryState {
  elements: EditorElement[];
  canvasSettings: CanvasSettings;
}

/**
 * Hồ sơ thiệp (`Invitation.profileJson`): ngày giờ cưới, địa điểm, tài khoản nhận mừng, ảnh chia sẻ...
 * Dữ liệu tự do từ API: mọi trường đều tuỳ chọn, trường khác được giữ nguyên khi lưu lại.
 */
export interface InvitationProfile {
  weddingDate?: string;
  weddingTime?: string;
  location?: string;
  address?: string;
  mapUrl?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  /** Lời xưng hô thay cho {{guest}} khi khách mở link chung */
  guestDefault?: string;
  cover?: { image?: string };
  previewImage?: string;
  thumbnail?: string;
  templateId?: string;
  /** Thiệp tạo theo luồng điền thông tin, chưa mở trong editor */
  guided?: boolean;
  [key: string]: unknown;
}
