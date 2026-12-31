/**
 * Mẫu "Vòm đỏ đô" — nền trắng với các mảng đỏ đô, ảnh bìa trong khung vòm có chữ chạy vòng theo mép,
 * hoa tulip nét mảnh, lịch tháng khổ lớn, album bốn ảnh và đếm ngược xếp dọc trên ảnh ôm.
 *
 * Ảnh trong public/assets/images/templates/burgundy-arch: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder, onCircle } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/burgundy-arch/${name}.${ext}`;

// Bảng màu chung
const WINE = "#631717";
const PALE = "#faf5f5";
const BLACK = "#161414";

// Font chung
const DISPLAY = "KD Moon Light";
const TITLE = "UTM Times";
const NAME = "UVN Buc Thu";
const INVITE = "UVN Hoa Tay-1";
const HAND = "VN Chillatos";
const SCRIPT = "UTM Aquarelle";
const CONDENSED = "FTV VIP Belinda Avenue";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-12-05T12:00";
const HOME = "Số 18 Đường Trần Phú, TP. Thái Bình";
const HALL = "Số 45 Đường Nguyễn Văn Linh, Đà Nẵng";
const { elements, text, photo, shape, widget } = createBuilder("bur", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const title = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  say(content, box, size, { font: TITLE, ...style }, delay);
const block = (box: Box, fill = WINE, shadow = false) =>
  shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0, ...(shadow && { shadow: SOFT }) }, "fadeIn", 0);
const line = (name: string, box: Box, delay = 0.2) => photo(asset(name, "svg"), box, "fadeIn", delay, { alt: "Họa tiết", objectFit: "contain" });
const link = (address: string, box: Box, profile: string) =>
  say("Chỉ đường", box, 15, { color: PALE, bg: WINE, radius: box[3] / 2, click: { type: "link", url: mapDirectionsUrl(address) }, profile });

const SOFT = { enabled: true, x: 0, y: 2, blur: 8, color: "rgba(30,10,10,0.35)" };
/** Vạch đỏ ngăn các phần */
const divider = (top: number) => block([0, top, 500, 3.5], WINE, true);

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: WINE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: mảng đỏ, ảnh trong khung vòm, giờ lễ ở cột phải
// ===========================================================================
block([0, 0, 500, 500]);
say("SAVE THE DATE", [10, 11, 480, 28], 22, { color: PALE });
const round = onCircle(192, 245, 171, 25, 74, -51);
say("I LOVE YOU", round.box, 25, { font: DISPLAY, color: PALE, spacing: 5, curve: round.curve }, 0.2);
line("tulip-line", [-4, 250, 58, 76, -22]);
photo(asset("shot-hero"), [39, 92, 306, 479], "fadeIn", 0, { borderRadius: arch(306) });
title("THƯ MỜI TIỆC CƯỚI", [346, 303, 152, 23], 15, { color: PALE }, 0.2);
block([345, 328, 146, 1.5], PALE);
title("THỨ BẢY - 16:30", [336, 336, 162, 21], 14, { color: PALE, bind: "{THỨ LỄ 2} - {giờ lễ 2}" }, 0.2);
title("04 . 12 . 2027", [338, 360, 162, 18], 14, { color: PALE, bind: "{ngày lễ 2}" }, 0.2);
block([356, 386, 131, 1.5], PALE);
title("LỄ THÀNH HÔN", [346, 397, 152, 23], 15, { color: PALE }, 0.3);
title("CHỦ NHẬT - 12:00", [342, 424, 156, 21], 14, { color: PALE, bind: "{THỨ LỄ 1} - {giờ lễ 1}" }, 0.3);
title("05 . 12 . 2027", [338, 448, 162, 18], 14, { color: PALE, bind: "{ngày lễ 1}" }, 0.3);

// ===========================================================================
// 2. Hai bên gia đình và lời mời
// ===========================================================================
say("WEDDING", [70, 604, 384, 66], 48, { font: DISPLAY, color: WINE, spacing: 9 }, 0.1);
photo(asset("tulip-wine", "svg"), [352, 588, 36, 60, 20], "fadeIn", 0.2, { alt: "Họa tiết", objectFit: "contain", flipX: true });
const family = (box: [number, number], align: "left" | "right", name: string, parents: string, bind: string, city: string) => {
  title(name, [box[0], 713, box[1], 30], 26, { align });
  say(parents, [box[0], 750, box[1], 54], 15, { align, bind });
  say(city, [box[0], 804, box[1], 20], 11.5, { align });
};
family([19, 200], "right", "Nhà Trai", "Ông : Trịnh Công Thành\nBà : Phạm Thị Lụa", "Ông : {bố chú rể}\nBà : {mẹ chú rể}", "TP. Thái Bình");
family([275, 205], "left", "Nhà Gái", "Ông : Võ Đình Khoa\nBà : Lê Thị Hạnh", "Ông : {bố cô dâu}\nBà : {mẹ cô dâu}", "Hải Châu - Đà Nẵng");
line("glasses", [234, 717, 26, 26]);
block([246, 750, 1.2, 70]);
say("Quốc Khánh", [6, 826, 224, 46], 30, { font: NAME, color: WINE, bind: "{tên gọi chú rể}" }, 0.1);
line("song-hy", [233, 839, 26, 26]);
say("Thảo Nhi", [262, 826, 232, 46], 30, { font: NAME, color: WINE, bind: "{tên gọi cô dâu}" }, 0.1);
block([146, 893, 189, 1], BLACK);
say("Thư Mời", [146, 896, 190, 46], 35, { font: INVITE });
say("THAM DỰ LỄ THÀNH HÔN CỦA CHÚNG MÌNH", [46, 942, 402, 17], 12, { bold: true });
const framed: Partial<ImageElement> = { border: { width: 1.5, color: WINE, style: "solid", position: "all" }, shadow: SOFT };
photo(asset("shot-tender"), [52, 991, 117, 186], "slideRight", 0, framed);
photo(asset("shot-cheer"), [193, 976, 116, 178], "slideDown", 0.1, framed);
photo(asset("shot-hero"), [336, 991, 124, 193], "slideLeft", 0.2, framed);
say("Vào lúc", [49, 1201, 402, 17], 12);
title("12:00", [81, 1230, 96, 32], 23, { color: WINE, bind: "{giờ}" });
block([169, 1229, 1.5, 32], BLACK);
title("05.12.2027", [171, 1228, 151, 34], 27, { color: WINE, bind: "{ngày}.{tháng}.{năm}" });
block([322, 1229, 1.5, 32], BLACK);
title("Chủ Nhật", [330, 1230, 125, 32], 23, { color: WINE, bind: "{Thứ}" });
say("Tức ngày 8 tháng 11 năm Đinh Mùi", [50, 1267, 402, 21], 15, { bind: "{âm lịch}" });
say("Tại", [50, 1298, 402, 21], 15, { bold: true });
title("Tư Gia Nhà Trai", [46, 1330, 408, 34], 27, { color: WINE, bind: "{địa điểm lễ 1}" });
say(HOME, [46, 1368, 408, 21], 15, { bind: "{địa chỉ lễ 1}" });
link(HOME, [193, 1401, 114, 27], "ceremony:1");

// ===========================================================================
// 3. Tiệc mời của từng nhà
// ===========================================================================
const party = (right: boolean, name: string, when: string, day: string, place: string, address: string, order: number) => {
  const align = right ? "right" : "left";
  block([right ? 300 : 0, 1474, 200, 35], WINE, true);
  title(name, [right ? 300 : 9, 1474, 191, 35], 18, { color: PALE, align });
  block([right ? 484 : 15, 1517, 3, 142]);
  const row = (content: string, top: number, style: Partial<TextStyle> = {}) =>
    say(content, [right ? 254 : 26, top, 220, 21], 15, { align, ...style });
  row(when, 1528, { bold: true, bind: `{giờ lễ ${order}} - {thứ lễ ${order}}` });
  row(day, 1551, { bold: true, bind: `{ngày lễ ${order}}` });
  say("Tức ngày 7 tháng 11 năm Đinh Mùi", [right ? 254 : 26, 1574, 220, 20], 12.5, { align, bind: `{âm lịch lễ ${order}}` });
  row(place, 1601, { bind: `{địa điểm lễ ${order}}` });
  link(address, [right ? 365 : 31, 1629, 114, 27], `ceremony:${order}`);
};
party(false, "Tiệc Mời Cưới Nhà Trai", "16:30 - Thứ bảy", "04 . 12 . 2027", "Tại tư gia nhà trai", HOME, 2);
party(true, "Tiệc Mời Cưới Nhà Gái", "18:00 - Thứ bảy", "04 . 12 . 2027", "Khách sạn Sông Xanh", HALL, 3);

// ===========================================================================
// 4. Lịch tháng
// ===========================================================================
block([0, 1710, 500, 67], WINE, true);
title("Tháng 12", [8, 1724, 220, 38], 26, { color: PALE, align: "left", bind: "Tháng {tháng}" });
block([0, 1777, 500, 377], WHITE, true);
widget("calendar", [-10, 1772, 520, 388], { ...WIDGET_STYLE, accentColor: "#d8201f", fontFamily: "Roboto", calendarHeader: false, dayMarker: "brush" });
divider(2188);

// ===========================================================================
// 5. Cô dâu và hai ảnh trên mảng đỏ
// ===========================================================================
photo(asset("shot-bride"), [0, 2315, 218, 529], "slideRight", 0);
block([219, 2223, 281, 798]);
photo(asset("shot-ring"), [247, 2245, 229, 305], "slideLeft", 0);
say("I love you all I can", [219, 2555, 281, 28], 21, { color: PALE });
photo(asset("shot-tender"), [248, 2592, 229, 306], "slideLeft", 0.1);
say("With You", [252, 2870, 230, 56], 27, { font: HAND, color: PALE }, 0.2);
line("tulip-line", [430, 2914, 66, 88, -40]);
say("Ngày gặp em trời đổ mưa,\nanh quên cả việc mình đang vội.\nTừ đó anh chẳng vội nữa.", [232, 2957, 256, 50], 13, { color: PALE });
say("If I know what love is,\nit is because of you.", [0, 2925, 218, 42], 16);

// ===========================================================================
// 6. Album bốn ảnh
// ===========================================================================
divider(3042);
block([0, 3049, 500, 278]);
say("Thương nhau từ những điều nhỏ\nVề chung nhà để thương nhau lâu hơn", [40, 3060, 420, 74], 20, { font: SCRIPT, color: PALE });
photo(asset("shot-embrace"), [35, 3164, 203, 270], "slideRight", 0);
photo(asset("shot-lift"), [254, 3162, 201, 269], "slideLeft", 0.1);
photo(asset("shot-hug"), [35, 3449, 203, 270], "slideRight", 0);
photo(asset("shot-back"), [254, 3449, 201, 271], "slideLeft", 0.1);
line("thread-loop", [-28, 3496, 200, 440]);
title("WITH YOU", [10, 3764, 480, 34], 26, { color: WINE });
say("Every moment of each day,\nloving and missing you\ndominates every inch of my brain.", [18, 3818, 480, 78], 16);
line("tulip-pale", [374, 3796, 84, 112, -46]);
divider(3934);

// ===========================================================================
// 7. Hai ảnh ngang liền nhau, chú thích trên dưới
// ===========================================================================
block([92, 3958, 302, 70]);
say("You make me want to be a better man.", [92, 3981, 302, 22], 15, { color: PALE });
photo(asset("shot-bride-close"), [19, 4024, 465, 305], "fadeIn", 0);
photo(asset("shot-cheer-wide"), [20, 4329, 465, 316], "fadeIn", 0);
block([92, 4642, 302, 64]);
say("Có em, ngày thường nào\ncũng đáng để mong tới.", [92, 4654, 302, 40], 15, { color: PALE });
divider(4717);

// ===========================================================================
// 8. Ảnh ôm và đếm ngược xếp dọc
// ===========================================================================
photo(asset("shot-embrace"), [0, 4728, 500, 661], "fadeIn", 0);
widget("countdown", [420, 4960, 70, 280], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "column" });
divider(5393);
block([0, 5402, 500, 268]);
photo(asset("shot-cheer"), [56, 5443, 395, 450], "fadeIn", 0);
title("LOVE", [-66, 5506, 185, 30, 90], 26, { color: WHITE });
title("LOVE", [382, 5506, 185, 30, -90], 26, { color: WHITE });

// ===========================================================================
// 9. Xác nhận tham dự, hộp quà
// ===========================================================================
let y = 5844;
line("thread-loop", [-40, 5700, 200, 440]);
widget("rsvp", [80, y, 340, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: WINE, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 70;
block([46, y, 416, 740], WINE);
say("HỘP QUÀ YÊU THƯƠNG", [54, y + 44, 400, 50], 27, { font: CONDENSED, color: WHITE });
photo("/assets/images/templates/crimson-drape/gift.webp", [204, y + 118, 100, 100], "zoom", 0, { alt: "Hộp quà", objectFit: "contain" });
widget("giftQr", [114, y + 246, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 8,
  bindProfile: "gift:groom",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Quoc Khanh Thao Nhi" },
});
say("Cảm ơn bạn đã dành một ngày\nđể đến chung vui với tụi mình.\nHẹn gặp bạn ở tiệc cưới nhé!", [66, y + 610, 376, 78], 15.5, { color: WHITE });
y += 740 + 56;

export const burgundyArchTemplate: Template = {
  id: "burgundy-arch",
  name: "Vòm đỏ đô",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W016",
  tier: "FREE",
  description:
    "Thiệp trắng và đỏ đô: ảnh studio trong khung vòm có chữ chạy vòng quanh, hoa tulip nét mảnh, giờ tiệc của từng nhà, lịch tháng khổ lớn, album ảnh và đếm ngược xếp dọc.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
