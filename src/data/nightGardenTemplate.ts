/**
 * Mẫu "Đêm trong vườn" — nền trắng, ảnh tiệc vườn chụp đèn chớp, chữ hồng cánh sen, hoa hồng vẽ một nét,
 * ảnh thuở nhỏ, hai pha trăng và lịch in thẳng lên ảnh.
 *
 * Ảnh trong public/assets/images/templates/night-garden: nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/night-garden/${name}.${ext}`;

// Bảng màu chung
const PINK = "#e8307a";
const BLACK = "#0d0d0d";

// Font chung
const TITLE = "Mallong";
const THIN = "FTV VIP Signora";
const PEN = "Pecita";
const SCRIPT = "FTV Carlytte";

const WEDDING_DATE = "2027-12-05T18:00";
const VENUE = "Số 27 Đường Hoàng Hoa Thám, Đà Lạt";
const HALL = "Vườn Tiệc Đồi Thông";
const { elements, text, photo, widget } = createBuilder("nig", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const pen = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) => say(content, box, size, { font: PEN, ...style }, delay);
const heading = (content: string, top: number, roseLeft: number, left: number) => {
  photo(asset("rose-line", "svg"), [roseLeft, top, 45, 80], "zoom", 0, { alt: "Hoa hồng vẽ một nét", objectFit: "contain" });
  say(content, [left, top + 18, 215, 50], 43, { font: SCRIPT, align: "left" }, 0.2);
};

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: PINK,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 843], "fadeIn", 0);
say("05", [118, 408, 109, 78], 64, { font: "Montserrat", color: WHITE, italic: true, shadow: true, bind: "{ngày}" }, 0.2);
say("12", [226, 398, 109, 78], 64, { font: "Montserrat", color: WHITE, italic: true, shadow: true, bind: "{tháng}" }, 0.3);
say("LỄ CƯỚI CỦA CHÚNG TỚ", [17, 508, 466, 73], 43, { font: TITLE, color: PINK, bold: true }, 0.2);
pen("our love", [130, 590, 230, 56], 45, { color: WHITE, spacing: 3, bold: true, shadow: true }, 0.4);
say("Quốc Khánh", [13, 747, 160, 38], 34, { color: PINK, bind: "{chú rể}" }, 0.2);
say("Chú Rể", [13, 791, 160, 31], 26, { color: WHITE, shadow: true }, 0.2);
say("Thùy Linh", [305, 747, 160, 38], 34, { color: PINK, bind: "{cô dâu}" }, 0.3);
say("Cô Dâu", [305, 791, 160, 31], 26, { color: WHITE, shadow: true }, 0.3);

// ===========================================================================
// 2. Đếm ngược trong thẻ xám, lời chào viết tay
// ===========================================================================
text("", [37, 884, 426, 122], { font: "Arial", size: 10, bg: "#f3f3f3", radius: 16 }, "fadeIn", 0);
say("Còn bao lâu nữa", [57, 893, 386, 28], 20, {});
widget("countdown", [77, 922, 346, 74], { ...WIDGET_STYLE, accentColor: WHITE, countdownStyle: "small" });
pen("Thư mời cưới", [111, 1028, 276, 52], 38);
pen("welcome to our wedding", [80, 1088, 340, 34], 22, { spacing: 2 }, 0.2);
photo(asset("shot-toast"), [30, 1166, 443, 607], "fadeIn", 0);

// ===========================================================================
// 3. Định mệnh: ảnh thuở nhỏ, hai pha trăng
// ===========================================================================
heading("Định Mệnh", 1792, 158, 214);
const child = (name: string, alt: string, left: number, top: number, birthday: string, delay: number) => {
  // Vành hồng lệch xuống dưới, ló ra như trăng khuyết
  text("", [left, top + 4, 158, 158], { font: "Arial", size: 10, bg: PINK, radius: 79 }, "zoom", delay);
  photo(asset(name), [left, top, 158, 158], "zoom", delay, { alt, borderRadius: round(79) });
  say(birthday, [left - 5, top + 168, 168, 22], 17, { font: "Quicksand" });
};
child("child-groom", "Chú rể thuở nhỏ", 39, 1905, "20.11.1998", 0);
child("child-bride", "Cô dâu thuở nhỏ", 306, 1905, "05.08.2000", 0.1);
say("Quốc Khánh & Thùy Linh", [90, 2117, 320, 34], 26, { bind: "{chú rể} & {cô dâu}" });
photo(asset("moon"), [23, 2181, 450, 293], "fadeIn", 0, { alt: "Hai pha trăng" });
say("Hai đứa sinh cách nhau hai mùa trăng\nLớn lên ở hai đầu con dốc nhỏ\nMột chiều mưa cùng đứng chờ xe đò\nThành ra quen, rồi thành ra thương", [10, 2529, 480, 145], 24);

// ===========================================================================
// 4. Tương phùng: tháp ly, hai chân dung
// ===========================================================================
heading("Tương Phùng", 2702, 122, 180);
photo(asset("shot-tower"), [15, 2807, 468, 299], "fadeIn", 0);
photo(asset("shot-bride"), [15, 3114, 227, 313], "slideRight", 0);
photo(asset("shot-groom"), [250, 3114, 233, 313], "slideLeft", 0);
say("Rót đầy ly này cho ngày đã cũ,\nLy kế bên để dành những ngày sau.", [8, 3470, 480, 72], 24);
photo(asset("shot-garden"), [15, 3590, 468, 630], "fadeIn", 0);
say("Vườn khuya còn sáng một dãy đèn,\nAnh còn đứng đó, em còn cười.", [10, 4263, 480, 72], 24);
photo(asset("shot-pour"), [15, 4376, 468, 271], "slideRight", 0);
photo(asset("shot-laugh"), [15, 4654, 468, 281], "slideLeft", 0);
say("Có hôm giận nhau chẳng ai nói trước\nCơm vẫn hai phần, đèn vẫn để chờ\nBốn mùa đi qua căn bếp nho nhỏ\nThương nhau từ những chuyện chẳng ngờ", [8, 4985, 480, 145], 24);

// ===========================================================================
// 5. Lịch in trên ảnh
// ===========================================================================
say("/ It's romantic to meet you /", [40, 5190, 420, 36], 26);
photo(asset("shot-night"), [18, 5239, 467, 623], "fadeIn", 0);
widget("calendar", [22, 5552, 300, 300], { ...WIDGET_STYLE, color: WHITE, accentColor: "#e0242f", calendarHeader: false, dayMarker: "brush" });

// ===========================================================================
// 6. Thời gian, địa điểm
// ===========================================================================
say("Thời gian | Time", [120, 5887, 260, 34], 26);
say("Chủ Nhật ngày 05 tháng 12 năm 2027\nNgày 8 tháng 11 năm Đinh Mùi, 18:00", [30, 5932, 440, 62], 24, { bind: "{Thứ} ngày {ngày} tháng {tháng} năm {năm}\n{âm lịch}, {giờ}" });
pen("we got married", [232, 6018, 262, 50], 30, { spacing: 2 }, 0.2);
say("Address | Địa điểm", [100, 6117, 300, 34], 26);
widget("map", [70, 6160, 360, 220], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 18,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: HALL, buttonText: "Chỉ đường" },
});
say(HALL, [50, 6404, 400, 34], 26, { bind: "{địa điểm lễ 1}" });
say(VENUE, [40, 6438, 420, 26], 14, { font: "Quicksand", bind: "{địa chỉ lễ 1}" });

// ===========================================================================
// 7. Xác nhận tham dự, lời cảm ơn
// ===========================================================================
let y = 6490;
widget("rsvp", [92, y, 316, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 10,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: PINK, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 60;
say("Tối ấy vườn thắp đèn từ sớm,\nCó rượu, có nhạc, có bạn bè.\nThiếu một người là thấy vắng hẳn,\nNên bạn nhớ đến với tụi mình nghe.", [10, y, 480, 145], 24);
y += 195;
photo(asset("couple-mini"), [190, y, 120, 130], "zoom", 0, { alt: "Cô dâu chú rể vẽ tay", objectFit: "contain" });
pen("Thanks", [120, y + 142, 260, 76], 58, { spacing: 4, bold: true }, 0.2);
y += 240;

const HEIGHT = y;

export const nightGardenTemplate: Template = {
  id: "night-garden",
  name: "Đêm trong vườn",
  thumbnail: asset("front"),
  category: "wedding",
  accent: PINK,
  code: "W020",
  tier: "FREE",
  description:
    "Thiệp nền trắng kiểu ảnh phim: tiệc vườn với tháp ly sâm panh, chữ hồng cánh sen, hoa hồng vẽ một nét, ảnh thuở nhỏ của hai người, hai pha trăng và lịch in thẳng lên ảnh.",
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
