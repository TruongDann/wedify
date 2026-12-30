/**
 * Mẫu "Nơ hồng" — thiệp sinh nhật nền hồng phấn: tấm ren trắng treo dưới chiếc nơ lớn, ảnh tròn, bóng bay trái tim,
 * đếm ngược, bốn tấm ảnh, bản đồ và xác nhận tham dự.
 *
 * Ảnh trong public/assets/images/templates/pink-bow: cô gái là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/pink-bow/${name}.${ext}`;

// Bảng màu chung
const ROSE = "#ee76a0";
const BLUSH = "#ffdee7";
const RIBBON = "#fbc3d3";

// Font chung
const TITLE = "iCiel Showcase";
const SANS = "Montserrat";
const THIN = "FTV VIP Signora";

const PARTY_DATE = "2027-05-08T18:00";
const VENUE = "Số 20 Đường Lê Quý Đôn, Quận 3, TP.HCM";
const { elements, text, photo, widget } = createBuilder("pkb", PARTY_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: ROSE, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const girl = (file: string, box: Box, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "slideUp") =>
  photo(asset(file), box, animation, 0, { alt: "Ảnh sinh nhật", ...extra });
/** Ảnh viền hồng bo góc: viền vẽ giữa mép ảnh, nửa ngoài bị bo góc cắt đi nên viền 10 chỉ hiện 5. */
const framed = (file: string, frame: Box, radius = 18, animation?: Parameters<typeof photo>[2]) =>
  girl(file, frame, { borderRadius: round(radius), border: { width: 10, color: RIBBON, style: "solid", position: "all" } }, animation);
const draw = (file: string, box: Box, alt: string, animation: Parameters<typeof photo>[2] = "zoom", extra: Partial<ImageElement> = {}) =>
  photo(asset(file), box, animation, 0.1, { alt, objectFit: "contain", ...extra });
const lace = (file: string, box: Box) => photo(asset(file, "svg"), box, "fadeIn", 0, { alt: "Tấm ren trắng", objectFit: "fill" });

const WIDGET_STYLE = {
  color: ROSE,
  accentColor: ROSE,
  backgroundColor: "transparent",
  borderRadius: 10,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Tấm ren treo dưới nơ lớn
// ===========================================================================
lace("lace-tall", [14, 88, 472, 772]);
draw("bow-big", [156, 4, 188, 200], "Nơ hồng lớn", "slideDown");
framed("shot-wish", [119, 144, 263, 263], 131, "zoom");
say("Tiệc sinh nhật tuổi 20 của My", [30, 417, 440, 36], 26, { font: TITLE, bold: true });
draw("bow-small", [214, 460, 72, 62], "Nơ hồng nhỏ");
say(
  "Mới hôm nào còn đội mũ giấy thổi nến,\nvậy mà mình đã hai mươi rồi.\nNăm nay mình muốn mời\nnhững người mình thương nhất\nđến ăn bánh, chụp hình và kể chuyện cũ.",
  [40, 546, 420, 115],
  15,
);
say("08.05.2027  18:00", [40, 706, 420, 42], 33, { font: THIN });
say("Tiệm bánh Mây Hồng, Quận 3", [40, 764, 420, 32], 23, { font: THIN });

// ===========================================================================
// 2. Bóng bay, đếm ngược và ảnh bên bánh kem
// ===========================================================================
draw("heart-balloon", [213, 886, 74, 190], "Bóng bay trái tim", "slideUp");
say("Còn bao lâu nữa nhỉ?", [30, 1100, 440, 36], 26, { font: TITLE, bold: true });
widget("countdown", [62, 1152, 376, 74], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "boxes" });
lace("lace-square", [14, 1262, 472, 560]);
framed("shot-cake", [52, 1306, 396, 280]);
say(
  "Điều ước tuổi mới của mình:\nbớt thức khuya, học bơi cho xong,\nđi Đà Lạt một chuyến với cả nhóm.\nCòn một điều nữa, mình giữ bí mật.",
  [50, 1614, 400, 104],
  16,
);
draw("bow-small", [214, 1730, 72, 62], "Nơ hồng nhỏ");

// ===========================================================================
// 3. Ảnh
// ===========================================================================
framed("shot-balloons", [28, 1874, 214, 286], 18, "slideRight");
framed("shot-gift", [258, 1920, 214, 286], 18, "slideLeft");
framed("shot-cosmos", [28, 2180, 214, 286], 18, "slideRight");
say("Quà thì tùy,\nngười thì phải có mặt nha!", [256, 2270, 222, 56], 15);
draw("heart-balloon", [330, 2348, 58, 148], "Bóng bay trái tim", "slideUp");

// ===========================================================================
// 4. Bản đồ, xác nhận tham dự trên tấm ren dài
// ===========================================================================
const RSVP = { ...DEFAULT_RSVP_SETTINGS, title: "Bạn đến chơi nhé?", messageLabel: "Lời chúc gửi My", buttonColor: ROSE, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
const laceHeight = 452 + rsvpHeight + 62;
lace("lace-long", [14, 2560, 472, laceHeight]);
draw("bow-big", [175, 2496, 150, 160], "Nơ hồng lớn", "slideDown");
say("Hẹn nhau ở đây", [40, 2668, 420, 36], 26, { font: TITLE, bold: true });
say(VENUE, [40, 2712, 420, 32], 21, { font: THIN });
widget("map", [62, 2762, 376, 220], {
  ...WIDGET_STYLE,
  color: "#7a3f55",
  backgroundColor: WHITE,
  fontFamily: "Arial",
  map: { address: VENUE, placeName: "Tiệm bánh Mây Hồng", buttonText: "Xem bản đồ" },
});
widget("rsvp", [90, 3012, 320, rsvpHeight], { ...WIDGET_STYLE, color: "#7a3f55", fontFamily: "Arial", shadow: false, rsvp: RSVP });

// ===========================================================================
// 5. Lời cảm ơn
// ===========================================================================
const y = 2560 + laceHeight + 40;
draw("heart-balloon", [64, y + 28, 66, 170], "Bóng bay trái tim", "slideUp");
draw("heart-balloon", [372, y, 66, 170], "Bóng bay trái tim", "slideUp", { flipX: true });
say("Cảm ơn bạn\nđã lớn lên cùng mình!", [110, y + 62, 280, 76], 24, { font: TITLE, bold: true });
draw("bow-small", [210, y + 160, 80, 68], "Nơ hồng nhỏ");

export const pinkBowTemplate: Template = {
  id: "pink-bow",
  name: "Nơ hồng",
  thumbnail: asset("front"),
  category: "birthday",
  accent: ROSE,
  code: "B004",
  tier: "FREE",
  description:
    "Thiệp sinh nhật nền hồng phấn với tấm ren trắng treo dưới chiếc nơ lớn: ảnh tròn, bóng bay trái tim, đếm ngược, điều ước tuổi mới, bốn tấm ảnh, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: y + 270,
    backgroundColor: BLUSH,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
