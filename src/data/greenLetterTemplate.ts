/**
 * Mẫu "Thư xanh lá" — phong bì xanh lá mở sẵn, hai tấm ảnh và vé mời thò ra ngoài, dấu sáp, cúc trắng;
 * lịch trên nền xanh, hai tiệc trong một khung và album viền xanh.
 *
 * Ảnh trong public/assets/images/templates/green-letter: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { layoutRsvp, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/green-letter/${name}.${ext}`;

// Bảng màu chung
const GREEN = "#465c3d";
const PAPER = "#f1f0ef";
const DARK = "#333333";

// Font chung
const SANS = "FTV VIP Brikey Moura";
const SERIF = "Lora";
const SCRIPT = "VN Chillatos";
const PEN = "UVN Hoa Tay-1";
const THANKS = "KD Moon Light";

const WEDDING_DATE = "2027-04-18T09:00";
const HALL = "Số 15 Đường Nguyễn Huệ, TP. Huế";
const HOME = "Số 8 Đường Lê Lợi, TP. Huế";
const { elements, text, photo, shape, widget } = createBuilder("grl", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: DARK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const draw = (file: string, box: Box, alt: string, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "fadeIn", delay = 0) =>
  photo(asset(file), box, animation, delay, { alt, objectFit: "contain", ...extra });
const vector = (file: string, box: Box, alt: string, extra: Partial<ImageElement> = {}) =>
  photo(asset(file, "svg"), box, "fadeIn", 0, { alt, objectFit: "fill", ...extra });
const panel = (box: Box, radius = 14, color = GREEN) => text("", box, { font: SERIF, size: 10, bg: color, radius }, "fadeIn", 0);
const rule = (box: Box, color = WHITE) => shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Ảnh có viền; viền vẽ giữa mép ảnh nên khung truyền vào được thụt nửa bề dày. */
const framed = (file: string, [left, top, width, height, rotation = 0]: Box, animation: Parameters<typeof photo>[2] = "fadeIn", delay = 0) =>
  photo(asset(file), [left + 2, top + 2, width - 4, height - 4, rotation], animation, delay, { border: { width: 4, color: GREEN, style: "solid", position: "all" } });

const WIDGET_STYLE = {
  color: DARK,
  accentColor: GREEN,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Phong bì mở, ảnh và vé mời thò ra ngoài
// ===========================================================================
say("We got married", [28, 18, 360, 60], 28, { font: SCRIPT, color: GREEN, spacing: 1 });
draw("envelope-back", [76, 88, 360, 452], "Phong bì xanh", { objectFit: "fill" });
draw("daisies", [2, 104, 128, 232, -16], "Bó cúc trắng", {}, "slideUp", 0.1);
framed("shot-cheek", [255, 133, 176, 265, 14], "slideUp", 0.1);
framed("shot-smile", [95, 119, 179, 268, -11], "slideUp", 0.2);
vector("ticket", [128, 284, 230, 115, -10], "Vé mời");
say("We're getting married!", [160, 296, 178, 24, -10], 14, { font: SCRIPT, color: DARK });
say("CELEBRATE WITH US", [170, 336, 186, 22, -10], 14, { font: SERIF, bold: true });
draw("envelope-front", [76, 280, 360, 259], "Phong bì xanh", { objectFit: "fill" });
draw("seal", [213, 358, 88, 88], "Dấu sáp", {}, "zoom", 0.4);
draw("corsage", [356, 414, 122, 132, 8], "Hoa hồng trắng", {}, "zoom", 0.5);
say("Ngọc Hân & Minh Khôi", [6, 556, 488, 66], 44, { font: PEN, color: GREEN, bind: "{tên gọi cô dâu} & {tên gọi chú rể}" }, 0.1);
say("18.04.2027", [10, 637, 480, 38], 29, { font: "FTV VIP Beezle", spacing: 2, bind: "{ngày cưới}" }, 0.2);

// ===========================================================================
// 2. Lịch trên nền xanh
// ===========================================================================
panel([0, 711, 500, 340]);
panel([16, 736, 186, 288], 2, "#f7f7f5");
photo(asset("shot-back"), [20, 740, 178, 247], "slideRight", 0.1);
say("18.04.2027", [20, 993, 178, 26], 15, { font: SERIF, spacing: 1, bind: "{ngày cưới}" });
say("Tháng 4.2027", [262, 745, 210, 32], 21, { color: WHITE, bold: true, align: "right", bind: "Tháng {tháng}.{năm}" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [232 + i * 35.4, 784, 35.4, 22], 13, { font: SERIF, color: WHITE, bold: true }));
widget("calendar", [222, 804, 268, 228], { ...WIDGET_STYLE, color: WHITE, accentColor: "#d8232a", fontFamily: SERIF, calendarHeader: false, dayMarker: "heart" });

// ===========================================================================
// 3. Hai nhà, tên cô dâu chú rể
// ===========================================================================
say("NHÀ GÁI", [11, 1077, 238, 36], 26, { color: GREEN, bold: true });
say("NHÀ TRAI", [251, 1077, 238, 36], 26, { color: GREEN, bold: true });
say("ÔNG TRẦN QUỐC HÙNG\nBÀ LÊ THỊ HẠNH", [6, 1127, 246, 52], 17, { bind: "ÔNG {BỐ CÔ DÂU}\nBÀ {MẸ CÔ DÂU}" });
say("ÔNG PHẠM VĂN LỘC\nBÀ NGUYỄN THU HỒNG", [248, 1127, 246, 52], 17, { bind: "ÔNG {BỐ CHÚ RỂ}\nBÀ {MẸ CHÚ RỂ}" });
say("TRÂN TRỌNG BÁO TIN LỄ CƯỚI CỦA", [10, 1200, 480, 26], 19, { font: SERIF });
say("Ngọc Hân", [4, 1244, 250, 84], 38, { font: SCRIPT, color: GREEN, bind: "{tên gọi cô dâu}" }, 0.1);
say("&", [172, 1262, 150, 150], 150, { font: "FTV VIP Arcittya Begatri" }, 0.2);
draw("corsage", [262, 1284, 48, 60, 8], "Hoa hồng trắng", {}, "zoom", 0.4);
say("Minh Khôi", [236, 1348, 260, 80], 38, { font: SCRIPT, color: GREEN, bind: "{tên gọi chú rể}" }, 0.1);
photo(asset("shot-groom"), [0, 1437, 178, 396], "slideRight", 0);
photo(asset("shot-bride"), [310, 1437, 190, 396], "slideLeft", 0);
vector("fade-paper", [0, 1435, 178, 120], "Vệt mờ", { flipY: true });
vector("fade-paper", [310, 1435, 190, 120], "Vệt mờ", { flipY: true });
rule([178, 1595, 132, 238], GREEN);
say("Em về với anh một nhà", [98, 1703, 208, 22, 90], 16, { color: WHITE });
say("Anh giữ bình yên cho em", [184, 1687, 224, 22, 90], 16, { color: WHITE });
vector("heart-rays", [223, 1694, 46, 41, 8], "Trái tim đỏ", { objectFit: "contain" });

// ===========================================================================
// 4. Lời mời, hai buổi tiệc
// ===========================================================================
say("TRÂN TRỌNG KÍNH MỜI", [60, 1851, 380, 26], 19, { font: SERIF });
say(GUEST_NAME_TOKEN, [20, 1881, 460, 66], 39, { font: "UTM Aquarelle", color: GREEN }, 0.1);
say("ĐẾN DỰ BỮA TIỆC MỪNG\nCHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI", [8, 1978, 484, 70], 21, { font: SERIF });
panel([6, 2074, 488, 1028]);
const light = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { color: WHITE, ...style });
light("TIỆC CHUNG VUI", [30, 2091, 440, 38], 26, { bold: true });
light("VÀO LÚC", [120, 2135, 260, 25], 16);
light("16 : 00 , THỨ BẢY", [30, 2167, 440, 38], 26, { bind: "{giờ lễ 2} , {THỨ LỄ 2}" });
light("17 . 04 . 2027", [30, 2205, 440, 59], 44, { bind: "{ngày lễ 2}" });
light("Tức ngày 11 tháng 3 năm Đinh Mùi", [16, 2265, 468, 30], 19, { bind: "{âm lịch lễ 2}" });
light("TẠI TRUNG TÂM TIỆC CƯỚI", [30, 2313, 440, 28], 20);
light("Vườn Xuân", [28, 2348, 444, 78], 44, { font: SCRIPT, bind: "{địa điểm lễ 2}" });
light(HALL, [16, 2454, 468, 30], 19, { bind: "{địa chỉ lễ 2}" });
const go = (label: string, top: number, address: string) =>
  say(label, [159, top, 182, 43], 18, { bg: WHITE, radius: 21, lineHeight: 43 / 18, click: { type: "link", url: mapDirectionsUrl(address) } });
go("XEM CHỈ ĐƯỜNG", 2510, HALL);
rule([78, 2592, 344, 1]);
light("LỄ THÀNH HÔN", [30, 2624, 440, 38], 26, { bold: true });
light("VÀO LÚC", [120, 2668, 260, 25], 16);
light("09 : 00 , CHỦ NHẬT", [30, 2700, 440, 38], 26, { bind: "{giờ lễ 1} , {THỨ LỄ 1}" });
light("18 . 04 . 2027", [30, 2738, 440, 59], 44, { bind: "{ngày lễ 1}" });
light("Tức ngày 12 tháng 3 năm Đinh Mùi", [16, 2798, 468, 30], 19, { bind: "{âm lịch lễ 1}" });
light("TƯ GIA NHÀ TRAI", [8, 2836, 484, 59], 42, { bind: "{ĐỊA ĐIỂM LỄ 1}" });
light(HOME, [16, 2902, 468, 30], 19, { bind: "{địa chỉ lễ 1}" });
go("XEM CHỈ ĐƯỜNG", 2946, HOME);
rule([122, 3018, 256, 1]);
light("Có bạn đến chung vui,\ngia đình chúng tôi ấm áp hơn nhiều", [70, 3028, 360, 58], 19, { italic: true });
draw("daisies", [10, 2982, 76, 132, -9], "Bó cúc trắng", {}, "slideUp", 0.1);

// ===========================================================================
// 5. Album viền xanh
// ===========================================================================
framed("shot-smile", [12, 3136, 153, 221], "slideUp", 0);
framed("shot-back", [172, 3136, 155, 221], "slideUp", 0.1);
framed("shot-cheek", [334, 3136, 154, 221], "slideUp", 0.2);
photo(asset("shot-veil"), [12, 3365, 476, 236], "zoom", 0);
framed("shot-walk", [12, 3609, 153, 248], "slideUp", 0);
framed("shot-bride", [172, 3609, 155, 248], "slideUp", 0.1);
framed("shot-groom", [334, 3609, 154, 248], "slideUp", 0.2);

// ===========================================================================
// 6. Xác nhận tham dự trên nền hai bàn tay
// ===========================================================================
photo(asset("shot-hands"), [0, 3866, 500, 420], "fadeIn", 0, { opacity: 0.45 });
vector("fade-paper", [0, 3864, 500, 150], "Vệt mờ", { flipY: true });
vector("fade-paper", [0, 4166, 500, 122], "Vệt mờ");
say("Bạn báo giúp chúng mình một tiếng,\nđể gia đình đón tiếp thật chu đáo.\nCảm ơn bạn!", [28, 3904, 444, 88], 21);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: GREEN, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
vector("arch-white", [80, 4060, 340, rsvpHeight + 130], "Khung vòm trắng");
widget("rsvp", [95, 4164, 310, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });

// ===========================================================================
// 7. Hộp quà, ảnh kết, lời cảm ơn
// ===========================================================================
let y = 4060 + rsvpHeight + 130 + 120;
panel([110, y, 280, 160]);
draw("gift-box", [186, y - 26, 128, 132, -2], "Hộp quà", {}, "zoom", 0.1);
light("Gửi quà mừng", [110, y + 108, 280, 38], 26, { font: "Arial", click: { type: "gift" } });
y += 210;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "gift:bride",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Ngoc Han Minh Khoi" },
});
y += 380;
photo(asset("shot-farewell"), [0, y, 500, 268], "fadeIn", 0);
vector("fade-paper", [0, y - 2, 500, 60], "Vệt mờ", { flipY: true });
vector("fade-paper", [0, y + 212, 500, 58], "Vệt mờ");
say("Lời cảm ơn", [40, y + 280, 420, 52], 28, { font: THANKS });
say(
  "Cảm ơn bạn đã dành thời gian đến chung vui\nvà gửi lời chúc cho chúng mình.\nNgày cưới có bạn, cả nhà vui thêm bội phần.",
  [16, y + 334, 468, 84],
  19,
  { font: THANKS },
);
const HEIGHT = y + 490;

export const greenLetterTemplate: Template = {
  id: "green-letter",
  name: "Thư xanh lá",
  thumbnail: asset("front"),
  category: "wedding",
  accent: GREEN,
  code: "W027",
  tier: "FREE",
  description:
    "Thiệp nền giấy sáng với phong bì xanh lá mở sẵn: hai tấm ảnh và vé mời thò ra ngoài, dấu sáp, lịch trên nền xanh, thông tin hai nhà, hai buổi tiệc có nút chỉ đường, album viền xanh, xác nhận tham dự và QR mừng cưới.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: PAPER,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
