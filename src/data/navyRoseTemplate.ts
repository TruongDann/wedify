/**
 * Mẫu "Hồng xanh navy" — bìa vòm xanh navy và hoa hồng màu nước, tranh vui cả nhà chụp ảnh cưới, hai nhà trên
 * nền navy có dấu sáp, phong bì mở kèm tờ lịch, bảng màu trang phục, lịch trình bốn mốc và đôi chibi ở cuối.
 *
 * Mẫu chỉ dùng tranh vẽ, không có ảnh chụp. Tranh trong public/assets/images/templates/navy-rose;
 * tên, ngày, địa chỉ là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, onCircle } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/navy-rose/${name}.${ext}`;

// Bảng màu chung
const NAVY = "#143c5a";
const CREAM = "#f7f4f4";
const PINK = "#eec2c2";
const BLACK = "#000000";

// Font chung
const SERIF = "Playfair Display";
const ROMAN = "Times New Roman";
const PEN = "UVN Hoa Tay-1";
const SLIM = "FTV VIP Soul Note Display";
const SOFT = "Mallong";

const WEDDING_DATE = "2027-11-06T10:00";
const VENUE = "Số 27 Đường Trần Phú, Hải Phòng";
const { elements, text, photo, shape, widget } = createBuilder("nvr", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: NAVY, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const light = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { color: CREAM, ...style });
const draw = (file: string, box: Box, alt: string, animation: Parameters<typeof photo>[2] = "fadeIn", extra: Partial<ImageElement> = {}, delay = 0) =>
  photo(asset(file), box, animation, delay, { alt, objectFit: "contain", ...extra });
const vector = (file: string, box: Box, alt: string, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "fadeIn") =>
  photo(asset(file, "svg"), box, animation, 0, { alt, objectFit: "fill", ...extra });
const panel = (box: Box, color = NAVY, radius = 1) => text("", box, { font: SERIF, size: 10, bg: color, radius }, "fadeIn", 0);
const rule = (box: Box, color = NAVY) => shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);

const WIDGET_STYLE = {
  color: "#333333",
  accentColor: NAVY,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: hai vòm navy, hoa hồng góc trên phải và góc dưới trái
// ===========================================================================
vector("wash", [0, 0, 500, 320], "Nền hồng loang");
vector("panel-left", [0, 50, 270, 655], "Mảng vòm xanh đậm");
vector("panel-arch", [250, 185, 250, 520], "Mảng vòm xanh navy");
const save = onCircle(141, 228, 122, 21, 128);
text("SAVE THE DATE", save.box, { font: "Montserrat", size: 21, color: CREAM, spacing: 2, shadow: false, curve: save.curve }, "fadeIn", 0);
say("K", [71, 126, 107, 53], 41, { font: PEN, color: CREAM, bind: "{chữ cái chú rể}" });
say("D", [108, 137, 78, 46], 42, { font: SLIM, color: PINK, bind: "{chữ cái cô dâu}" });
draw("rose-corner", [190, -8, 318, 318], "Hoa hồng màu nước", "slideDown");
draw("rose-corner", [-10, 497, 214, 214, 180], "Hoa hồng màu nước", "slideUp");
light("Gia Khang", [0, 254, 258, 75], 54, { font: PEN, bind: "{tên gọi chú rể}" });
vector("icon-ring", [120, 339, 34, 40], "Nhẫn cưới", {}, "zoom");
light("Thùy Dương", [0, 380, 258, 75], 54, { font: PEN, bind: "{tên gọi cô dâu}" });
vector("icon-calendar", [359, 300, 32, 34], "Lịch", {}, "zoom");
light("THỨ BẢY", [285, 347, 175, 26], 17, { font: ROMAN, bind: "{THỨ}" });
light("06.11.2027", [285, 373, 175, 32], 21, { font: ROMAN, bold: true, bind: "{ngày cưới}" });
vector("icon-pin", [358, 414, 34, 38], "Ghim bản đồ", {}, "zoom");
light("TRUNG TÂM TIỆC CƯỚI\nBẾN XANH", [288, 461, 182, 48], 12, { font: "Arial" });
light("TRÂN TRỌNG KÍNH MỜI!", [288, 659, 182, 24], 12, { font: "Arial" });

// ===========================================================================
// 2. Tranh vui cả nhà
// ===========================================================================
say("Chào mừng đến đám cưới tụi mình", [20, 752, 460, 34], 23, { font: "UTM Aquarelle", color: "#222222" });
// Tên bắt đầu bằng wide- để link chia sẻ dùng tranh này: mẫu không có ảnh chụp nào (lib/cardImages.ts)
draw("wide-family", [0, 794, 500, 282], "Cả nhà chụp ảnh cưới", "slideUp");

// ===========================================================================
// 3. Hai nhà trên nền navy
// ===========================================================================
vector("panel-house", [10, 1131, 237, 349], "Khung nhà trai", {}, "slideRight");
vector("panel-house", [255, 1131, 235, 349], "Khung nhà gái", { flipX: true }, "slideLeft");
light("Nhà Trai", [10, 1160, 237, 31], 23);
light("Nhà Gái", [255, 1160, 235, 31], 23);
light("Ông: Đỗ Văn Thành\nBà: Lưu Thị Nhàn", [10, 1211, 237, 47], 17, { bind: "Ông: {bố chú rể}\nBà: {mẹ chú rể}" });
light("Ông: Vũ Quang Huy\nBà: Phan Thị Lụa", [255, 1211, 235, 47], 17, { bind: "Ông: {bố cô dâu}\nBà: {mẹ cô dâu}" });
light("Đ/c: Phố Cát Dài, Hải Phòng", [10, 1268, 237, 18], 13, { italic: true });
light("Đ/c: Phố Hàng Kênh, Hải Phòng", [255, 1268, 235, 18], 13, { italic: true });
light("Trưởng nam", [10, 1345, 237, 24], 21, { font: SLIM });
light("Út nữ", [255, 1345, 235, 24], 21, { font: SLIM });
light("Đỗ Gia Khang", [10, 1382, 237, 27], 22, { font: SLIM, bold: true, bind: "{chú rể}" });
light("Vũ Thùy Dương", [255, 1382, 235, 27], 22, { font: SLIM, bold: true, bind: "{cô dâu}" });
draw("seal", [222, 1271, 58, 58], "Dấu sáp xanh", "zoom", {}, 0.4);

// ===========================================================================
// 4. Lời mời, ngày giờ
// ===========================================================================
draw("rose-corner", [354, 1474, 152, 152], "Hoa hồng màu nước", "slideLeft");
say("TRÂN TRỌNG KÍNH MỜI", [70, 1512, 360, 24], 18, { bold: true });
say("QUÝ KHÁCH", [70, 1568, 360, 24], 18, { bold: true });
vector("divider", [165, 1597, 170, 16], "Đường kẻ hoa");
say("DỰ BỮA TIỆC THÂN MẬT\nCHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI", [11, 1651, 480, 48], 18, { bold: true });
say("Được tổ chức vào", [10, 1717, 480, 30], 26, { font: ROMAN, color: BLACK });
draw("rose-corner", [-12, 1806, 156, 156, 180], "Hoa hồng màu nước", "slideRight");
[23, 298].forEach((left) => [1809, 1870].forEach((top) => rule([left, top, 166, 1])));
say("THÁNG 11", [166, 1765, 166, 46], 23, { font: ROMAN, bind: "THÁNG {tháng}" });
say("10:00", [23, 1810, 166, 60], 30, { font: ROMAN, bind: "{giờ}" });
say("06", [194, 1801, 112, 79], 69, { font: ROMAN, bold: true, bind: "{ngày}" }, 0.1);
say("NĂM 2027", [298, 1810, 166, 60], 30, { font: ROMAN, bind: "NĂM {năm}" });
say("THỨ BẢY", [166, 1871, 166, 46], 23, { font: ROMAN, bind: "{THỨ}" });
say("Tức ngày 9 tháng 10 năm Đinh Mùi", [90, 1917, 320, 20], 14, { font: "Open Sans", color: BLACK, italic: true, bind: "{âm lịch}" });

// ===========================================================================
// 5. Phong bì mở và tờ lịch
// ===========================================================================
draw("lilies", [276, 1938, 160, 214, 6], "Hoa huệ hồng", "slideUp");
draw("envelope", [72, 1968, 250, 302], "Phong bì xanh navy", "slideUp");
say("K", [128, 2004, 107, 44], 34, { font: PEN, color: BLACK, bind: "{chữ cái chú rể}" });
say("D", [161, 2014, 78, 41], 37, { font: SLIM, color: BLACK, bind: "{chữ cái cô dâu}" });
draw("friends", [150, 2026, 112, 97], "Thỏ và gấu ôm trái tim", "zoom", {}, 0.2);
shape("rectangle", [196, 2120, 260, 180], { fill: "#f5f5f3", stroke: "transparent", strokeWidth: 0, shadow: { enabled: true, x: 0, y: 2, blur: 10, color: "rgba(0,0,0,0.35)" } }, "slideLeft", 0);
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [209 + i * 33.6, 2128, 33.6, 20], 11, { font: "Arial", bold: true }));
widget("calendar", [199, 2138, 255, 158], { ...WIDGET_STYLE, color: NAVY, accentColor: "#d9363e", calendarHeader: false, dayMarker: "heart" });
draw("seal", [146, 2112, 58, 58], "Dấu sáp xanh", "zoom", {}, 0.4);

// ===========================================================================
// 6. Địa điểm, bảng màu trang phục
// ===========================================================================
say("Địa điểm tổ chức:", [11, 2334, 480, 30], 26, { font: ROMAN, color: BLACK });
say("TRUNG TÂM TIỆC CƯỚI BẾN XANH", [9, 2380, 480, 24], 18, { bold: true });
panel([86, 2424, 330, 176]);
widget("map", [90, 2428, 322, 168], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  map: { address: VENUE, placeName: "Trung tâm tiệc cưới Bến Xanh", buttonText: "Xem bản đồ" },
});
draw("rose-corner", [348, 2620, 158, 158], "Hoa hồng màu nước", "slideLeft");
say("Trang phục", [14, 2696, 162, 45], 26, { font: SOFT, bold: true });
["#ecc0c3", "#f5f5f3", "#d9c4c4", NAVY].forEach((fill, i) =>
  shape("circle", [184 + i * 53.6, 2684, 66, 66], { fill, stroke: "#3a3a3a", strokeWidth: 1 }, "zoom", i * 0.1),
);

// ===========================================================================
// 7. Lịch trình
// ===========================================================================
say("Lịch trình", [130, 2792, 240, 51], 30, { font: SOFT, bold: true });
(
  [
    ["Đón tiếp khách", "10 : 00", "sketch-arch", [339, 2844, 72, 64]],
    ["Chụp hình lưu niệm", "10 : 30", "sketch-camera", [346, 2938, 64, 44]],
    ["Lễ thành hôn", "11 : 00", "sketch-bouquet", [348, 3005, 60, 62]],
    ["Khai tiệc", "11 : 30", "sketch-toast", [354, 3081, 50, 64]],
  ] as const
).forEach(([label, hour, icon, box], i) => {
  const top = 2877 + i * 79;
  say(label, [10, top, 182, 31], 18, { font: SOFT, bold: true });
  panel([194, top + 2, 93, 26], NAVY, 13);
  light(hour, [194, top, 93, 31], 18, { font: SOFT, bold: true });
  vector(icon, [...box], label, {}, "zoom");
});

// ===========================================================================
// 8. Lời ngỏ, xác nhận tham dự
// ===========================================================================
say(
  "Đường xa chưa kịp mang thiệp giấy đến tận tay,\ngia đình xin gửi tấm thiệp này thay lời mời.\nCó Quý vị ở bên, ngày vui của hai con\nthêm phần trọn vẹn.",
  [30, 3212, 440, 92],
  19,
  { font: SLIM, bold: true },
);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, enableGuestCount: true, buttonColor: NAVY, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
shape("rectangle", [100, 3348, 300, rsvpHeight + 24], { fill: CREAM, stroke: "transparent", strokeWidth: 0, shadow: { enabled: true, x: 0, y: 1, blur: 6, color: "rgba(0,0,0,0.25)" } }, "slideUp", 0);
widget("rsvp", [104, 3360, 292, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });

// ===========================================================================
// 9. Đôi chibi và lời cảm ơn
// ===========================================================================
const y = 3348 + rsvpHeight + 24 + 76;
draw("rose-corner", [298, y + 262, 210, 210, 90], "Hoa hồng màu nước", "slideUp");
draw("chibi", [16, y, 290, 400], "Cô dâu chú rể", "slideRight");
say("TRÂN TRỌNG", [272, y + 128, 222, 38], 29, { font: ROMAN, bold: true });
say("và", [330, y + 170, 100, 50], 40, { font: PEN, color: BLACK });
say("BIẾT ƠN!", [272, y + 224, 222, 38], 29, { font: ROMAN, bold: true });

export const navyRoseTemplate: Template = {
  id: "navy-rose",
  name: "Hồng xanh navy",
  thumbnail: asset("front"),
  category: "wedding",
  accent: NAVY,
  code: "W030",
  tier: "FREE",
  description:
    "Thiệp không cần ảnh chụp: bìa vòm xanh navy với hoa hồng màu nước, tranh vui cả nhà, thông tin hai nhà có dấu sáp, phong bì mở kèm tờ lịch, bản đồ, bảng màu trang phục, lịch trình bốn mốc và xác nhận tham dự.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: y + 462,
    backgroundColor: "#f7efef",
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
