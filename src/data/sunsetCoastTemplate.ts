/**
 * Mẫu "Hoàng hôn biển" — bìa là một tấm ảnh lớn dưới trời chiều, phần dưới nền trắng thoáng như tạp chí ảnh:
 * lời mời Việt – Anh, chữ song hỷ đỏ xen giữa, ảnh tràn viền và tờ lịch viền đỏ.
 *
 * Ảnh trong public/assets/images/templates/sunset-coast: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/sunset-coast/${name}.${ext}`;

// Bảng màu chung
const BLACK = "#000000";
const RED = "#9d0000";
const PEARL = "#f0eded";

// Font chung
const THIN = "FTV VIP Signora";
const SANS = "Quicksand";
const PLAIN = "Arial";

const WEDDING_DATE = "2027-09-25T17:00";
const VENUE = "Số 52 Đường Võ Nguyên Giáp, Đà Nẵng";
const { elements, text, photo, shape, widget } = createBuilder("snc", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const english = (content: string, box: Box, size = 21, style: Partial<TextStyle> = {}) => say(content, box, size, { font: SANS, spacing: 1, ...style });
const cover = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: PLAIN, color: PEARL, ...style });
const shot = (file: string, box: Box, animation: Parameters<typeof photo>[2] = "slideUp", delay = 0, extra: Partial<ImageElement> = {}) =>
  photo(asset(file), box, animation, delay, extra);
const vector = (file: string, box: Box, alt: string, animation: Parameters<typeof photo>[2] = "zoom") =>
  photo(asset(file, "svg"), box, animation, 0, { alt, objectFit: "fill" });
const blessing = (left: number, top: number, size = 54) => vector("song-hy", [left, top, size, size], "Chữ song hỷ");
/** Hai ảnh đứng cạnh nhau. */
const pair = (left: string, right: string, top: number, [x1, x2, width, height]: [number, number, number, number]) => {
  shot(left, [x1, top, width, height], "slideRight");
  shot(right, [x2, top, width, height], "slideLeft");
};

const WIDGET_STYLE = {
  color: "#333333",
  accentColor: RED,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: PLAIN,
};

// ===========================================================================
// 1. Bìa ảnh lớn
// ===========================================================================
shot("shot-cover", [0, 0, 500, 750], "fadeIn");
vector("fade-dark", [0, 330, 500, 420], "Vệt tối", "fadeIn");
cover("CHÀO MỪNG ĐẾN LỄ CƯỚI", [10, 20, 480, 26], 19, { spacing: 1 });
cover("WEDDING INVITATION", [10, 590, 480, 30], 23, { spacing: 4 });
cover("Nhật Minh & Khánh Vy", [10, 636, 480, 32], 25, { spacing: 1, bind: "{tên gọi chú rể} & {tên gọi cô dâu}" });
cover("25.09.2027", [10, 678, 480, 26], 19, { spacing: 2, bind: "{ngày cưới}" });

// ===========================================================================
// 2. Lời mời Việt – Anh
// ===========================================================================
say("/", [84, 782, 333, 28], 23, { font: PLAIN });
say("Nhật Minh & Khánh Vy", [40, 823, 420, 32], 24, { font: PLAIN, bold: true, spacing: 1, bind: "{tên gọi chú rể} & {tên gọi cô dâu}" });
say("Cùng ba mẹ hai bên", [50, 884, 400, 32], 26);
english("Together with our parents", [50, 917, 400, 28]);
say("Trân trọng mời bạn", [50, 974, 400, 32], 26);
english("We sincerely invite you", [50, 1007, 400, 28]);
say("Đến dự tiệc cưới bên biển", [50, 1066, 400, 32], 26);
english("To our wedding by the sea", [50, 1099, 400, 28]);
vector("heart", [234, 1158, 33, 29], "Trái tim");
say("Thứ Bảy, 25.09.2027", [50, 1206, 400, 32], 26, { bold: true, bind: "{thứ}, {ngày cưới}" });
say("Tức ngày 25 tháng 8 năm Đinh Mùi", [40, 1254, 420, 32], 25, { bold: true, bind: "{âm lịch}" });
say("tại Khách sạn Sóng Chiều", [50, 1300, 400, 32], 25, { bold: true });

// ===========================================================================
// 3. Ảnh và những dòng tự tình
// ===========================================================================
shot("shot-palm", [41, 1410, 417, 557]);
blessing(404, 1987);
say(
  "Hôm nay là một ngày bình thường,\nbiển vẫn xanh, gió vẫn mặn.\nChỉ khác là từ hôm nay\nem được gọi anh là chồng.",
  [27, 2080, 432, 124],
  22,
  { align: "right" },
);
say("CHIỀU HÔM ẤY\nBÊN BỜ BIỂN", [38, 2262, 300, 66], 22, { font: "Playfair Display", align: "left", spacing: 2 });
shot("shot-hug", [67, 2362, 365, 274]);
say(
  "Lần đầu mình đi biển cùng nhau,\nanh quên mang dép, em quên mang nón.\nHai đứa đứng cười giữa đường,\nnắng xuống lúc nào không hay.",
  [55, 2686, 420, 152],
  22,
  { align: "left" },
);
english("You make my heart smile", [62, 2906, 382, 32], 19, { align: "right" });
shot("shot-backlight", [54, 2965, 390, 521]);
pair("shot-pull", "shot-nose", 3498, [56, 257, 187, 250]);
say("Đường ven biển dài mười mấy cây số,\nmình đi bộ hết cả buổi chiều.\nAnh nói mỏi chân,\nmà vẫn không chịu buông tay em.", [30, 3775, 440, 136], 23);
english("To the moon and back", [83, 3932, 398, 32], 19, { align: "right" });
shot("shot-road", [0, 3976, 500, 375], "fadeIn");
blessing(223, 4376);
say("Sóng có lúc êm, có lúc dữ,\nmình cứ nắm tay là qua.", [30, 4446, 440, 72], 23);
english("Life is short, love is long", [18, 4536, 410, 32], 19, { align: "left" });
pair("shot-wall", "shot-walk", 4586, [47, 256, 197, 262]);
say("Mới cưới", [284, 4864, 170, 36], 23, { font: "Playfair Display", align: "right", spacing: 1 });
say(
  "Em thích dậy sớm, anh thích ngủ nướng.\nEm mê bún cá, anh chỉ ăn cơm.\nVậy mà ở với nhau lại vừa.",
  [22, 4918, 450, 103],
  22,
  { align: "left" },
);
english("You complete me", [72, 5070, 410, 32], 19, { align: "right" });
shot("shot-sunlight", [0, 5117, 500, 668], "fadeIn");
shot("shot-hands", [0, 5785, 500, 375], "fadeIn");
blessing(225, 6184, 50);
say("Anh hỏi em có muốn về chung nhà không,\nem gật đầu trước khi anh hỏi xong.", [20, 6258, 460, 72], 22);
pair("shot-sand", "shot-back", 6371, [52, 257, 191, 255]);

// ===========================================================================
// 4. Thời gian, tờ lịch viền đỏ
// ===========================================================================
say("Thời gian\n/", [100, 6680, 300, 72], 26, { font: SANS });
say("Thứ Bảy, 25.09.2027", [50, 6770, 400, 32], 25, { bind: "{thứ}, {ngày cưới}" });
say("Đón khách lúc 17:00", [50, 6804, 400, 32], 25, { bind: "Đón khách lúc {giờ}" });
shape("rectangle", [81, 6854, 338, 326], { fill: WHITE, stroke: RED, strokeWidth: 2 }, "fadeIn", 0);
[6910, 7084].forEach((top) => text("", [75, top, 12, 38], { font: PLAIN, size: 10, bg: RED, radius: 6 }, "fadeIn", 0));
say("9", [105, 6871, 100, 32], 24, { font: PLAIN, color: RED, align: "left", bind: "{tháng}" });
say("2027", [295, 6871, 100, 32], 24, { font: PLAIN, color: RED, align: "right", bind: "{năm}" });
text("", [103, 6922, 294, 28], { font: PLAIN, size: 10, bg: RED, radius: 10 }, "fadeIn", 0);
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [103 + i * 42, 6922, 42, 28], 14, { font: PLAIN, color: WHITE }));
widget("calendar", [93, 6948, 314, 222], { ...WIDGET_STYLE, color: "#555555", accentColor: "#d8232a", calendarHeader: false, dayMarker: "heart" });

// ===========================================================================
// 5. Địa điểm, xác nhận tham dự
// ===========================================================================
shot("shot-wrap", [41, 7220, 424, 565]);
widget("map", [91, 7640, 318, 226], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 6,
  map: { address: VENUE, placeName: "Khách sạn Sóng Chiều", buttonText: "Xem bản đồ" },
});
say("Địa điểm\n/", [100, 7890, 300, 72], 26, { font: SANS });
say(VENUE, [20, 7976, 460, 34], 26);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: RED, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
shape("rectangle", [92, 8046, 316, rsvpHeight + 32], { fill: WHITE, stroke: "transparent", strokeWidth: 0, shadow: { enabled: true, x: 0, y: 1, blur: 8, color: "rgba(0,0,0,0.22)" } }, "slideUp", 0);
widget("rsvp", [100, 8062, 300, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });

// ===========================================================================
// 6. Lời kết
// ===========================================================================
const y = 8046 + rsvpHeight + 32 + 56;
blessing(222, y, 56);
say(
  "Tiệc nhỏ thôi, bàn kê gần sóng,\nđèn vàng, vài món quê nhà.\nBạn cứ mặc đồ thoải mái,\nmang thêm áo khoác mỏng\nvì chiều biển nhiều gió.",
  [40, y + 74, 420, 160],
  24,
);
pair("shot-hug", "shot-road", y + 272, [0, 250, 250, 206]);
shot("shot-wall", [0, y + 478, 500, 667], "fadeIn");
say("Cảm ơn bạn đã đọc đến đây.\nChúng mình đợi bạn ở biển,\nlúc mặt trời vừa xuống.", [40, y + 1182, 420, 102], 24);
blessing(222, y + 1312, 56);
say("25.09.2027", [40, y + 1392, 420, 34], 27, { bind: "{ngày cưới}" });
say("hẹn gặp bạn ở đám cưới nhé", [40, y + 1430, 420, 34], 26);

export const sunsetCoastTemplate: Template = {
  id: "sunset-coast",
  name: "Hoàng hôn biển",
  thumbnail: asset("front"),
  category: "wedding",
  accent: RED,
  code: "W032",
  tier: "FREE",
  description:
    "Thiệp nền trắng như tạp chí ảnh, bìa là một tấm ảnh lớn bên biển lúc chiều xuống: lời mời Việt – Anh, chữ song hỷ đỏ, ảnh tràn viền xen lời tự tình, lịch viền đỏ, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: y + 1520,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
