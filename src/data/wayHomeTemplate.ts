/**
 * Mẫu "Đường về nhà" — ảnh studio xám vui tươi, hai thẻ mời đỏ rượu cho hai nhà, con đường vẽ tay có xe hoa
 * nối nhà trai với nhà gái, lịch đầu đỏ và album ảnh.
 *
 * Ảnh trong public/assets/images/templates/way-home: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { DEFAULT_MEDIA, layoutRsvp, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/way-home/${name}.${ext}`;

// Bảng màu chung
const WINE = "#611010";
const RED = "#8a0d0d";
const GOLD = "#ddaa12";
const PALE = "#faf5f5";
const BLACK = "#000000";

// Font chung
const CAPS = "Times New Roman";
const SANS = "Quicksand";
const PEN = "UVN Hoa Tay-1";

const WEDDING_DATE = "2027-12-12T09:30";
const GROOM_HOME = "Tiền Phong, Bắc Ninh";
const BRIDE_HOME = "Quốc Oai, Hà Nội";
const BRIDE_HALL = "Số 12 Đường Phú Cát, Quốc Oai, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("wah", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const caps = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: CAPS, ...style }, delay);
const rule = (box: Box, fill = RED) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const fade = (edge: "top" | "bottom", box: Box, opacity = 1) =>
  photo(asset(`fade-${edge}`, "svg"), box, "none", 0, { alt: "Vệt mờ", objectFit: "fill", opacity });
const go = (label: string, box: Box, size: number, address: string, style: Partial<TextStyle>) =>
  say(label, box, size, { lineHeight: box[3] / size, click: { type: "link", url: mapDirectionsUrl(address) }, ...style });

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: RED,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 767], "fadeIn", 0);
fade("bottom", [0, 520, 500, 247], 0.75);
say("Quang", [368, 70, 127, 46], 30, { font: PEN, color: WINE, bind: "{tên gọi chú rể}" }, 0.2);
shape("heart", [433, 119, 20, 18], { fill: "#f08a98", stroke: "transparent", strokeWidth: 0 }, "zoom", 0.3);
say("Vân", [383, 140, 127, 46], 30, { font: PEN, color: WINE, bind: "{tên gọi cô dâu}" }, 0.2);
caps("THƯ MỜI TIỆC CƯỚI", [270, 558, 213, 30], 20, { color: RED });
rule([275, 588, 204, 1]);
say("CHỦ NHẬT - 09:30\n12.12.2027", [262, 596, 230, 66], 20, { color: RED, bind: "{THỨ LỄ 1} - {giờ lễ 1}\n{ngày lễ 1}" });
rule([280, 663, 194, 1]);
caps("LỄ THÀNH HÔN", [270, 666, 213, 32], 20, { color: RED });
say("CHỦ NHẬT - 14:00\n12.12.2027", [262, 696, 230, 66], 20, { color: RED, bind: "{THỨ LỄ 3} - {giờ lễ 3}\n{ngày lễ 3}" });

// ===========================================================================
// 2. Hai nhà, báo tin
// ===========================================================================
say("Nhà\nCó\nHỷ", [0, 758, 78, 96], 26, { font: "VN Sunshine Script", color: RED }, 0.1);
rule([34, 858, 3, 229], "#8f8f8f");
say("NHÀ TRAI", [40, 862, 200, 30], 20, { align: "left", bold: true });
say("Ông: Nguyễn Văn Thắng\nBà: Trịnh Thị Viên", [40, 901, 300, 45], 15, { align: "left", bold: true, bind: "Ông: {bố chú rể}\nBà: {mẹ chú rể}" });
say(GROOM_HOME, [40, 946, 300, 20], 14, { align: "left" });
say("NHÀ GÁI", [40, 987, 200, 30], 20, { align: "left", bold: true });
say("Ông: Nguyễn Tuấn Trung\nBà: Nguyễn Thị May", [40, 1023, 300, 46], 15, { align: "left", bold: true, bind: "Ông: {bố cô dâu}\nBà: {mẹ cô dâu}" });
say(BRIDE_HOME, [40, 1069, 300, 20], 14, { align: "left" });
photo(asset("tag", "svg"), [427, 832, 55, 232], "slideDown", 0.1, { alt: "Thẻ treo song hỷ", objectFit: "contain" });
caps("TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN CỦA", [40, 1130, 420, 28], 16);
caps("Nguyễn Vinh Quang", [73, 1184, 353, 34], 23, { color: WINE, bind: "{chú rể}" });
caps("&", [73, 1218, 353, 32], 23, { color: WINE });
caps("Nguyễn Thị Thúy Vân", [73, 1250, 353, 34], 23, { color: WINE, bind: "{cô dâu}" });
photo(asset("shot-lean"), [48, 1321, 403, 267], "fadeIn", 0);
fade("bottom", [44, 1500, 411, 90]);

// ===========================================================================
// 3. Hai thẻ mời đỏ rượu
// ===========================================================================
caps("THƯ MỜI THAM DỰ", [130, 1592, 240, 30], 16, { bold: true });
const invite = (order: number, top: number, title: string, time: string, date: string, lunar: string, place: string, bindPlace: string, address: string) => {
  text("", [23, top, 455, 277], { font: SANS, size: 10, bg: WINE, radius: 30 }, "fadeIn", 0);
  caps(title, [40, top + 20, 420, 40], 24, { color: PALE });
  say(time, [40, top + 55, 420, 24], 18, { color: PALE, bind: `{THỨ LỄ ${order}} - {giờ lễ ${order}}` });
  caps(date, [40, top + 88, 420, 40], 30, { color: GOLD, bold: true, bind: `{ngày lễ ${order}}` });
  say(lunar, [40, top + 128, 420, 20], 15, { color: PALE, bind: `{âm lịch lễ ${order}}` });
  caps(place, [40, top + 158, 420, 44], 26, { color: PALE, bind: bindPlace });
  say(address, [40, top + 200, 420, 22], 16, { color: PALE, bind: `{địa chỉ lễ ${order}}` });
  go("Xem chỉ đường", [177, top + 234, 145, 34], 15, address, { font: CAPS, bold: true, bg: "#fdf6f6", radius: 8, profile: `ceremony:${order}` });
};
invite(1, 1638, "TIỆC CƯỚI NHÀ TRAI", "CHỦ NHẬT - 09:30", "12.12.2027", "Tức ngày 15 tháng 11 năm Đinh Mùi", "TẠI TƯ GIA NHÀ TRAI", "TẠI {ĐỊA ĐIỂM LỄ 1}", GROOM_HOME);
invite(2, 1936, "TIỆC CƯỚI NHÀ GÁI", "THỨ BẢY - 18:00", "11.12.2027", "Tức ngày 14 tháng 11 năm Đinh Mùi", "TẠI NHÀ HÀNG SEN VÀNG", "TẠI {ĐỊA ĐIỂM LỄ 2}", BRIDE_HALL);

// ===========================================================================
// 4. Con đường nối hai nhà
// ===========================================================================
const ceremony = (order: number, top: number, title: string, time: string, day: string, lunar: string, place: string) => {
  caps(title, [40, top, 420, 47], 29);
  say(time, [40, top + 43, 420, 24], 16, { bind: `VÀO {THỨ LỄ ${order}} - {giờ lễ ${order}}` });
  caps("THÁNG 12", [8, top + 78, 190, 47], 28, { bind: "THÁNG {tháng}" });
  rule([207, top + 69, 1, 63], BLACK);
  rule([304, top + 69, 1, 63], BLACK);
  say(day, [208, top + 69, 96, 63], 54, { font: "Montserrat", color: RED, bold: true, bind: "{ngày}" });
  caps("NĂM 2027", [306, top + 78, 192, 47], 28, { bind: "NĂM {năm}" });
  say(lunar, [90, top + 135, 320, 22], 15, { bind: `{âm lịch lễ ${order}}` });
  say(place, [90, top + 160, 320, 30], 18, { bold: true });
  rule([120, top + 196, 236, 1], BLACK);
};
photo(asset("road"), [30, 2404, 440, 349], "fadeIn", 0.1, { alt: "Con đường nối hai nhà", objectFit: "contain" });
ceremony(4, 2240, "LỄ VU QUY", "VÀO CHỦ NHẬT - 09:00", "12", "Tức ngày 15 tháng 11 năm Đinh Mùi", "TẠI TƯ GIA NHÀ GÁI");
say("Nhà gái", [370, 2374, 115, 26], 17, { color: "#c98a4b", bold: true });
say("Nhà trai", [18, 2636, 115, 26], 17, { color: "#c98a4b", bold: true });
const signpost = { color: "#f7f3f3", bold: true, bg: WINE, radius: 9 };
go("CHỈ ĐƯỜNG", [380, 2508, 95, 31], 13, BRIDE_HOME, signpost);
go("CHỈ ĐƯỜNG", [28, 2751, 95, 31], 13, GROOM_HOME, signpost);
ceremony(3, 2785, "LỄ THÀNH HÔN", "VÀO CHỦ NHẬT - 14:00", "12", "Tức ngày 15 tháng 11 năm Đinh Mùi", "TẠI TƯ GIA NHÀ TRAI");

// ===========================================================================
// 5. Lịch, thư mời trên ảnh, đếm ngược
// ===========================================================================
rule([0, 3024, 500, 60], WINE);
say("Tháng 12", [292, 3026, 190, 54], 32, { font: "UTM Aquarelle", color: PALE, bind: "Tháng {tháng}" });
widget("calendar", [4, 3087, 492, 312], { ...WIDGET_STYLE, accentColor: "#e3343f", fontFamily: "Roboto", calendarHeader: false, dayMarker: "brush" });
rule([0, 3406, 500, 1], "#bdbdbd");
photo(asset("shot-cheer"), [0, 3409, 500, 750], "fadeIn", 0);
fade("top", [0, 3407, 500, 190]);
fade("bottom", [0, 4035, 500, 126]);
text("", [63, 3770, 373, 322], { font: SANS, size: 10, bg: "rgba(255,255,255,0.62)" }, "fadeIn", 0);
say("INVITATION", [63, 3779, 373, 36], 26, { font: "Arial", color: RED, spacing: 3 });
say("Vinh Quang - Thúy Vân", [63, 3817, 373, 42], 26, { font: PEN, color: RED, bind: "{chú rể} - {cô dâu}" });
say(
  "Bọn mình quen nhau từ một chuyến xe trễ,\nđi chung dần thành quen đường.\nGiờ bọn mình dọn về một nhà,\nbếp nhỏ thôi nhưng lúc nào cũng còn chỗ.\nBạn đến ăn với bọn mình một bữa,\nrồi ở lại chụp chung tấm ảnh nhé.",
  [63, 3883, 373, 180],
  15,
);
widget("countdown", [59, 4103, 384, 88], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "small" });

// ===========================================================================
// 6. Ảnh nối tiếp, xác nhận tham dự
// ===========================================================================
photo(asset("shot-face"), [19, 4248, 457, 304], "slideRight", 0);
caps("Love", [25, 4554, 167, 34], 26, { color: RED, align: "left" });
photo(asset("shot-close"), [18, 4590, 457, 345], "slideLeft", 0);
caps("You", [303, 4936, 167, 34], 26, { color: RED, align: "right" });
say("Yêu nhau lâu rồi mới biết,\nvui nhất là có người đi cùng.", [10, 4982, 480, 66], 18);
photo(asset("shot-rings"), [0, 5064, 500, 748], "fadeIn", 0);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, enableGuestCount: true, enableGuestSide: true, buttonColor: WINE, buttonTextColor: WHITE };
widget("rsvp", [81, 5681, 349, layoutRsvp(RSVP).height], { ...WIDGET_STYLE, backgroundColor: WHITE, shadow: true, rsvp: RSVP });

// ===========================================================================
// 7. Quà mừng, album, ảnh kết
// ===========================================================================
let y = 5681 + layoutRsvp(RSVP).height + 90;
photo(asset("gift"), [200, y, 100, 100, -2], "zoom", 0.1, { alt: "Hộp quà", objectFit: "contain" });
say("Gửi quà mừng tới cô dâu, chú rể", [8, y + 120, 484, 52], 28, { font: "FTV VIP Belinda Avenue", click: { type: "gift" } });
widget("giftQr", [110, y + 184, 280, 330], {
  ...WIDGET_STYLE,
  bindProfile: "gift:groom",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Vinh Quang Thuy Van" },
});
y += 584;
caps("ALBUM", [20, y, 260, 58], 46, { color: WINE, bold: true, align: "left" });
say("of", [119, y + 26, 260, 96], 70, { font: "FTV VIP Retro Signature", color: "#333333" }, 0.1);
caps("LOVE", [230, y + 86, 260, 58], 46, { color: WINE, bold: true }, 0.2);
const ALBUM = ["shot-face", "shot-cheer", "shot-lean", "shot-close"].map((name) => asset(name));
widget("slideshow", [13, y + 168, 474, 316], { ...WIDGET_STYLE, borderRadius: 8, media: { ...DEFAULT_MEDIA, images: ALBUM, interval: 3 } });
widget("album", [13, y + 496, 288, 66], { ...WIDGET_STYLE, borderRadius: 6, media: { ...DEFAULT_MEDIA, images: ALBUM, columns: 4 } });
photo(asset("shot-floor"), [0, y + 604, 500, 745], "fadeIn", 0);
fade("top", [0, y + 602, 500, 170]);
fade("bottom", [0, y + 1200, 500, 150]);
const HEIGHT = y + 1400;

export const wayHomeTemplate: Template = {
  id: "way-home",
  name: "Đường về nhà",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W025",
  tier: "FREE",
  description:
    "Thiệp vui tươi với ảnh studio xám: hai thẻ mời đỏ rượu cho hai nhà, con đường vẽ tay có xe hoa nối nhà trai với nhà gái, nút chỉ đường riêng, lịch, đếm ngược, album và QR mừng cưới.",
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
