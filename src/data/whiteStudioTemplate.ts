/**
 * Mẫu "Studio trắng" — ảnh bìa trắng xám phủ kín, chữ đỏ nâu viết tay, ảnh bo góc lớn,
 * tờ lịch đục lỗ có kẹp giấy và trục giờ của ngày cưới.
 *
 * Ảnh trong public/assets/images/templates/white-studio: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/white-studio/${name}.${ext}`;

// Bảng màu chung
const WINE = "#6f2e2e";
const BLACK = "#000000";

// Font chung
const CAPS = "Times New Roman";
const SERIF = "Playfair Display";
const SCRIPT = "UTM Aquarelle";
const SANS = "Open Sans";
const MODERN = "Montserrat";
const LABEL = "FTV VIP Belinda Avenue";

const WEDDING_DATE = "2027-11-20T10:30";
const VENUE = "Số 27 Đường Lạch Tray, Hải Phòng";
const { elements, text, photo, shape, widget } = createBuilder("whs", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const caps = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: CAPS, color: WINE, ...style }, delay);
const script = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: SCRIPT, color: WINE, ...style }, delay);
const sans = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: SANS, ...style });
const rule = (box: Box) => shape("rectangle", box, { fill: WINE, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const SOFT: Partial<ImageElement> = { shadow: { enabled: true, x: 0, y: 2, blur: 12, color: "rgba(0,0,0,0.42)" } };

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: WINE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa phủ ảnh, đếm ngược
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 707], "fadeIn", 0);
script("We get married!", [159, 232, 330, 86, -13], 43, {}, 0.3);
caps("PHƯƠNG NGA", [26, 374, 263, 46], 32, { bind: "{CÔ DÂU}" }, 0.1);
caps("&", [201, 423, 91, 46], 32, {}, 0.1);
caps("HOÀNG LONG", [185, 474, 272, 46], 32, { bind: "{CHÚ RỂ}" }, 0.1);
caps("20.11.2027", [118, 583, 259, 25], 21, { bind: "{ngày cưới}" }, 0.2);
script("We will become husband and wife in", [18, 641, 464, 49], 28, {}, 0.2);
widget("countdown", [24, 722, 452, 76], { ...WIDGET_STYLE, color: WINE, accentColor: WHITE, fontFamily: MODERN, countdownStyle: "small" });
photo(asset("shot-hug"), [26, 845, 210, 303], "slideRight", 0, { borderRadius: round(40), ...SOFT });
photo(asset("shot-veil"), [250, 937, 232, 179], "slideLeft", 0.1, { borderRadius: round(40), ...SOFT });

// ===========================================================================
// 2. Save the date, hai nhà, tên
// ===========================================================================
caps("SAVE", [38, 1214, 252, 79], 69);
caps("the", [63, 1302, 215, 48], 42, {}, 0.1);
caps("DATE", [177, 1338, 252, 79], 69, {}, 0.2);
say("Nhà gái", [10, 1462, 229, 30], 22, { bold: true });
say("Nhà trai", [261, 1462, 229, 30], 22, { bold: true });
say("Ông. Đặng Thái Sơn\nBà. Hoàng Mai Hương", [10, 1503, 229, 56], 21, { bind: "Ông. {bố cô dâu}\nBà. {mẹ cô dâu}" });
say("TP. Hà Nội", [10, 1559, 229, 28], 21);
say("Ông. Phan Đình Hải\nBà. Nguyễn Thị Mai", [261, 1503, 229, 56], 21, { bind: "Ông. {bố chú rể}\nBà. {mẹ chú rể}" });
say("TP. Hải Phòng", [261, 1559, 229, 28], 21);
rule([251, 1462, 3, 150]);
say("Mời bạn đến dự lễ thành hôn\ncủa chúng mình!", [7, 1665, 482, 60], 22);
script("Phương Nga", [32, 1772, 436, 89], 50, { bind: "{cô dâu}" }, 0.1);
say("&", [176, 1880, 147, 42], 30, { font: "FTV VIP Katty Diona", color: WINE, bold: true });
script("Hoàng Long", [32, 1926, 436, 89], 50, { bind: "{chú rể}" }, 0.1);

// ===========================================================================
// 3. Thời gian, tờ lịch kẹp giấy, địa điểm
// ===========================================================================
say("Được tổ chức vào lúc", [76, 2066, 348, 35], 26);
rule([77, 2120, 341, 1]);
say("10:30 - THỨ BẢY\n20.11.2027", [40, 2124, 420, 126], 42, { font: MODERN, bind: "{giờ} - {THỨ}\n{ngày cưới}" });
say("Tức ngày 23 tháng 10 năm Đinh Mùi", [40, 2265, 440, 30], 22, { italic: true, bind: "{âm lịch}" });
rule([66, 2303, 397, 1]);
photo(asset("calendar-paper", "svg"), [50, 2335, 400, 326], "fadeIn", 0, {
  alt: "Tờ lịch",
  objectFit: "fill",
  shadow: { enabled: true, x: 3, y: 4, blur: 7, color: "rgba(90,30,30,0.55)" },
});
widget("calendar", [59, 2374, 382, 284], { ...WIDGET_STYLE, color: WINE, accentColor: "#e3343f", calendarHeader: false, dayMarker: "brush" });
photo("/assets/images/templates/scrapbook-red/paperclip.webp", [48, 2296, 64, 102, 8], "zoom", 0.3, { alt: "Kẹp giấy", objectFit: "contain" });
say("Địa điểm:\nTại tư gia nhà trai", [40, 2698, 420, 70], 26, { bind: "Địa điểm:\n{địa điểm lễ 1}" });
say(VENUE, [20, 2778, 460, 35], 25, { bind: "{địa chỉ lễ 1}" });
widget("map", [50, 2836, 401, 262], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: "Tư gia nhà trai", buttonText: "Chỉ đường" },
});

// ===========================================================================
// 4. Cô dâu, chú rể
// ===========================================================================
photo(asset("shot-bride"), [38, 3141, 234, 298], "slideRight", 0, SOFT);
say("Cô dâu", [282, 3236, 189, 44], 28, { font: LABEL, color: WINE });
say("Phương Nga", [282, 3282, 189, 35], 26, { bind: "{cô dâu}" });
say("20/12/2001", [282, 3322, 189, 27], 20);
photo(asset("shot-groom"), [222, 3478, 246, 298], "slideLeft", 0, SOFT);
say("Chú rể", [6, 3531, 189, 44], 28, { font: LABEL, color: WINE });
say("Hoàng Long", [6, 3592, 189, 35], 26, { bind: "{chú rể}" });
say("05/08/1999", [6, 3632, 189, 27], 20);

// ===========================================================================
// 5. Trục giờ trong ngày
// ===========================================================================
photo(asset("shot-wide"), [0, 3859, 500, 302], "fadeIn", 0, { opacity: 0.3 });
caps("TIMELINE", [52, 3858, 396, 76], 64, { opacity: 0.85 });
photo(asset("timeline", "svg"), [40, 4056, 416, 22], "fadeIn", 0, { alt: "Trục giờ", objectFit: "fill" });
(
  [
    ["icon-car", 66, "05:30", "Rước dâu"],
    ["icon-toast", 173, "10:30", "Đón khách"],
    ["icon-ring", 302, "12:00", "Lễ thành hôn"],
    ["icon-hands", 428, "13:00", "Chụp ảnh"],
  ] as const
).forEach(([icon, x, time, label], i) => {
  photo(asset(icon), [x - 30, 3996, 60, 56], "zoom", i * 0.15, { alt: "Biểu tượng", objectFit: "contain" });
  sans(`${time}\n${label}`, [x - 62, 4086, 124, 50], 18, {});
});

// ===========================================================================
// 6. Xác nhận tham dự, quà mừng
// ===========================================================================
sans("Bạn báo giúp chúng mình một tiếng nhé,\nđể nhà bếp nấu vừa đủ món.\nCảm ơn bạn nhiều!", [30, 4193, 440, 91], 19, { color: WINE });
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: WINE, buttonTextColor: WHITE };
let y = 4325;
widget("rsvp", [90, y, 320, layoutRsvp(RSVP).height], { ...WIDGET_STYLE, backgroundColor: WHITE, shadow: true, rsvp: RSVP });
y += layoutRsvp(RSVP).height + 100;
say("Hộp quà mừng", [143, y, 228, 51], 24, { font: "Arial", color: WHITE, bg: WINE, radius: 25, lineHeight: 51 / 24, click: { type: "gift" } });
widget("giftQr", [110, y + 70, 280, 330], {
  ...WIDGET_STYLE,
  bindProfile: "gift:bride",
  gift: { title: "Cô dâu", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Phuong Nga Hoang Long" },
});
y += 450;
say("Thank you!", [50, y, 400, 60], 40, { font: "FTV VIP Signora", color: WINE }, 0.1);
const HEIGHT = y + 120;

export const whiteStudioTemplate: Template = {
  id: "white-studio",
  name: "Studio trắng",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W024",
  tier: "FREE",
  description:
    "Thiệp nền trắng với ảnh studio trắng xám và chữ đỏ nâu: bìa ảnh phủ kín, thông tin hai nhà, tờ lịch đục lỗ có kẹp giấy, trục giờ trong ngày, bản đồ, xác nhận tham dự và QR mừng cưới.",
  publishedAt: "2026-12-29",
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
