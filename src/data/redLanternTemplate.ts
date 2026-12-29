/**
 * Mẫu "Đèn lồng đỏ" — thiệp thôi nôi nền đỏ mận: đầu lân ôm cuốn thư tên bé, khung hoa bốn cánh viền vàng,
 * thoi đỏ chúc phúc, đèn lồng và pháo hoa.
 *
 * Ảnh trong public/assets/images/templates/red-lantern: em bé là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/red-lantern/${name}.${ext}`;

// Bảng màu chung
const MAROON = "#730101";
const PANEL = "#8b0404";
const RED = "#a30505";
const GOLD = "#f8c884";
const BLACK = "#000000";

// Font chung
const THIN = "FTV VIP Signora";
const WIDE = "Mallong";

const PARTY_DATE = "2027-08-07T11:00";
const VENUE = "Số 42 Phố Huế, Hai Bà Trưng, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("rel", PARTY_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: GOLD, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const baby = (file: string, box: Box, animation: Parameters<typeof photo>[2] = "fadeIn", delay = 0, extra = {}) =>
  photo(asset(file), box, animation, delay, { alt: "Ảnh sinh nhật", ...extra });
const draw = (file: string, box: Box, alt: string, extra = {}) => photo(asset(file, "svg"), box, "fadeIn", 0, { alt, objectFit: "fill", ...extra });
const firework = (left: number, top: number, size = 106) => photo(asset("firework", "svg"), [left, top, size, size], "zoom", 0.3, { alt: "Pháo hoa", objectFit: "contain" });
/** Thoi đỏ (hình vuông xoay 45°) có chữ chúc ở giữa; tâm thoi ở (x, y) */
const diamond = (x: number, y: number) => shape("rectangle", [x - 45, y - 45, 90, 90, 45], { fill: RED, stroke: "transparent", strokeWidth: 0 }, "zoom", 0);
const blessing = (content: string, x: number, y: number) => {
  diamond(x, y);
  say(content, [x - 80, y - 20, 160, 40], 30, { color: BLACK, bold: true });
};

const WIDGET_STYLE = {
  color: GOLD,
  accentColor: GOLD,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: đầu lân, khung hoa bốn cánh
// ===========================================================================
draw("petal", [0, 117, 500, 470], "Cánh hoa đỏ");
firework(-4, 118);
firework(360, 449);
diamond(97, 147);
diamond(397, 139);
baby("shot-hero", [66, 183, 367, 367], "fadeIn", 0, { borderRadius: round(183.5) });
draw("frame-petal", [52.5, 169, 395, 395], "Khung hoa bốn cánh");
photo(asset("lion"), [148, 14, 204, 140], "slideDown", 0.1, { alt: "Đầu lân và cuốn thư", objectFit: "contain" });
say("Bé Na", [165, 99, 170, 38], 30, {}, 0.2);
say("07/08/2027", [155, 145, 190, 24], 17, { font: "Quicksand" });
say("1", [51, 102, 100, 88], 54, { color: BLACK, font: WIDE, bold: true });
say("1", [47, 101, 100, 88], 54, { font: WIDE, bold: true });
say("Tuổi", [342, 118, 108, 44], 35, { color: BLACK, bold: true });
say("Tuổi", [345, 118, 108, 44], 35, { bold: true });
["Con", "Về", "Cả", "Nhà", "Vui"].forEach((word, i) => say(word, [0, 202 + i * 39.2, 53, 32], 24));
["Con", "Cười", "Xuân", "Đến", "Theo"].forEach((word, i) => say(word, [447, 202 + i * 39.2, 53, 32], 24));
blessing("Bình an", 103, 600);
blessing("May mắn", 397, 598);
photo(asset("lantern"), [186, 545, 118, 184, 6], "slideDown", 0.2, { alt: "Đèn lồng đỏ", objectFit: "contain" });

// ===========================================================================
// 2. Lời mời của gia đình
// ===========================================================================
draw("key", [102, 764, 35, 48], "Họa tiết hồi văn");
say("Thiệp mời thôi nôi", [140, 776, 220, 37], 28);
draw("key", [374, 764, 35, 48], "Họa tiết hồi văn", { flipX: true });
firework(420, 1014, 150);
say(
  "Bé Na vừa tròn một năm ở với cả nhà.\nTừ hôm con về, nhà lúc nào cũng rộn.\nGia đình xin trân trọng kính mời\ncô chú, anh chị đến dự tiệc thôi nôi,\nxem con bốc đồ chơi nghề nghiệp\nvà chúc con vài lời thật vui.\nBữa tiệc nhỏ thôi, toàn món nhà nấu,\ncó mọi người ngồi cùng\nlà con vui nhất.",
  [60, 855, 380, 317],
  22,
  { spacing: 1 },
);

// ===========================================================================
// 3. Khung đứng: em bé và hoa giấy
// ===========================================================================
photo(asset("kid-girl"), [33, 1249, 120, 88], "slideUp", 0, { alt: "Bé gái", objectFit: "contain" });
photo(asset("kid-boy"), [334, 1249, 112, 88], "slideUp", 0, { alt: "Bé trai", objectFit: "contain" });
draw("panel-round", [42, 1336, 410, 479], "Nền đỏ");
say("Con về, nhà thêm tiếng cười", [50, 1354, 394, 38], 28, { spacing: 0.8 });
firework(6, 1730, 104);
baby("shot-crawl", [80, 1430, 334, 499], "fadeIn", 0, { borderRadius: round(96) });
draw("frame-tall", [71, 1417, 352, 527], "Khung bo cánh");
blessing("Khỏe mạnh", 119, 1964);
blessing("Hạnh phúc", 397, 1964);
say("Mừng con tròn một tuổi", [100, 2021, 320, 36], 26);
draw("flower", [250, 2074, 26, 26], "Hoa vàng");
firework(401, 2048);
firework(0, 2334);
say(
  "Ngày đầu tiên bế con trên tay,\nba run, còn mẹ thì khóc.\nRồi con biết lật, biết ngồi,\nbiết bò đi tìm dép của ông.\nĐêm con thức, cả nhà cùng thức,\ncon cười một cái là hết mệt.\nMong con ăn ngoan, ngủ đủ,\nngã thì đứng dậy đi tiếp.\nĐường còn dài, con cứ đi chậm,\nba mẹ ở ngay phía sau.\nChúc mừng con tròn một tuổi.",
  [53, 2111, 407, 395],
  22,
  { spacing: 1 },
);

// ===========================================================================
// 4. Hai ảnh so le
// ===========================================================================
baby("shot-panel", [16, 2573, 278, 416], "slideRight", 0, { borderRadius: { topLeft: 0, topRight: 100, bottomLeft: 0, bottomRight: 0 } });
draw("heart", [370, 2634, 50, 50, 14], "Trái tim đỏ");
draw("petal", [294, 2797, 206, 206], "Cánh hoa đỏ");
say("HAPPY\nBIRTHDAY", [304, 2849, 184, 102], 29, { font: "FTV VIP Belinda Avenue", bold: true });
say(
  "Na biết vỗ tay rồi nhé\nBiết gọi ba mỗi buổi sáng\nBiết chỉ trăng ngoài cửa sổ\nBiết giấu dép của ông bà\nTay nhỏ nắm lấy tay mẹ\nChân tập những bước đầu tiên\nĐi được vài bước lại ngã\nNgã xong lại cười\nCả nhà vỗ tay",
  [6, 3031, 212, 337],
  21,
);
baby("shot-hoop", [225, 3010, 260, 362], "slideLeft", 0, { borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 70, bottomRight: 0 } });

// ===========================================================================
// 5. Bé ló đầu, lời mời của con
// ===========================================================================
firework(200, 3437);
draw("panel-fade", [36, 3808, 435, 634], "Nền đỏ");
blessing("Như ý", 105, 3553);
blessing("Cát tường", 405, 3553);
baby("shot-peek", [44, 3579, 420, 420], "fadeIn", 0, { borderRadius: round(210) });
draw("frame-peek", [32, 3567, 444, 444], "Khung hoa bốn cánh");
say("INVITATION", [54, 4034, 392, 60], 34, { font: WIDE, bold: true, spacing: 5 });
say(
  "Con chào cả nhà,\ncon là bé Na đây ạ!\nCon sắp tròn một tuổi rồi.\nCon cùng ba mẹ kính mời\ncô chú, anh chị\nđến dự tiệc thôi nôi của con,\nmọi người nhớ đến đông vui nhé!",
  [14, 4112, 472, 280],
  26,
  { spacing: 0.8 },
);
photo(asset("garland"), [72, 4414, 356, 142], "slideDown", 0, { alt: "Dây đèn lồng", objectFit: "contain" });

// ===========================================================================
// 6. Lịch, ảnh nằm, đếm ngược
// ===========================================================================
text("", [77, 4585, 345, 322], { font: "Arial", size: 10, bg: PANEL, outline: { width: 3, color: GOLD } }, "fadeIn", 0);
widget("calendar", [77, 4590, 345, 312], { ...WIDGET_STYLE, accentColor: "#c81d25", calendarHeader: false, dayMarker: "brush" });
say("Thứ Bảy ngày 07 tháng 08 năm 2027", [50, 4946, 400, 34], 24);
say("Ngày 06 tháng 07 âm lịch, 11:00", [50, 4983, 400, 34], 24);
baby("shot-tummy", [0, 5100, 500, 333], "fadeIn", 0);
widget("countdown", [66, 5462, 368, 78], { ...WIDGET_STYLE, accentColor: MAROON, countdownStyle: "small" });

// ===========================================================================
// 7. Bản đồ, xác nhận tham dự
// ===========================================================================
text("", [56, 5594, 388, 388], { font: "Arial", size: 10, bg: PANEL, outline: { width: 3, color: GOLD } }, "fadeIn", 0);
widget("map", [75, 5613, 350, 350], {
  ...WIDGET_STYLE,
  color: BLACK,
  accentColor: RED,
  backgroundColor: WHITE,
  borderRadius: 0,
  map: { address: VENUE, placeName: "Nhà hàng Đèn Lồng", buttonText: "Xem bản đồ" },
});
say(VENUE, [40, 5999, 420, 34], 24);
widget("call", [172, 6044, 156, 40], { ...WIDGET_STYLE, accentColor: RED, borderRadius: 6, button: { label: "Gọi ba mẹ bé", phone: "0900000001", eventTitle: "" } });
const RSVP = {
  ...DEFAULT_RSVP_SETTINGS,
  messageLabel: "Lời chúc gửi bé",
  buttonColor: GOLD,
  buttonTextColor: MAROON,
};
const rsvpHeight = layoutRsvp(RSVP).height;
text("", [68, 6103, 364, rsvpHeight + 50], { font: "Arial", size: 10, bg: "#8f0c0c", radius: 5, outline: { width: 1, color: GOLD } }, "fadeIn", 0);
widget("rsvp", [82, 6128, 336, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });
let y = 6103 + rsvpHeight + 50 + 113;

// ===========================================================================
// 8. Ảnh trước bức liễn, lời cảm ơn
// ===========================================================================
draw("panel-fade", [34, y + 190, 435, 778], "Nền đỏ");
text("", [69, y + 2, 364, 544], { font: "Arial", size: 10, bg: "#a90f10" }, "fadeIn", 0);
[y, y + 544].forEach((at) => text("", [69, at, 366, 4], { font: "Arial", size: 10, bg: GOLD }, "fadeIn", 0));
baby("shot-banner", [81, y + 15, 337, 514], "zoom");
say(
  "Tuổi đầu tiên con đã đi qua\nbằng những tiếng cười giòn tan.\nCảm ơn ông bà đã bế ẵm,\ncảm ơn cô chú đã yêu thương.\nMai con lớn thêm một chút,\nbiết chạy ra cửa đón khách.\nHôm nay con còn bé xíu,\nxin gửi cả nhà một nụ hôn.",
  [40, y + 611, 424, 296],
  24,
  { spacing: 1 },
);
y += 964;
baby("shot-close", [0, y, 500, 333], "fadeIn", 0);
say("Tròn một tuổi, vạn điều lành", [40, y + 351, 420, 48], 26, { font: WIDE });
say("Thank you", [92, y + 523, 315, 48], 26, { font: WIDE, italic: true });

const HEIGHT = y + 690;

export const redLanternTemplate: Template = {
  id: "red-lantern",
  name: "Đèn lồng đỏ",
  thumbnail: asset("front"),
  category: "baby",
  accent: RED,
  code: "B002",
  tier: "FREE",
  description:
    "Thiệp thôi nôi nền đỏ mận với chữ vàng: đầu lân ôm cuốn thư tên bé, khung hoa bốn cánh, thoi đỏ chúc phúc, dây đèn lồng, lịch, đếm ngược, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-29",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: MAROON,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
