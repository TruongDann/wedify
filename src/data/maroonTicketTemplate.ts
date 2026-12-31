/**
 * Mẫu "Đỏ đô chữ tay" — nền đỏ đô, các tấm vé kem khoét góc tròn nối nhau, chữ bút lông viết tay,
 * con dấu song hỷ và ảnh studio phông đỏ.
 *
 * Ảnh trong public/assets/images/templates/maroon-ticket: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/maroon-ticket/${name}.${ext}`;

// Bảng màu chung
const MAROON = "#752323";
const CREAM = "#fffffa";
const INK = "#050000";
const RED = "#bb0a0a";

// Font chung
const BRUSH = "FTV VIP Faugllin Balseyn";
const CAPS = "Times New Roman";
const NEAT = "FTV VIP Sacramento";
const LOBSTER = "Lobster";
const HAND = "LNTH-Right Here";

const WEDDING_DATE = "2027-10-24T12:00";
const VENUE = "Số 36 Đường Trần Quang Khải, Hoàn Kiếm, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("mrt", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: CAPS, size, color: INK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const brush = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: BRUSH, ...style }, delay);
const panel = (box: Box, bg = CREAM, radius = 0) => text("", box, { font: "Arial", size: 10, bg, radius }, "none", 0);
/** Đường xé giữa hai tấm vé: vạch đỏ và hai góc khoét tròn */
const notch = (y: number) => {
  shape("rectangle", [40, y - 1, 420, 3], { fill: MAROON, stroke: "transparent", strokeWidth: 0 }, "none", 0);
  panel([5, y - 22, 44, 44], MAROON, 22);
  panel([450, y - 22, 44, 44], MAROON, 22);
};
const portrait = (file: string, box: Box, delay = 0) => {
  photo(asset(file), box, "fadeIn", delay, { borderRadius: round(box[2] / 2) });
  photo(asset("soft-ring", "svg"), box, "none", 0, { alt: "Viền mềm", objectFit: "fill" });
};
const SOFT: Partial<ImageElement> = { shadow: { enabled: true, x: 0, y: 3, blur: 16, color: "rgba(0,0,0,0.45)" } };

const WIDGET_STYLE = {
  color: INK,
  accentColor: MAROON,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: cặp đôi trên nền đỏ, con dấu song hỷ sau lưng
// ===========================================================================
brush("Save The Date", [17, 15, 319, 61], 36, { color: WHITE, align: "left" });
say("24.10.2027", [17, 66, 160, 37], 20, { font: "TK-Mentawai", color: WHITE, align: "left", bind: "{ngày cưới}" }, 0.1);
brush("Đức Huy - Thanh Trúc", [0, 100, 500, 65], 36, { color: WHITE, bold: true, bind: "{chú rể} - {cô dâu}" }, 0.1);
photo(asset("seal-line", "svg"), [262, 172, 130, 130], "zoom", 0.4, { alt: "Con dấu song hỷ", objectFit: "contain" });
photo(asset("shot-hero"), [69, 160, 394, 480], "fadeIn", 0, { objectFit: "contain" });

// ===========================================================================
// 2. Tấm vé mời: hai nhà, đếm ngược
// ===========================================================================
photo(asset("tab", "svg"), [27, 670, 445, 73], "none", 0, { alt: "Đầu vé", objectFit: "fill" });
say("Wedding Invitation", [27, 681, 445, 51], 36, { font: HAND, bold: true });
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: RED, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
const CARD_END = 2708 + rsvpHeight + 41;
panel([27, 755, 445, CARD_END - 755]);
say("Nhà trai", [62, 765, 170, 20], 15, { bold: true });
say("Nhà gái", [268, 765, 170, 20], 15, { bold: true });
say("Ông Phan Đức Minh\nBà Trịnh Thị Lan", [48, 787, 198, 32], 13, { bind: "Ông {bố chú rể}\nBà {mẹ chú rể}" });
say("Ông Lê Văn Hòa\nBà Ngô Mai Hoàn", [254, 787, 198, 32], 13, { bind: "Ông {bố cô dâu}\nBà {mẹ cô dâu}" });
portrait("shot-groom", [66, 826, 160, 160]);
portrait("shot-bride", [272, 826, 160, 160], 0.1);
brush("Phan Đức Huy", [33, 1012, 199, 44], 23, { color: MAROON, bind: "{chú rể}" });
brush("&", [232, 1012, 36, 40], 22, { color: RED });
brush("Lê Thanh Trúc", [265, 1012, 199, 44], 23, { color: MAROON, bind: "{cô dâu}" });
widget("countdown", [107, 1069, 280, 70], { ...WIDGET_STYLE, color: WHITE, accentColor: "#000000", countdownStyle: "small" });
notch(1156);

// ===========================================================================
// 3. Lời mời, ba ảnh, ngày giờ và lịch
// ===========================================================================
brush("Trân Trọng Kính Mời", [40, 1167, 420, 61], 36, { bold: true });
photo(asset("shot-arm"), [38, 1255, 126, 183], "slideRight", 0, SOFT);
photo(asset("shot-cheek"), [336, 1255, 128, 182], "slideLeft", 0, SOFT);
photo(asset("shot-veil"), [177, 1235, 145, 227], "zoom", 0.1, SOFT);
say("THAM DỰ TIỆC MỪNG LỄ THÀNH HÔN", [60, 1486, 380, 24], 16);
say("Vào lúc", [180, 1524, 140, 26], 18);
say("12:00", [96, 1592, 90, 28], 20, { bind: "{giờ}" });
say("Chủ nhật", [196, 1567, 108, 28], 20, { bind: "{thứ}" });
say("24", [220, 1592, 60, 32], 24, { font: LOBSTER, bind: "{ngày}" });
say("Tháng 10", [196, 1626, 108, 28], 20, { bind: "Tháng {tháng}" });
say("2027", [314, 1592, 90, 28], 20, { bind: "{năm}" });
shape("rectangle", [186, 1561, 2, 90], { fill: INK, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
shape("rectangle", [315, 1561, 2, 90], { fill: INK, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
text("", [58, 1682, 388, 314], { font: "Arial", size: 10, bg: CREAM, outline: { width: 1, color: "#3a2a2a" } }, "fadeIn", 0);
text("", [58, 1701, 388, 47], { font: "Arial", size: 10, bg: MAROON }, "fadeIn", 0);
say("10.2027", [98, 1701, 200, 47], 29, { font: "Arial", color: WHITE, align: "left", bind: "{tháng}.{năm}" });
say("2027", [100, 1812, 304, 116], 100, { font: "Arial", color: "#ecdede", bind: "{năm}" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [66 + i * 53.2, 1766, 53.2, 26], 14, { font: "Arial" }));
widget("calendar", [58, 1794, 388, 190], { ...WIDGET_STYLE, accentColor: "#e3343f", calendarHeader: false, dayMarker: "brush" });
notch(2055);

// ===========================================================================
// 4. Địa điểm, xác nhận tham dự
// ===========================================================================
brush("Địa Điểm Tổ Chức", [40, 2065, 360, 61], 36, { bold: true });
photo(asset("map-pin", "svg"), [388, 2069, 44, 44], "zoom", 0.1, { alt: "Bản đồ", objectFit: "contain" });
say("Nhà hàng Hoa Trạng Nguyên", [50, 2122, 400, 26], 19, { font: LOBSTER, bind: "{địa điểm lễ 1}" });
say(VENUE, [36, 2148, 428, 26], 17, { font: LOBSTER, bind: "{địa chỉ lễ 1}" });
widget("map", [90, 2198, 320, 264], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: "Nhà hàng Hoa Trạng Nguyên", buttonText: "Chỉ đường" },
});
notch(2516);
say("Xác nhận tham dự", [40, 2526, 420, 60], 46, { font: "FTV Carlytte", bold: true });
photo(asset("seal", "svg"), [204, 2596, 92, 92], "zoom", 0.1, { alt: "Con dấu song hỷ", objectFit: "contain" });
widget("rsvp", [77, 2708, 343, rsvpHeight], { ...WIDGET_STYLE, backgroundColor: CREAM, shadow: true, rsvp: RSVP });

// ===========================================================================
// 5. Dải đỏ: váy cưới và đồ sính lễ
// ===========================================================================
/** Các phần sau form dời theo chiều cao form */
const at = (y: number) => y - 3086 + CARD_END;
photo(asset("dress"), [160, at(3100), 180, 250], "fadeIn", 0, { alt: "Váy cưới", objectFit: "contain" });
photo(asset("red-envelopes"), [44, at(3100), 62, 66, -8], "zoom", 0.1, { alt: "Bao lì xì", objectFit: "contain" });
photo(asset("ring-box"), [394, at(3100), 54, 62], "zoom", 0.2, { alt: "Hộp nhẫn", objectFit: "contain" });
photo(asset("heels"), [60, at(3270), 64, 60], "zoom", 0.3, { alt: "Giày cưới", objectFit: "contain" });
photo(asset("bouquet"), [376, at(3256), 70, 74], "zoom", 0.4, { alt: "Bó hoa", objectFit: "contain" });
say("Đường dài mấy cũng xong, miễn là mình nắm tay nhau.", [10, at(3377), 480, 36], 23, { font: NEAT, color: WHITE });

// ===========================================================================
// 6. Album trên thẻ kem
// ===========================================================================
panel([26, at(3455), 446, 429]);
say("Huy", [24, at(3522), 164, 92], 70, { font: "FTV VIP Katty Diona", color: MAROON, bold: true, bind: "{tên gọi chú rể}" });
say("&", [24, at(3625), 164, 64], 44, { font: "FTV VIP Katty Diona", color: MAROON, bold: true }, 0.1);
say("Trúc", [24, at(3702), 164, 92], 70, { font: "FTV VIP Katty Diona", color: MAROON, bold: true, bind: "{tên gọi cô dâu}" }, 0.1);
photo(asset("shot-stand"), [189, at(3473), 266, 382], "slideLeft", 0, SOFT);
panel([23, at(3905), 449, 1087]);
say("Hôm đó trời mưa, em che ô cho anh,\nướt mất một bên vai mà vẫn cười.\nTừ hôm ấy anh biết mình sẽ cưới em.", [31, at(3940), 433, 108], 26, { font: NEAT, color: MAROON });
photo(asset("shot-pinch-him"), [37, at(4102), 207, 133], "slideRight", 0);
photo(asset("shot-pinch-her"), [253, at(4102), 207, 133], "slideLeft", 0);
photo(asset("shot-chin"), [37, at(4250), 423, 280], "zoom", 0);
say("Chapter Three", [240, at(4545), 220, 66], 46, { font: "FTV VIP The Hamstter", color: MAROON, bold: true });
say("Chương ba: có nhau, có nhà, có thêm một chỗ ngồi cho bạn.", [30, at(4630), 436, 28], 18, { font: "FTV VIP Signora", color: MAROON, bold: true });
photo(asset("shot-peek"), [40, at(4674), 203, 298], "slideRight", 0);
photo(asset("shot-cheek"), [253, at(4674), 203, 298], "slideLeft", 0);

// ===========================================================================
// 7. Quà mừng, ảnh kết
// ===========================================================================
brush("Hộp quà mừng", [40, at(5016), 420, 58], 34, { color: WHITE, click: { type: "gift" } });
widget("giftQr", [110, at(5080), 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: CREAM,
  bindProfile: "gift:groom",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Duc Huy Thanh Truc" },
});
photo(asset("shot-veil"), [0, at(5450), 500, 750], "fadeIn", 0);
panel([0, at(6040), 500, 107], "rgba(38,18,16,0.62)");
say("Thank You !", [0, at(6062), 500, 64], 48, { font: HAND, color: CREAM, bold: true }, 0.1);
const HEIGHT = at(6200);

export const maroonTicketTemplate: Template = {
  id: "maroon-ticket",
  name: "Đỏ đô chữ tay",
  thumbnail: asset("front"),
  category: "wedding",
  accent: MAROON,
  code: "W026",
  tier: "FREE",
  description:
    "Thiệp nền đỏ đô với những tấm vé kem khoét góc, chữ bút lông viết tay và con dấu song hỷ: ảnh studio phông đỏ, đếm ngược, lịch, bản đồ, xác nhận tham dự, album và QR mừng cưới.",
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
