/**
 * Mẫu "Nắng be" — nền trắng, ảnh studio ánh nắng xiên đặt trên các mảng màu be lệch khung,
 * ảnh bìa hình vòm, vòng tròn be sau tựa đề, lịch và đếm ngược cùng tông.
 *
 * Ảnh trong public/assets/images/templates/beige-light: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/beige-light/${name}.${ext}`;

// Bảng màu chung
const BEIGE = "#b8afa0";
const BLACK = "#000000";

// Font chung
const THIN = "FTV VIP Signora";
const WIDE = "Mallong";

const WEDDING_DATE = "2027-10-16T11:30";
const VENUE = "Số 27 Đường Trần Phú, Đà Lạt, Lâm Đồng";
const { elements, text, photo, shape, widget } = createBuilder("bel", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BLACK, shadow: false, spacing: size > 20 ? 0.8 : 0, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const block = (box: Box, color = BEIGE) => shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const dot = (x: number, y: number, d: number) => text("", [x, y, d, d], { font: "Arial", size: 10, bg: BEIGE, radius: d / 2 }, "zoom", 0);
/** Tựa đề giữa hai gạch chéo, có vòng tròn be phía sau (góc trên trái và đường kính). */
const heading = (box: Box, [x, y, d]: [number, number, number], size = 22, align: TextStyle["align"] = "center") => {
  dot(x, y, d);
  say("/ Chuyện của hai đứa mình /", box, size, { font: WIDE, align }, 0.1);
};

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: BEIGE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: ảnh hình vòm trên nền be
// ===========================================================================
block([0, 0, 500, 500]);
photo(asset("shot-hero"), [185, 63, 259, 388], "fadeIn", 0, { borderRadius: arch(259) });
block([166, 192, 1, 226], WHITE);
block([166, 418, 19, 19], "#faf8f5");
say("WEDDING", [28, 158, 262, 62], 38, { font: WIDE, spacing: 5, align: "left" }, 0.1);
say("WEDDING", [30, 158, 262, 62], 38, { font: WIDE, spacing: 5, align: "left", color: "#ebdede" }, 0.1);
say("Ngày nắng đẹp, mình về chung lối,\nTay đan tay, chẳng vội điều chi", [2, 443, 182, 38], 15, { color: WHITE });

// ===========================================================================
// 2. Chuyện hai đứa
// ===========================================================================
say(
  "Hôm ấy trời đang mưa lất phất,\nanh nghiêng dù che nửa vai em.\nMột đoạn đường ngắn thôi mà nhớ,\nnhớ đến tận bây giờ chưa quên.",
  [34, 536, 432, 116],
  24,
);
heading([40, 692, 420, 45], [89, 674, 63], 26);
photo(asset("shot-laugh"), [58, 754, 384, 254], "slideUp", 0);
block([58, 1029, 141, 165]);
photo(asset("shot-hug"), [78, 1049, 165, 210], "slideRight", 0);
photo(asset("shot-hero"), [273, 1040, 169, 253], "slideLeft", 0.1);
say("16/10/2027", [97, 1290, 190, 30], 22, { font: "FTV VIP Soul Note Display", align: "left", bind: "{ngày}/{tháng}/{năm}" });
say("/", [104, 1322, 60, 28], 22, { font: "Arial", align: "left" });
say("Gặp nhau một lần,\nthương nhau cả đời", [97, 1353, 300, 60], 22, { align: "left" });
block([152, 1460, 1, 131], BLACK);
say("Sáng cà phê hai ly nóng hổi,\nchiều ra chợ, em nấu món canh.\nNgày bình thường mà vui đến lạ,\nvì lúc nào cũng có em, có anh.", [168, 1466, 322, 120], 22, { align: "left" });
heading([40, 1731, 420, 34], [324, 1694, 63]);
say("Em bảo thích nhà nhiều cửa sổ,\nanh gật đầu, vẽ nắng vào trong.", [40, 1664, 420, 60], 22);

// ===========================================================================
// 3. Cô dâu, chú rể
// ===========================================================================
block([58, 1798, 145, 175]);
photo(asset("shot-bride"), [78, 1817, 158, 200], "slideRight", 0);
block([291, 1808, 175, 175]);
photo(asset("shot-groom"), [283, 1838, 171, 230], "slideLeft", 0);
say("BRIDE", [71, 2028, 170, 36], 21, { font: WIDE, align: "left" });
say("Nguyễn Tường Vy", [71, 2068, 205, 32], 22, { align: "left", bind: "{cô dâu}" });
say("GROOM", [291, 2084, 170, 36], 21, { font: "FTV VIP Soul Note Display", align: "left" });
say("Lương Đức Anh", [291, 2126, 200, 32], 22, { align: "left", bind: "{chú rể}" });
const call = (label: string, left: number, top: number, phone: string) =>
  widget("call", [left, top, 128, 36], { ...WIDGET_STYLE, color: WHITE, accentColor: BLACK, borderRadius: 9, button: { label, phone, eventTitle: "" } });
call("Gọi cô dâu", 67, 2111, "0900000001");
call("Gọi chú rể", 291, 2171, "0900000002");

// ===========================================================================
// 4. Ảnh ngang, thơ lệch phải
// ===========================================================================
block([99, 2300, 369, 255]);
photo(asset("shot-side"), [50, 2273, 394, 260], "slideUp", 0);
block([122, 2723, 1, 130], BLACK);
say(
  "Cảm ơn em đã ngồi yên lắng nghe\nnhững chuyện anh kể đi kể lại,\ncảm ơn anh những tối mưa dài\nchạy xe qua chỉ để đưa hộp cháo.\nMai này nhà có thêm tiếng ồn,\nmình vẫn nắm tay nhau như thế.",
  [70, 2585, 402, 202],
  22,
  { align: "right" },
);
heading([50, 2906, 400, 37], [128, 2882, 49]);
say("Có nhau, nhà nhỏ cũng đủ vui", [50, 2868, 400, 37], 22, { font: WIDE });
block([71, 2982, 402, 297]);
photo(asset("shot-apart"), [24, 2970, 436, 295], "slideUp", 0);
photo(asset("shot-hug"), [24, 3297, 236, 262], "slideRight", 0);
photo(asset("shot-dream"), [274, 3323, 199, 284], "slideLeft", 0.1);
say("Mùa hoa đầu tiên mình hẹn hò,\nanh đến muộn, em không hề giận.\nMùa hoa này anh đến thật sớm,\nđể đón em về với nhà anh.", [70, 3650, 402, 144], 23, { align: "right" });
say("Rồi mình sẽ có một khu vườn,\ntrồng cây hồng, cây chanh, cây ớt.\nChiều tưới cây, nghe con cười nói,\nthấy đời mình như vậy là vui.", [70, 3830, 402, 144], 23, { align: "right" });

// ===========================================================================
// 5. Lịch và đếm ngược
// ===========================================================================
widget("countdown", [43, 4024, 71, 280], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "column" });
text("", [130, 4023, 300, 280], { font: "Arial", size: 10, bg: WHITE, outline: { width: 1, color: BEIGE } }, "fadeIn", 0);
block([130, 4041, 300, 42]);
say("10.2027", [160, 4041, 240, 42], 29, { font: "Arial", color: WHITE, align: "left", bind: "{tháng}.{năm}" });
say("2027", [130, 4132, 300, 120], 100, { font: "Arial", color: "#f3f1ee", bind: "{năm}" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [146 + i * 38.3, 4093, 38.3, 28], 14, { font: "Arial" }));
widget("calendar", [136, 4114, 288, 186], { ...WIDGET_STYLE, accentColor: "#e3343f", calendarHeader: false, dayMarker: "heart" });
say("Thứ Bảy ngày 16 tháng 10 năm 2027", [60, 4333, 420, 30], 22, { bind: "{Thứ} ngày {ngày} tháng {tháng} năm {năm}" });
say("Ngày 17 tháng 9 âm lịch, 11:30", [60, 4366, 420, 30], 22);

// ===========================================================================
// 6. Ba ảnh, bản đồ
// ===========================================================================
heading([57, 4536, 420, 34], [219, 4501, 61], 22, "left");
say("Đời người có mấy mươi mùa nắng,\nxin dành hết để ở bên nhau.", [61, 4470, 408, 61], 22, { align: "left" });
photo(asset("shot-bouquet"), [25, 4682, 249, 370], "slideRight", 0);
photo(asset("shot-side"), [291, 4618, 184, 238], "slideLeft", 0);
block([281, 5062, 205, 43]);
photo(asset("shot-laugh"), [291, 4868, 184, 225], "slideLeft", 0.1);
say("Tháng Mười trời xanh và gió nhẹ,\nmời bạn lên phố núi chung vui.", [40, 5126, 420, 64], 22);
block([56, 5313, 387, 152]);
widget("map", [78, 5215, 344, 223], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 0,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: "Nhà hàng Đồi Nắng", buttonText: "Xem bản đồ" },
});
say(VENUE, [20, 5480, 460, 32], 22, { bind: "{địa chỉ lễ 1}" });

// ===========================================================================
// 7. Xác nhận tham dự, lời cảm ơn
// ===========================================================================
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: BEIGE, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
widget("rsvp", [97, 5560, 306, rsvpHeight], { ...WIDGET_STYLE, backgroundColor: WHITE, borderRadius: 6, shadow: true, rsvp: RSVP });
const y = 5560 + rsvpHeight + 64;
say("Thank you", [60, y, 380, 100], 64, { font: "FTV Carlytte" });
const HEIGHT = y + 160;

export const beigeLightTemplate: Template = {
  id: "beige-light",
  name: "Nắng be",
  thumbnail: asset("front"),
  category: "wedding",
  accent: BEIGE,
  code: "W028",
  tier: "FREE",
  description:
    "Thiệp nền trắng với các mảng màu be đặt lệch sau ảnh: ảnh bìa hình vòm, thơ nét mảnh, ảnh cô dâu chú rể có nút gọi, lịch, đếm ngược dọc, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-30",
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
