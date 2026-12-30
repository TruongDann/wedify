/**
 * Mẫu "Gấu nâu" — thiệp thôi nôi nền kem đốm xanh nhạt: gấu nâu ôm bánh kem cạnh số 1, dây cờ,
 * thư của bé trong khung trắng, ảnh khung nâu bo góc và bảng lịch hình mây treo trên móc gấu.
 *
 * Ảnh trong public/assets/images/templates/brown-bear: em bé là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, onCircle, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/brown-bear/${name}.${ext}`;

// Bảng màu chung
const BROWN = "#915849";
const GOLD = "#d9a441";
const BLACK = "#000000";

// Font chung
const THIN = "FTV VIP Signora";

const PARTY_DATE = "2027-05-16T10:00";
const VENUE = "Số 9 Đường Bạch Đằng, Hải Châu, Đà Nẵng";
const { elements, text, photo, widget } = createBuilder("brb", PARTY_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BROWN, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const baby = (file: string, box: Box, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "slideUp") =>
  photo(asset(file), box, animation, 0, { alt: "Ảnh sinh nhật", ...extra });
/** Ảnh khung nâu bo góc: viền vẽ giữa mép ảnh, nửa ngoài bị bo góc cắt đi nên viền 14 chỉ hiện 7. */
const framed = (file: string, frame: Box, animation?: Parameters<typeof photo>[2]) =>
  baby(file, frame, { borderRadius: round(13), border: { width: 14, color: BROWN, style: "solid", position: "all" } }, animation);
const draw = (file: string, box: Box, alt: string, animation: Parameters<typeof photo>[2] = "zoom", extra: Partial<ImageElement> = {}) =>
  photo(asset(file), box, animation, 0.1, { alt, objectFit: "contain", ...extra });
const vector = (file: string, box: Box, alt: string) => photo(asset(file, "svg"), box, "fadeIn", 0, { alt, objectFit: "fill" });

const WIDGET_STYLE = {
  color: BROWN,
  accentColor: BROWN,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: dây cờ, gấu nâu và số 1
// ===========================================================================
draw("bunting", [4, 30, 492, 77], "Dây cờ sinh nhật", "slideDown");
say("BỮA TIỆC SINH NHẬT ĐẦU TIÊN", [20, 141, 460, 50], 37, { bold: true });
draw("bear-one", [72, 206, 356, 495], "Gấu nâu và số 1", "zoom");
say("Bé Gạo", [100, 723, 300, 40], 30);
say("Lê Bảo Anh", [100, 768, 300, 40], 30, { bold: true });
say("16 - 05 - 2027", [100, 814, 300, 32], 23);

// ===========================================================================
// 2. Thư của bé
// ===========================================================================
text("", [46, 885, 405, 716], { font: "Arial", size: 10, bg: WHITE, radius: 12, outline: { width: 2, color: BROWN } }, "fadeIn", 0);
baby("shot-face", [153, 939, 188, 188], { borderRadius: round(94) }, "zoom");
draw("bear-ears", [132, 911, 230, 226], "Khung tai gấu", "zoom", { objectFit: "fill" });
say(
  "Con chào cô chú, anh chị ạ,\ncon là bé Gạo đây!\nCon vừa tròn một tuổi rồi đó.\nCon mời cả nhà đến ăn bánh kem,\nxem con bốc đồ chơi nha!",
  [56, 1168, 386, 162],
  22,
  { spacing: 0.5 },
);
vector("icon-cake", [226, 1342, 48, 48], "Bánh sinh nhật");
say("10:00 ngày 16/05/2027", [70, 1402, 360, 30], 22);
say("Ngày 11 tháng 4 âm lịch", [70, 1431, 360, 30], 22);
vector("icon-car", [221, 1472, 58, 40], "Ô tô");
say(VENUE, [54, 1528, 390, 30], 21);
draw("popper", [-8, 1500, 140, 140, -14], "Pháo giấy", "slideRight");
draw("popper", [368, 1500, 140, 140, 14], "Pháo giấy", "slideLeft", { flipX: true });

// ===========================================================================
// 3. Ảnh khung nâu
// ===========================================================================
draw("bear-heart", [296, 1690, 136, 155, 9], "Gấu ôm trái tim");
framed("shot-sit", [32, 1799, 217, 218], "slideRight");
framed("shot-glance", [254, 1864, 218, 217], "slideLeft");
say("Con đến, nhà mình thêm nắng ấm,\nthêm tiếng cười giòn mỗi sớm mai", [30, 2138, 442, 68], 25, { align: "right", spacing: 0.5 });
framed("shot-teddy", [28, 2274, 443, 303], "slideUp");
draw("bear-wave", [72, 2704, 170, 257, -14], "Gấu vẫy tay", "slideRight");
framed("shot-mug", [224, 2616, 247, 306], "slideLeft");
say(
  "Chúc con ăn no rồi ngủ ngon,\nbước đi vững, ngã thì đứng dậy.\nLớn lên con cứ là con thôi,\nba mẹ lúc nào cũng ở đây.",
  [30, 2968, 440, 128],
  24,
  { color: BLACK, spacing: 0.5 },
);

// ===========================================================================
// 4. Bảng lịch hình mây, đếm ngược
// ===========================================================================
vector("board", [7, 3135, 485, 560], "Bảng mây treo móc gấu");
text("", [125, 3368, 270, 37], { font: "Arial", size: 10, bg: BROWN }, "fadeIn", 0);
say("5.2027", [152, 3368, 220, 37], 29, { font: "Arial", color: WHITE, align: "left" });
say("2027", [125, 3440, 270, 126], 100, { font: "Arial", color: "#f1e7e4" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [138 + i * 34.9, 3414, 34.9, 28], 14, { font: "Arial", color: BLACK }));
widget("calendar", [128, 3436, 264, 196], { ...WIDGET_STYLE, color: BLACK, accentColor: "#e3343f", calendarHeader: false, dayMarker: "heart" });
widget("countdown", [96, 3690, 330, 68], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "boxes" });

// ===========================================================================
// 5. Thêm ảnh của bé
// ===========================================================================
draw("bear-head", [234, 3834, 196, 164, 6], "Mặt gấu cười");
framed("shot-wave", [30, 3911, 178, 287], "slideRight");
framed("shot-clap", [224, 4019, 255, 171], "slideLeft");
framed("shot-mug", [37, 4216, 269, 364], "slideRight");
widget("call", [326, 4384, 142, 42], { ...WIDGET_STYLE, color: WHITE, borderRadius: 7, button: { label: "Gọi ba mẹ bé", phone: "0900000001", eventTitle: "" } });
say("Mong con như hạt gạo nho nhỏ,\ntròn trịa, thơm lành, no ấm quanh năm", [8, 4638, 484, 66], 24);
framed("shot-plant", [28, 4764, 435, 292], "slideUp");

// ===========================================================================
// 6. Bản đồ, xác nhận tham dự
// ===========================================================================
text("", [54, 5102, 381, 255], { font: "Arial", size: 10, bg: BROWN, radius: 11 }, "fadeIn", 0);
widget("map", [66, 5114, 357, 231], {
  ...WIDGET_STYLE,
  color: BLACK,
  backgroundColor: WHITE,
  borderRadius: 4,
  map: { address: VENUE, placeName: "Nhà hàng Gạo Nâu", buttonText: "Xem bản đồ" },
});
say(VENUE, [10, 5377, 480, 38], 24);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, messageLabel: "Lời chúc gửi bé", buttonColor: BROWN, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
text("", [90, 5439, 320, rsvpHeight + 32], { font: "Arial", size: 10, bg: WHITE, radius: 6, outline: { width: 1, color: BROWN } }, "fadeIn", 0);
widget("rsvp", [97, 5455, 306, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });

// ===========================================================================
// 7. Hai ảnh tròn, lời chào và chữ chúc mừng
// ===========================================================================
const y = 5439 + rsvpHeight + 32 + 100;
baby("shot-glance", [85, y, 212, 212], { borderRadius: round(106) }, "slideRight");
baby("shot-sit", [240, y + 280, 212, 212], { borderRadius: round(106) }, "slideLeft");
vector("oval", [135, y + 520, 352, 202], "Mảng trắng mềm");
say("Cảm ơn cả nhà đã đến chơi\nvới con trong ngày đầy tuổi.\nCon đợi mọi người đó nha!", [146, y + 568, 330, 102], 23, { spacing: 0.5 });
draw("bear-wave", [44, y + 590, 116, 175], "Gấu vẫy tay", "slideRight");
const happy = onCircle(326, y + 960, 190, 34, 56);
text("HAPPY", happy.box, { font: "Times New Roman", size: 34, color: GOLD, bold: true, spacing: 5, shadow: false, curve: happy.curve }, "zoom", 0);
say("Birthday", [166, y + 770, 320, 104], 64, { font: "FTV Carlytte", color: GOLD, bold: true }, 0.2);

const HEIGHT = y + 960;

export const brownBearTemplate: Template = {
  id: "brown-bear",
  name: "Gấu nâu",
  thumbnail: asset("front"),
  category: "baby",
  accent: BROWN,
  code: "B003",
  tier: "FREE",
  description:
    "Thiệp thôi nôi nền kem đốm xanh nhạt với gấu nâu ôm bánh kem: thư của bé, ảnh khung nâu bo góc, bảng lịch hình mây, đếm ngược, nút gọi ba mẹ, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: "#fffdf1",
    backgroundImage: asset("paper-tall"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
