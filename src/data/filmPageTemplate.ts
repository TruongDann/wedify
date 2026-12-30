/**
 * Mẫu "Trang phim" — nền nâu sô-cô-la, chuyện tình kể như trang giới thiệu một bộ phim: áp phích, điểm, bài hát,
 * nhân vật, ba chương có ảnh, thư gửi khách và phần dặn dò.
 *
 * Ảnh trong public/assets/images/templates/film-page: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay. Điểm và lượt xem là lời đùa của cô dâu chú rể, không phải số liệu.
 */

import type { ImageElement, Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/film-page/${name}.${ext}`;

// Bảng màu chung
const COCOA = "#473529";
const CREAM = "#f7f4f4";
const SAND = "#cebdb5";
const DUST = "#a48a80";
const PEACH = "#fdbd9c";
const CLAY = "#7c5039";
const NIGHT = "#1f110d";
const STONE = "#75655a";

// Font chung
const THIN = "FTV VIP Signora";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-10-09T11:00";
const VENUE = "Số 36 Đường Yersin, Đà Lạt";
const { elements, text, photo, shape, widget } = createBuilder("flm", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: SAND, align: "left", shadow: false, spacing: 0.4, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const shot = (file: string, box: Box, animation: Parameters<typeof photo>[2] = "slideUp", delay = 0, extra: Partial<ImageElement> = {}) =>
  photo(asset(file), box, animation, delay, extra);
const vector = (file: string, box: Box, alt: string, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "fadeIn") =>
  photo(asset(file, "svg"), box, animation, 0, { alt, objectFit: "fill", ...extra });
const block = (box: Box, color: string, opacity = 1) => shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0, opacity }, "fadeIn", 0);
const card = (box: Box, color: string, radius: number) => text("", box, { font: SANS, size: 10, bg: color, radius }, "fadeIn", 0);
/** Ba ô vuông màu xếp dọc hoặc ngang, đánh dấu đầu mỗi phần. */
const dots = (left: number, top: number, { row = false, size = 12, step = 25, colors = [STONE, CLAY, NIGHT] } = {}) =>
  colors.forEach((color, i) => block([left + (row ? i * step : 0), top + (row ? 0 : i * step), size, size], color));

const WIDGET_STYLE = {
  color: "#333333",
  accentColor: CLAY,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Lời chào bên cành hoa vẽ nét
// ===========================================================================
vector("lily-line", [0, 0, 368, 613], "Cành hoa vẽ nét", { opacity: 0.6 });
say("Chào bạn,\nlúc bạn mở tấm thiệp này,\nchúng mình đang ngồi gấp nốt\nmấy hộp kẹo cưới.", [185, 84, 299, 112], 20, { color: CREAM, align: "right" });
say(
  "Thiệp do hai đứa tự tay làm,\nchỗ nào vụng xin bạn cười trừ.\nLướt xuống nhé,\nchúng mình kể bạn nghe\nmột bộ phim có thật.",
  [185, 212, 302, 145],
  20,
  { color: CREAM, align: "right" },
);
say("A & Đ", [176, 372, 190, 58], 46, { font: "FTV Carlytte", color: "#e0e0e0", align: "center", spacing: 0, bind: "{chữ cái cô dâu} & {chữ cái chú rể}" });
say("/", [283, 389, 77, 69, 14], 42, { font: "FTV VIP The Hamstter", color: CREAM, align: "center" });
say("09.10.2027", [310, 424, 156, 25], 21, { color: CREAM, align: "center", bind: "{ngày cưới}" });
vector("scribble", [112, 506, 236, 80], "Nét bút nguệch ngoạc");

// ===========================================================================
// 2. Thẻ phim: áp phích, điểm, bài hát
// ===========================================================================
shot("shot-poster", [13, 642, 156, 251], "slideRight");
say("ngày cưới của chúng mình", [183, 649, 300, 34], 26, { color: CREAM, spacing: 0 });
say("Mình về chung nhà", [183, 684, 300, 30], 24, { font: "Arial", color: CREAM, spacing: 0 });
block([185, 731, 71, 32], "#fcc979");
say("TẬP 1", [185, 731, 71, 32], 19, { font: "Arial", color: "#91611f", align: "center", spacing: 0 });
block([268, 731, 176, 32], "#6d6059");
say("Phim nhà làm", [268, 731, 176, 32], 17, { font: SANS, color: "#e3d1ab", align: "center", spacing: 0 });
say("Tình cảm / Gia đình / 09.10.2027", [183, 787, 310, 26], 21, { color: CREAM, bind: "Tình cảm / Gia đình / {ngày cưới}" });
say("Thời lượng: cả đời", [185, 819, 304, 26], 21, { color: CREAM });
/** Hai nút dẫn xuống form xác nhận tham dự (gắn sau khi có form ở phần 8) */
const REPLIES = ["Sẽ đến", "Rất mong"];
REPLIES.forEach((label, i) => say(label, [185 + i * 157, 850, 136, 36], 20, { color: "#000000", align: "center", spacing: 0, bg: CREAM, radius: 6 }));
vector("icon-want", [193, 858, 24, 22], "Trái tim");
vector("icon-star", [349, 857, 22, 22], "Ngôi sao");

card([24, 933, 452, 149], "#3c2621", 9);
say("Hai nhân vật chính tự chấm", [36, 944, 240, 28], 19, { color: "#d6aa90" });
say("10", [50, 981, 88, 36], 31, { font: "Arial", color: CREAM, align: "center", spacing: 0 });
vector("stars", [52, 1020, 84, 16], "Năm ngôi sao");
vector("rating-bars", [168, 977, 268, 60], "Thang sao");
say("2 người đã xem", [38, 1051, 130, 22], 15, { color: "#c2a69a" });
say("và muốn xem lại cả đời", [166, 1051, 270, 22], 15, { color: "#c2a69a", align: "right" });

card([24, 1119, 452, 117], "#8c847e", 9);
say("Lễ đường", [54, 1141, 215, 34], 25, { font: SANS, color: "#3b2822", spacing: 0 });
say("Bài hát hai đứa hay nghe", [54, 1183, 250, 24], 19, { color: "#f1ece8" });
vector("equalizer", [322, 1199, 30, 22], "Sóng nhạc");
shot("shot-kiss", [373, 1136, 88, 88], "zoom", 0, { borderRadius: round(8) });
dots(38, 1287, { row: true });

// ===========================================================================
// 3. Ảnh lớn và mấy câu thơ
// ===========================================================================
shot("shot-veil", [54, 1360, 395, 555]);
say("Hôm ấy trời có nắng,\nem đứng cạnh cửa sổ.\nAnh bấm máy một lần,\nnhớ hết đời không bỏ.", [55, 1968, 390, 124], 20, { font: SANS, align: "center", spacing: 1 });
say("Ảnh cũ rồi sẽ phai,\nngười trong ảnh thì không.\nTóc em có bạc trắng,\nanh vẫn gọi: em của anh.", [55, 2116, 390, 124], 20, { font: SANS, align: "center", spacing: 1 });

// ===========================================================================
// 4. Nhân vật
// ===========================================================================
/** Ảnh tròn mép tan vào nền: bo tròn ảnh rồi phủ vòng mờ cùng màu nền. */
const portrait = (file: string, [left, top, d]: [number, number, number], animation: Parameters<typeof photo>[2]) => {
  shot(file, [left, top, d, d], animation, 0, { borderRadius: round(d / 2) });
  vector("soft-round", [left - 1, top - 1, d + 2, d + 2], "Viền mờ", {}, animation);
};
portrait("shot-groom", [280, 2329, 204], "slideLeft");
portrait("shot-bride", [28, 2538, 204], "slideRight");
const tag = (content: string, box: Box, style: Partial<TextStyle> = {}) => {
  block(box, PEACH);
  say(content, box, 23, { color: "#7a4a35", bold: true, align: "center", spacing: 0, ...style });
};
tag("Chú rể", [102, 2338, 84, 30]);
say("Hải Đăng", [136, 2384, 160, 30], 25, { color: "#b89578", align: "center", bind: "{tên gọi chú rể}" });
tag("Cô dâu", [236, 2622, 84, 30]);
say("Thu An", [272, 2664, 160, 30], 25, { color: "#b89578", align: "center", bind: "{tên gọi cô dâu}" });
say("Có người đi cùng,\nđường nào cũng thành đường về nhà.", [30, 2808, 440, 62], 20, { font: SANS, align: "center", spacing: 1 });
shot("shot-faces", [32, 2912, 437, 330]);
vector("scribble", [150, 3298, 200, 65], "Nét bút nguệch ngoạc");

// ===========================================================================
// 5. Ba chương
// ===========================================================================
/** Tựa chương: số chương chữ trắng, tên chương trên nhãn đào, ba ô màu ở bên trái hoặc bên phải. */
const chapter = (label: string, name: string, left: number, top: number, dotsLeft: number) => {
  dots(dotsLeft, top - 14, { step: 25.5 });
  say(label, [left, top - 2, 160, 34], 26, { font: SANS, color: CREAM, spacing: 0 });
  tag(name, [left + 112, top + 23, 86, 30]);
};
const motto = (content: string, box: Box, align: TextStyle["align"], line: Box) => {
  block(line, DUST);
  say(content, box, 16, { font: SANS, color: DUST, align, spacing: 1 });
};

chapter("Chương 1", "Gặp gỡ", 164, 3430, 126);
shot("shot-hill-dance", [34, 3532, 167, 254], "slideRight");
shot("shot-hill-roses", [229, 3489, 240, 362], "slideLeft");
motto("Gặp nhau là bắt đầu\nmột câu chuyện dài", [21, 3812, 190, 50], "left", [86, 3798, 128, 1]);
say(
  "21.05.2023\nHôm đó anh đến trễ mười lăm phút,\nem giận, nhưng vẫn ngồi đợi.\nLy trà đá tan gần hết\nanh mới dám xin số điện thoại.\nMay mà em cho đúng số.",
  [32, 3900, 450, 206],
  21,
);
shot("shot-hill-walk", [37, 4140, 423, 286]);

chapter("Chương 2", "Bên nhau", 94, 4585, 330);
shot("shot-near", [37, 4726, 238, 359], "slideRight");
shot("shot-lean", [304, 4761, 161, 237], "slideLeft");
motto("Thương là chờ nhau\nqua những ngày vội", [286, 5028, 194, 50], "right", [304, 5014, 160, 1]);
say(
  "2023 – 2026\nMình đi qua ba mùa mưa, hai lần chuyển trọ,\nvài trận cãi nhau vì ai rửa chén.\nEm biết anh ngủ hay ngáy,\nanh biết em đói là buồn.\nVậy mà vẫn muốn ở cạnh nhau.",
  [34, 5134, 450, 206],
  21,
);
shot("shot-lake", [36, 5374, 428, 295]);

chapter("Chương 3", "Về nhà", 178, 5820, 140);
shot("shot-dusk", [219, 5936, 253, 380], "slideLeft");
shot("shot-sunray", [26, 5970, 167, 245], "slideRight");
motto("Nhà là nơi có người\nđể đèn đợi mình", [20, 6266, 190, 50], "left", [26, 6246, 150, 1]);
say("09.10.2027\nCâu hỏi năm ấy, hôm nay mình trả lời:\ntừ nay về chung một nhà.", [17, 6358, 440, 96], 21, { bind: "{ngày cưới}\nCâu hỏi năm ấy, hôm nay mình trả lời:\ntừ nay về chung một nhà." });
shot("shot-afterglow", [34, 6486, 431, 286]);
vector("scribble", [137, 6828, 236, 80], "Nét bút nguệch ngoạc");

// ===========================================================================
// 6. Thơ và ảnh có khung
// ===========================================================================
const verse = (content: string, top: number, lines: number) => say(content, [10, top, 480, lines * 30.5], 22, { align: "center" });
verse("Ngày mới quen:\nnhắn một câu, xóa đi ba lần.", 6946, 2);
verse("Ngày đang yêu:\nđi đâu cũng thấy thiếu một người,\nvề tới cổng đã nhớ.", 7026, 3);
verse("Ngày cưới:\ncó người giữ chìa khóa,\ncó người nấu cơm.", 7136, 3);
block([47, 7290, 406, 257], "#e6bba2");
block([54, 7297, 392, 243], "#be926d");
shot("shot-tulips", [60, 7303, 380, 231]);

// ===========================================================================
// 7. Thư gửi khách
// ===========================================================================
vector("lily-line", [40, 7566, 470, 783], "Cành hoa vẽ nét", { opacity: 0.35, flipX: true });
dots(52, 7703, { row: true, size: 11, step: 18.5 });
say("Gửi", [37, 7746, 50, 28], 23, { color: CREAM });
say("/", [62, 7745, 49, 56, 10], 38, { font: "FTV VIP The Hamstter", color: CREAM });
say(GUEST_NAME_TOKEN, [86, 7764, 380, 30], 23, { color: CREAM }, 0.1);
say(
  "Chuyện của hai đứa mình\ncó phần của bạn trong đó:\nngười rủ đi cà phê hôm đầu,\nngười chở đi mua nhẫn,\nngười nghe tụi mình than thở\nlúc hai giờ sáng.\nBa mẹ hai bên cùng chúng mình\nxin mời bạn và gia đình\nđến ăn bữa cơm mừng ngày cưới.\nĐến sớm một chút nhé,\nđể còn chụp chung tấm hình.",
  [37, 7826, 420, 371],
  23,
  { color: CREAM },
);
say("Từ", [172, 8258, 60, 28], 23, { color: CREAM, align: "right" });
say("/", [234, 8256, 49, 56, 10], 38, { font: "FTV VIP The Hamstter", color: CREAM });
say("Thu An & Hải Đăng", [256, 8276, 220, 28], 23, { color: CREAM, bind: "{tên gọi cô dâu} & {tên gọi chú rể}" });

block([32, 8401, 436, 337], "#e6bba2");
shot("shot-dance", [32, 8409, 436, 278]);
say("A & Đ  |  09.10.2027", [60, 8694, 380, 36], 19, { font: SANS, color: COCOA, align: "center", bind: "{chữ cái cô dâu} & {chữ cái chú rể}  |  {ngày cưới}" });
dots(237, 8795, { row: true, step: 23, colors: ["#e6bba2", STONE, CLAY] });

// ===========================================================================
// 8. Thời gian, địa điểm, xác nhận tham dự
// ===========================================================================
/** Nhãn đất nung nằm giữa hai góc ngoặc. */
const heading = (label: string, top: number) => {
  vector("bracket", [183, top - 13, 134, 60], "Góc ngoặc");
  block([193, top, 114, 33], CLAY);
  say(label, [193, top, 114, 33], 22, { color: "#e6bca3", align: "center" });
};
heading("Thời gian", 8860);
say("Thứ Bảy, 09.10.2027", [60, 8932, 380, 30], 23, { align: "center", bind: "{thứ}, {ngày cưới}" });
say("Tức ngày 10 tháng 9 năm Đinh Mùi", [40, 8964, 420, 30], 23, { align: "center", bind: "{âm lịch}" });
say("Đón khách từ 11:00", [60, 8996, 380, 30], 23, { align: "center", bind: "Đón khách từ {giờ}" });
heading("Địa điểm", 9076);
card([51, 9176, 401, 312], "#8b8784", 11);
say(VENUE, [60, 9184, 383, 32], 23, { color: CREAM, align: "center" });
widget("map", [63, 9222, 377, 254], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 8,
  map: { address: VENUE, placeName: "Nhà hàng Đồi Thông", buttonText: "Xem bản đồ" },
});
const RSVP = { ...DEFAULT_RSVP_SETTINGS, buttonColor: CLAY, buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
card([71, 9544, 358, rsvpHeight + 40], WHITE, 4);
widget("rsvp", [92, 9564, 316, rsvpHeight], { ...WIDGET_STYLE, shadow: false, rsvp: RSVP });
const formId = elements[elements.length - 1].id;
elements.forEach((el) => {
  const reply = el.type === "text" ? REPLIES.includes(el.content) : el.type === "image" && /icon-(want|star)/.test(el.src);
  if (reply) el.clickAction = { type: "scroll", targetId: formId };
});

// ===========================================================================
// 9. Dặn dò và lời kết
// ===========================================================================
const y = 9544 + rsvpHeight + 40 + 66;
heading("Dặn dò", y);
shot("shot-pair", [41, y + 92, 422, 281]);
const tip = (title: string, content: string, top: number) => {
  dots(26, top - 6, { step: 17.5, size: 13 });
  say(title, [50, top, 300, 28], 22, { color: DUST });
  say(content, [24, top + 48, 460, content.split("\n").length * 29], 21);
};
tip("Chỗ nghỉ", "Bạn ở xa nhắn chúng mình trước một tuần,\ntụi mình giữ phòng gần nhà hàng cho bạn.", y + 412);
tip("Đường đi", "Bấm vào bản đồ ở trên để xem đường.\nNhà hàng có chỗ đậu xe máy và ô tô.", y + 552);
tip("Trang phục", "Mặc gì cũng được, miễn là bạn thấy vui.\nTrời Đà Lạt tối se lạnh, nhớ mang áo khoác nha.", y + 692);
vector("scribble", [133, y + 850, 234, 79], "Nét bút nguệch ngoạc");
say("Ngày cưới bận rộn, có gì sơ suất\nmong bạn thương mà bỏ qua.\nHẹn gặp bạn hôm đó!", [16, y + 976, 468, 88], 21, { align: "center" });
vector("lily-line", [180, y + 1100, 140, 233], "Cành hoa vẽ nét", { opacity: 0.7 });

export const filmPageTemplate: Template = {
  id: "film-page",
  name: "Trang phim",
  thumbnail: asset("front"),
  category: "wedding",
  accent: CLAY,
  code: "W031",
  tier: "FREE",
  description:
    "Thiệp nền nâu sô-cô-la kể chuyện tình như trang giới thiệu một bộ phim: áp phích và điểm vui, bài hát, nhân vật, ba chương Gặp gỡ, Bên nhau, Về nhà với 18 ảnh, thư gửi khách mời, bản đồ, xác nhận tham dự và phần dặn dò.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: y + 1380,
    backgroundColor: COCOA,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
