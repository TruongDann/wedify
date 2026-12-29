/**
 * Mẫu "Ren kem" — thiệp mời lễ đính hôn: nền kem, ảnh lớn tan dần vào nền, chữ mảnh cao và nhiều khoảng trống.
 *
 * Ảnh trong public/assets/images/templates/ivory-lace: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/ivory-lace/${name}.${ext}`;

// Bảng màu chung
const IVORY = "#fcf7f2";
const BLACK = "#000000";
const BROWN = "#8b7053";
const CHARCOAL = "#343230";

// Font chung
const THIN = "FTV VIP Signora";
const WIDE = "Mallong";

const PARTY_DATE = "2027-09-26T09:00";
const HOME = "Số 15 Ngõ 120 Hoàng Hoa Thám, Ba Đình, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("ivl", PARTY_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: THIN, size, color: BLACK, spacing: 0.5, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const left = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { align: "left", ...style }, delay);
const right = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { align: "right", ...style }, delay);
const shot = (file: string, box: Box, animation: Parameters<typeof photo>[2] = "fadeIn", delay = 0, extra = {}) =>
  photo(asset(file), box, animation, delay, { alt: "Ảnh đính hôn", ...extra });
const rule = (box: Box) => shape("rectangle", box, { fill: BLACK, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Ảnh lớn tan vào nền kem ở mép trên và mép dưới */
const melt = (file: string, box: Box, top: number, bottom: number, extra = {}) => {
  const [x, y, w, h] = box;
  shot(file, box, "fadeIn", 0, extra);
  photo(asset("fade-top", "svg"), [x, y - 2, w, top], "none", 0, { alt: "Vệt mờ", objectFit: "fill" });
  photo(asset("fade-bottom", "svg"), [x, y + h - bottom + 2, w, bottom], "none", 0, { alt: "Vệt mờ", objectFit: "fill" });
};
const portrait = (file: string, box: Box) => {
  shot(file, box, "fadeIn", 0, { borderRadius: round(box[2] / 2) });
  photo(asset("soft-ring", "svg"), box, "none", 0, { alt: "Viền mềm", objectFit: "fill" });
};

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: CHARCOAL,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa
// ===========================================================================
melt("shot-hero", [0, 122, 500, 750], 200, 190);
right("HẸN NHAU Ở LỄ ĐÍNH HÔN", [206, 32, 278, 32], 23);
left("WELCOME", [23, 66, 240, 48], 34, { spacing: 5 });
left("TO", [23, 117, 142, 48], 34, { spacing: 5 }, 0.1);
right("OUR ENGAGEMENT", [180, 150, 308, 48], 34, { spacing: 5 }, 0.2);
left("Chúng mình đính hôn rồi!", [23, 194, 240, 32], 23, {}, 0.2);
left("GROOM / Minh Quân", [285, 818, 212, 38], 26, { spacing: 1, bind: "GROOM / {chú rể}" });
left("BRIDE / Bảo Anh", [285, 865, 212, 38], 26, { spacing: 1, bind: "BRIDE / {cô dâu}" }, 0.1);

// ===========================================================================
// 2. Chuyện của hai đứa
// ===========================================================================
left("OUR STORY", [42, 950, 260, 45], 26, { font: WIDE, bold: true });
left(
  "Bọn mình học chung ba năm\nmà chưa từng nói chuyện quá hai câu.\nRa trường, gặp lại ở một quán mì,\nngồi nhầm bàn, rồi ngồi luôn đến lúc quán đóng cửa.\nSau đó là những chuyến xe đêm,\nnhững cuộc gọi mở máy đến sáng,\nmột chú mèo nhặt được ở đầu ngõ.\nBảy năm, bọn mình vẫn còn chuyện để kể.\nHôm nay hai nhà gặp nhau,\nmình muốn bạn cũng có mặt.",
  [42, 1009, 430, 330],
  23,
);
right("Minh Quân", [200, 1364, 142, 40], 26, { bind: "{tên gọi chú rể}" });
shape("heart", [349, 1375, 21, 19], { fill: "#96121a", stroke: "transparent", strokeWidth: 0 }, "zoom", 0.2);
left("Bảo Anh", [378, 1364, 112, 40], 26, { bind: "{tên gọi cô dâu}" });
rule([161, 1419, 302, 3]);
shot("shot-embrace", [156, 1471, 308, 463], "slideLeft");
say("love", [3, 1573, 293, 230, -50], 130, { font: "FTV VIP BethanWhite", color: "#6b6660" }, 0.3);
right("Every time I think of you,\nI catch myself smiling again.", [103, 1940, 364, 60], 22);
rule([42, 1990, 104, 1]);
say(
  "Anh không giỏi nói lời hay,\nchỉ nhớ em thích uống trà ít đường,\nngủ thì hay kéo hết chăn,\nđi xa là quên mang áo ấm.\nNhững chuyện nhỏ như thế\nanh muốn được nhớ thêm nhiều năm nữa.\nNên hôm ấy anh hỏi,\nvà em gật đầu.",
  [50, 2084, 400, 288],
  20,
);

// ===========================================================================
// 3. Lễ đính hôn
// ===========================================================================
shot("shot-ring", [0, 2427, 500, 367], "fadeIn");
say("WE GET ENGAGED", [40, 2826, 420, 34], 26, { font: "Quicksand", spacing: 1 });
say("Một chiếc nhẫn nhỏ, một lời hẹn dài.", [40, 2893, 420, 30], 22);
say("Trầu cau đã têm, ấm trà đã pha,\nhai bên ông bà ngồi lại cùng nhau.\nChúng mình xin được giới thiệu\nngười mà mình đã chọn.", [40, 2990, 420, 136], 22);
shot("shot-kiss", [0, 3178, 242, 365], "slideRight");
shot("shot-look", [257, 3210, 243, 374], "slideLeft", 0.1);
right("Of all the doors in this city,\nI am glad I knocked on yours.", [30, 3608, 440, 56], 22);
melt("shot-close", [0, 3720, 500, 565], 170, 170, { opacity: 0.3 });
left(
  "Ngày đầu tiên đi chơi,\nxe hỏng giữa đường, trời thì nắng.\nHai đứa ngồi vỉa hè ăn kem,\nchờ thợ vá xong cái lốp.\n\nCó những ngày chẳng làm gì,\nmỗi đứa một cuốn sách,\nthỉnh thoảng ngẩng lên nhìn nhau.\nVậy mà vui.\n\nMai này nhà mình sẽ có cửa sổ lớn,\nmột chậu bạc hà,\nvà bàn ăn đủ chỗ cho bạn bè.\n\nBạn đến ngồi thử với chúng mình nhé.",
  [29, 3766, 330, 450],
  19,
);
shot("shot-aside", [33, 4383, 435, 273], "slideRight");
shot("shot-train", [33, 4676, 435, 273], "slideLeft");
right("Hôm hỏi cưới, anh run đến mức\nquên cả câu đã tập trước gương.\nEm cười, chìa tay ra trước,\nbảo anh đeo nhẫn đi.", [109, 4974, 358, 132], 22);

// ===========================================================================
// 4. Thời gian, liên hệ, địa điểm
// ===========================================================================
melt("shot-kneel", [0, 5175, 500, 741], 190, 190);
right("I CHOOSE YOU, ALWAYS", [181, 5172, 286, 32], 22, { font: "Quicksand" });
say("Thư\nMời", [34, 5870, 60, 72], 25);
rule([64, 5954, 1, 104]);
say("Thời gian\n(Time)", [257, 5866, 220, 58], 25, { spacing: 1 });
say("Chủ nhật, ngày 26 tháng 09 năm 2027", [196, 5938, 298, 30], 20, { bind: "{thứ}, ngày {ngày} tháng {tháng} năm {năm}" });
say("Tức ngày 26 tháng 8 năm Đinh Mùi, 09:00", [196, 5968, 298, 30], 20, { bind: "{âm lịch}, {giờ}" });
widget("countdown", [30, 6090, 80, 226], { ...WIDGET_STYLE, color: BROWN, accentColor: "transparent", countdownStyle: "column" });
portrait("shot-her", [283, 6104, 208, 208]);
portrait("shot-him", [13, 6366, 180, 180]);
const call = { ...WIDGET_STYLE, color: WHITE };
widget("call", [312, 6340, 148, 40], { ...call, button: { label: "Gọi cô dâu", phone: "0900000001", eventTitle: "" } });
widget("call", [29, 6574, 148, 40], { ...call, button: { label: "Gọi chú rể", phone: "0900000002", eventTitle: "" } });
left("Nhà gái ở cuối ngõ, có giàn hoa giấy.\nBạn cứ đi thẳng, thấy đông người\nlà tới nơi rồi.\nQuà không cần đâu,\nmang theo bụng đói là được.", [206, 6494, 288, 150], 19);
say("Địa chỉ (address)", [230, 6694, 240, 34], 23, { spacing: 0.6 });
widget("map", [45, 6741, 410, 290], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:1",
  map: { address: HOME, placeName: "Tư gia nhà gái", buttonText: "Chỉ đường" },
});
say(HOME, [20, 7046, 460, 34], 22, { bind: "{địa chỉ lễ 1}" });

// ===========================================================================
// 5. Ảnh kết, xác nhận tham dự
// ===========================================================================
shot("shot-stand", [0, 7115, 500, 751]);
const RSVP = { ...DEFAULT_RSVP_SETTINGS, messageLabel: "Lời chúc gửi hai bạn", buttonColor: "#8c8783", buttonTextColor: WHITE };
let y = 7899;
widget("rsvp", [90, y, 320, layoutRsvp(RSVP).height], { ...WIDGET_STYLE, backgroundColor: IVORY, shadow: true, rsvp: RSVP });
y += layoutRsvp(RSVP).height + 100;
say("THANK YOU", [110, y, 280, 50], 27, { font: WIDE, bold: true });
say("26.09", [180, y + 54, 140, 38], 26, { bind: "{ngày}.{tháng}" });
say("Hẹn gặp bạn trong ngày vui của chúng mình!", [20, y + 118, 460, 38], 26);
const HEIGHT = y + 236;

export const ivoryLaceTemplate: Template = {
  id: "ivory-lace",
  name: "Ren kem",
  thumbnail: asset("front"),
  category: "engagement",
  accent: BROWN,
  code: "E001",
  tier: "FREE",
  description:
    "Thiệp mời lễ đính hôn trên nền kem: ảnh lớn tan dần vào nền, chữ mảnh cao, chuyện của hai đứa, đếm ngược dạng cột, nút gọi cô dâu chú rể, bản đồ và xác nhận tham dự.",
  publishedAt: "2026-12-29",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: IVORY,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
