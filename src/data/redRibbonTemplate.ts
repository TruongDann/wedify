/**
 * Mẫu "Nơ đỏ" — ảnh studio nền xám phủ kín bìa, vòm trắng thắt nơ đỏ, tựa chữ đỏ rượu, ảnh vòm có chữ chạy quanh
 * và lịch tháng in trên tấm tròn mờ, ảnh ngang chồng trên nền ảnh nhạt.
 *
 * Ảnh trong public/assets/images/templates/red-ribbon: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder, onCircle } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/red-ribbon/${name}.${ext}`;

// Bảng màu chung
const WINE = "#790b0b";
const BLACK = "#161414";

// Font chung
const DISPLAY = "KD Moon Light";
const NARROW = "PCMP Populer";
const THIN = "PCMP-VIP-Vapour";
const SERIF = "Playfair Display";
const NAME = "FTV VIP Katty Diona";
const INVITE = "UVN Hoa Tay-1";
const HAND = "FTV Carlytte";
const SIGN = "FTV VIP The Hamstter";
const SWIRL = "FTV VIP the artisan";
const NOTE = "FTV VIP Soul Note Display";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-12-18T12:00";
const VENUE = "Số 27 Đường Hoàng Hoa Thám, Ba Đình, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("rib", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const red = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { color: WINE, ...style }, delay);
const rule = (box: Box, fill = BLACK) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const art = (name: string, box: Box, alt: string, delay = 0) => photo(asset(name), box, "zoom", delay, { alt, objectFit: "contain" });
/** Tựa chữ hoa có một chữ cái viết tay lồng vào */
const monogram = (word: string, box: Box, size: number, letter: string, at: Box, delay = 0) => {
  red(word, box, size, { font: DISPLAY, spacing: 3 }, delay);
  red(letter, at, size * 1.45, { font: SWIRL }, delay + 0.2);
};
const LIFT = { enabled: true, x: 0, y: 2, blur: 12, color: "rgba(0,0,0,0.4)" };

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: WINE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: ảnh lớn, vòm trắng thắt nơ
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 750], "fadeIn", 0);
say("Save the date", [19, 0, 200, 46], 34, { font: SIGN, color: WHITE, align: "left" }, 0.1);
say("18.12.2027", [27, 38, 206, 28], 26, { font: HAND, color: WHITE, align: "left", bind: "{ngày}.{tháng}.{năm}" }, 0.1);
text("", [63, 653, 392, 392], { font: SANS, size: 10, bg: WHITE, radius: 196 }, "fadeIn", 0);
art("ribbon", [212, 604, 94, 104], "Nơ đỏ", 0.2);
monogram("WEDDING", [120, 718, 280, 66], 38, "D", [224, 712, 80, 80], 0.2);
red("Đức Thịnh   -   Khánh Vy", [20, 788, 460, 66], 43, { font: NAME, bold: true, bind: "{chú rể}   -   {cô dâu}" }, 0.1);

// ===========================================================================
// 2. Lời mời và hai bên gia đình
// ===========================================================================
say("THƯ MỜI TIỆC CƯỚI", [60, 878, 390, 35], 26);
rule([99, 913, 312, 1]);
say("THỨ BẢY - 12:00", [100, 926, 310, 29], 20, { bind: "{THỨ} - {giờ}" });
say("18.12.2027", [100, 958, 310, 42], 28, { bind: "{ngày}.{tháng}.{năm}" });
rule([138, 1004, 234, 1]);
const family = (left: number, title: string, parents: string, bind: string, city: string) => {
  say(title, [left, 1042, 236, 26], 18, { bold: true });
  say(parents, [left, 1085, 236, 48], 15, { bold: true, bind });
  say(city, [left, 1142, 236, 24], 16);
};
family(18, "NHÀ TRAI", "ÔNG ĐẶNG VĂN LỘC\nBÀ TRẦN THỊ NGA", "ÔNG {BỐ CHÚ RỂ}\nBÀ {MẸ CHÚ RỂ}", "Ba Đình, Hà Nội");
family(253, "NHÀ GÁI", "ÔNG NGÔ QUANG VINH\nBÀ ĐINH THỊ THOA", "ÔNG {BỐ CÔ DÂU}\nBÀ {MẸ CÔ DÂU}", "Từ Sơn, Bắc Ninh");
photo(asset("shot-groom"), [25, 1197, 208, 312], "slideRight", 0);
photo(asset("shot-bride"), [268, 1197, 207, 310], "slideLeft", 0);
red("GROOM", [15, 1520, 170, 56], 44, { font: NARROW, align: "left" });
red("BRIDE", [315, 1520, 164, 56], 44, { font: NARROW, align: "right" });
say("Đức Thịnh", [18, 1567, 210, 52], 38, { font: INVITE, align: "right", bind: "{chú rể}" }, 0.1);
art("ribbon", [242, 1578, 32, 38], "Nơ đỏ", 0.2);
say("Khánh Vy", [290, 1567, 200, 52], 38, { font: INVITE, align: "left", bind: "{cô dâu}" }, 0.1);

// ===========================================================================
// 3. L.O.V.E, lễ thành hôn, ngày giờ
// ===========================================================================
red("L.O.V.E", [173, 1660, 170, 36], 25, { spacing: 2 });
photo(asset("shot-tiara-table"), [101, 1700, 316, 474], "fadeIn", 0);
red("We got married", [100, 2180, 300, 60], 40, { font: SWIRL });
red("LỄ THÀNH HÔN", [60, 2244, 380, 42], 30);
red("THỨ BẢY", [71, 2312, 358, 40], 30, { font: NOTE, bold: true, bind: "{THỨ}" });
[2355, 2414].forEach((y) => [25, 329].forEach((x) => rule([x, y, 146, 1], WINE)));
red("THÁNG 12", [16, 2362, 164, 46], 29, { bind: "THÁNG {tháng}" });
red("18", [180, 2348, 140, 74], 62, { font: "Arial", bold: true, bind: "{ngày}" });
red("NĂM 2027", [320, 2362, 164, 46], 29, { bind: "NĂM {năm}" });
red("12:00", [71, 2424, 358, 40], 30, { font: NOTE, bold: true, bind: "{giờ}" });
say("Tức ngày 21 tháng 11 năm Đinh Mùi", [40, 2471, 420, 23], 16, { font: SANS, bind: "{âm lịch}" });

// ===========================================================================
// 4. Ảnh vòm có chữ chạy quanh, lịch tháng trên tấm tròn mờ
// ===========================================================================
const welcome = onCircle(254.5, 2750.5, 214, 27, 104);
say("WELCOME TO OUR WEDDING", welcome.box, 27, { font: THIN, bold: true, spacing: 3.5, curve: welcome.curve }, 0.2);
photo(asset("shot-foreheads"), [56, 2552, 397, 594], "fadeIn", 0, { borderRadius: arch(397) });
text("", [101, 2826, 320, 320], { font: SANS, size: 10, bg: "rgba(255,255,255,0.42)", radius: 160 }, "fadeIn", 0.1);
widget("calendar", [117, 2853, 288, 276], { ...WIDGET_STYLE, color: WINE, accentColor: "#d8201f", calendarHeader: false, dayMarker: "brush" });
say("Nơ thắt rồi xin đừng ai gỡ,\nduyên đến rồi xin cứ ở đây.", [10, 3161, 480, 56], 26, { font: HAND });

// ===========================================================================
// 5. Địa điểm, đếm ngược
// ===========================================================================
photo(asset("shot-heads"), [12, 3247, 251, 377], "slideRight", 0);
monogram("ADDRESS", [256, 3244, 240, 58], 38, "D", [302, 3236, 80, 80], 0.1);
say("TƯ GIA NHÀ TRAI", [264, 3318, 232, 30], 19, { bold: true, bind: "{ĐỊA ĐIỂM LỄ 1}" });
say(VENUE, [268, 3352, 224, 40], 14, { font: SANS, lineHeight: 1.4, bind: "{địa chỉ lễ 1}" });
widget("map", [272, 3400, 216, 172], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: "Tư gia nhà trai", buttonText: "Chỉ đường" },
});
widget("countdown", [154, 3582, 325, 75], { ...WIDGET_STYLE, color: WHITE, borderRadius: 5, countdownStyle: "small" });

// ===========================================================================
// 6. Hai ảnh ngang trên nền ảnh nhạt, xác nhận tham dự
// ===========================================================================
photo(asset("shot-tiara"), [0, 3694, 500, 750], "fadeIn", 0, { opacity: 0.2 });
photo(asset("shot-look-back"), [87, 3753, 413, 275], "slideLeft", 0, { shadow: LIFT });
photo(asset("shot-selfie"), [0, 4061, 425, 283], "slideRight", 0, { shadow: LIFT });
let y = 4394;
widget("rsvp", [82, y, 340, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: WINE, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 60;

// ===========================================================================
// 7. Gửi quà
// ===========================================================================
art("mint-letter", [173, y, 150, 150], "Phong bì và hoa");
say("Gửi quà tới\ncô dâu chú rể", [130, y + 158, 240, 48], 20, { font: NOTE, bold: true });
y += 228;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 10,
  shadow: true,
  bindProfile: "gift:groom",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Duc Thinh Khanh Vy" },
});
y += 380;

// ===========================================================================
// 8. Ảnh kết
// ===========================================================================
photo(asset("shot-tiara"), [0, y, 500, 750], "fadeIn", 0);
monogram("THANKS", [110, y + 610, 280, 66], 42, "A", [204, y + 604, 80, 80], 0.2);
y += 750;

const HEIGHT = y;

export const redRibbonTemplate: Template = {
  id: "red-ribbon",
  name: "Nơ đỏ",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W018",
  tier: "FREE",
  description:
    "Thiệp trắng điểm đỏ rượu: ảnh studio nền xám phủ kín bìa, vòm trắng thắt nơ đỏ, ảnh vòm có chữ chạy quanh và lịch tháng trên tấm tròn mờ, đếm ngược và bản đồ.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
