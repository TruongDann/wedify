/**
 * Mẫu "Trăng hồng" — thiệp sinh nhật cho bé: nền sơn dầu hồng phấn, ảnh vòm viền hồng, thẻ trắng nổi vân cọ,
 * khung ảnh viền trắng so le, lịch đầu đen và chữ mảnh cao.
 *
 * Ảnh trong public/assets/images/templates/pink-moon: bé gái là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/pink-moon/${name}.${ext}`;

// Bảng màu chung
const BLUSH = "#f8e4e4";
const ROSE = "#dd9994";
const BLACK = "#000000";

// Font chung
const THIN = "FTV VIP Signora";
const WIDE = "Mallong";

const PARTY_DATE = "2027-06-05T17:30";
const VENUE = "Số 18 Đường Quảng An, Tây Hồ, Hà Nội";
const { elements, text, photo, widget } = createBuilder("pim", PARTY_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const wide = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: WIDE, ...style });
const child = (file: string, box: Box, animation: Parameters<typeof photo>[2] = "fadeIn", delay = 0, extra = {}) =>
  photo(asset(file), box, animation, delay, { alt: "Ảnh sinh nhật", ...extra });
/** Ảnh viền trắng đều 6px */
const framed = (file: string, [left, top, width, height]: Box, animation: Parameters<typeof photo>[2], delay = 0) => {
  text("", [left, top, width, height], { font: "Arial", size: 10, bg: WHITE }, animation, delay);
  child(file, [left + 6, top + 6, width - 12, height - 12], animation, delay);
};
/** Thẻ trắng nổi vân cọ */
const card = (box: Box) => photo(asset("card"), box, "fadeIn", 0, { alt: "Thẻ trắng", borderRadius: round(16) });
const brush = (left: number, top: number) => photo(asset("brush", "svg"), [left, top, 108, 57, -5], "zoom", 0.1, { alt: "Nét cọ hồng", objectFit: "contain" });
const dot = (left: number, top: number, size: number) => text("", [left, top, size, size], { font: "Arial", size: 10, bg: ROSE, radius: size / 2 }, "zoom", 0.1);

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: BLACK,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

const RSVP = {
  ...DEFAULT_RSVP_SETTINGS,
  title: "Báo giúp gia đình nhé",
  enableGuestCount: true,
  messageLabel: "Lời chúc gửi bé",
  buttonColor: BLACK,
  buttonTextColor: WHITE,
};
const rsvpHeight = layoutRsvp(RSVP).height;
const RSVP_TOP = 4613;
const HEIGHT = RSVP_TOP + rsvpHeight + 300;

// ===========================================================================
// 1. Bìa: ảnh vòm, thẻ mời
// ===========================================================================
photo(asset("arch-line", "svg"), [71, 58, 358, 400], "fadeIn", 0, { alt: "Viền vòm hồng", objectFit: "fill" });
child("shot-hero", [80, 65, 342, 376], "fadeIn", 0, { borderRadius: arch(342) });
brush(172, 37);
card([51, 398, 399, 467]);
wide("BIRTHDAY PARTY", [60, 434, 380, 45], 26, { bold: true, spacing: 0.8 });
wide("12", [176, 479, 84, 90], 53);
wide("TH", [243, 508, 52, 45], 26, { bold: true });
say("Trân trọng mời bạn đến dự tiệc sinh nhật lần thứ 12 của con!", [54, 581, 392, 24], 18);
say("Ngày 05 tháng 06 năm 2027", [60, 622, 380, 24], 18);
say("Tại nhà hàng Vườn Trăng", [60, 653, 380, 24], 18);
wide("Trần Bảo Ngọc", [60, 703, 380, 48], 27, { bold: true, spacing: 0.6 });
wide("YOU ARE CORDIALLY INVITED TO ATTEND", [60, 819, 380, 29], 17, { bold: true, spacing: 1.2 });

// ===========================================================================
// 2. Ảnh so le
// ===========================================================================
framed("shot-poster", [54, 974, 299, 398], "slideRight");
say("A SPECIAL DAY, A SPECIAL BLESSING", [198, 1137, 352, 28, 90], 22);
framed("shot-star", [269, 1327, 181, 241], "slideLeft", 0.1);
dot(428, 1305, 45);
say("SWEET BABY", [110, 1494, 170, 30], 22);
framed("shot-wide", [108, 1523, 215, 148], "slideRight", 0.2);

// ===========================================================================
// 3. Lời nhắn của ba mẹ
// ===========================================================================
card([45, 1789, 415, 324]);
say(
  "“Ngày con lên mười hai,\nmặt trăng cũng sáng hơn một chút.\nBa mẹ cất trong túi áo\ntiếng cười của con từ những năm còn bé.\nMong con đi đâu cũng thấy vui,\nmệt thì về, nhà lúc nào cũng có cơm nóng.”\nThương con, chúc mừng sinh nhật 12 tuổi.",
  [49, 1828, 407, 231],
  22,
  { spacing: 1 },
);
framed("shot-book", [42, 2180, 416, 278], "zoom");
say("SWEET BABY", [290, 2477, 170, 30], 22);
framed("shot-cake", [33, 2530, 245, 149], "slideRight");
photo(asset("arch-small", "svg"), [292, 2585, 176, 192], "slideLeft", 0.1, { alt: "Viền vòm hồng", objectFit: "fill" });
child("shot-smile", [297, 2590, 166, 182], "slideLeft", 0.1, { borderRadius: arch(166) });
say("happy  BIRTHDAY", [275, 2806, 170, 30], 22);
dot(80, 2807, 60);
framed("shot-roses", [62, 2838, 384, 512], "zoom");

// ===========================================================================
// 4. Đếm ngược, lịch đầu đen
// ===========================================================================
card([58, 3454, 389, 527]);
say("// Thời gian buổi tiệc //", [58, 3478, 389, 32], 24);
widget("countdown", [121, 3526, 260, 56], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "small" });
text("", [126, 3617, 250, 234], { font: "Arial", size: 10, bg: WHITE, outline: { width: 1, color: BLACK } }, "fadeIn", 0);
text("", [126, 3631, 250, 36], { font: "Arial", size: 10, bg: BLACK }, "fadeIn", 0);
say("6.2027", [152, 3631, 200, 36], 29, { font: "Arial", color: WHITE, align: "left" });
say("2027", [131, 3693, 240, 120], 98, { font: "Arial", color: "#d8d8d8" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [135 + i * 32.6, 3676, 32.6, 24], 14, { font: "Arial" }));
widget("calendar", [127, 3695, 244, 150], { ...WIDGET_STYLE, accentColor: "#e03a4b", calendarHeader: false, dayMarker: "brush" });
say("Thứ Bảy ngày 05 tháng 06 năm 2027", [58, 3875, 389, 30], 22);
say("Ngày 01 tháng 05 âm lịch, 17:30", [58, 3911, 389, 30], 22);

// ===========================================================================
// 5. Địa điểm, xác nhận tham dự
// ===========================================================================
brush(197, 4024);
card([55, 4097, 392, 413]);
say("// Địa điểm buổi tiệc //", [55, 4122, 392, 32], 24);
widget("map", [92, 4179, 320, 250], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  map: { address: VENUE, placeName: "Nhà hàng Vườn Trăng", buttonText: "Xem bản đồ" },
});
say(VENUE, [55, 4447, 392, 28], 20);
brush(207, 4537);
card([57, RSVP_TOP, 390, rsvpHeight + 164]);
say("// Xác nhận tham dự //", [57, RSVP_TOP + 32, 390, 32], 24);
widget("rsvp", [82, RSVP_TOP + 76, 340, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });
const call = { ...WIDGET_STYLE, color: WHITE, accentColor: ROSE, borderRadius: 9 };
widget("call", [91, RSVP_TOP + rsvpHeight + 96, 142, 40], { ...call, button: { label: "Gọi ba", phone: "0900000001", eventTitle: "" } });
widget("call", [271, RSVP_TOP + rsvpHeight + 96, 142, 40], { ...call, button: { label: "Gọi mẹ", phone: "0900000002", eventTitle: "" } });
say("A SPECIAL DAY, A SPECIAL BLESSING", [20, HEIGHT - 84, 460, 32], 24);

export const pinkMoonTemplate: Template = {
  id: "pink-moon",
  name: "Trăng hồng",
  thumbnail: asset("front"),
  category: "birthday",
  accent: ROSE,
  code: "B001",
  tier: "FREE",
  description:
    "Thiệp sinh nhật cho bé trên nền sơn dầu hồng phấn: ảnh vòm dưới vầng trăng, album khung trắng so le, lời nhắn của ba mẹ, đếm ngược, lịch, bản đồ, xác nhận tham dự và nút gọi ba mẹ.",
  publishedAt: "2026-12-29",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: BLUSH,
    // Vân sơn trải hết chiều dài thiệp, không lặp chỗ nối
    backgroundImage: asset("paper-long"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
