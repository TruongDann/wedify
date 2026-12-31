/**
 * Mẫu "Vòm cam đất" — khung vòm và khung ảnh màu cam đất trên nền trắng, sợi chỉ uốn nối từng phần,
 * nhãn giấy xé, dấu ngoặc kép lớn, chữ dọc giãn từng ký tự.
 *
 * Ảnh trong public/assets/images/templates/terracotta-arch: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/terracotta-arch/${name}.${ext}`;

// Bảng màu chung
const TERRA = "#af754e";
const INK = "#1d1916";

// Font chung
const DISPLAY = "FTV VIP Soul Note Display";
const SERIF = "Playfair Display";

const WEDDING_DATE = "2027-12-11T11:30";
const VENUE = "Số 20 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh";
const { elements, text, photo, widget } = createBuilder("ter", WEDDING_DATE);

// Font tiêu đề nét rất mảnh nên luôn tô đậm cho dễ đọc
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: INK, lineHeight: 1.4, spacing: 0.5, bold: style.font === DISPLAY, ...style }, "fadeIn", delay);
const art = (name: string, box: Box, alt: string, ext = "svg", delay = 0) => photo(asset(name, ext), box, "fadeIn", delay, { alt, objectFit: "contain" });
/** Ảnh có khung cam đất */
const framed = (name: string, box: Box, width = 6, delay = 0) =>
  photo(asset(name), box, "slideUp", delay, { border: { width, color: TERRA, style: "solid", position: "all" } });
const panel = (box: Box, width: number) => text("", box, { font: SERIF, size: 10, color: INK, bg: WHITE, outline: { width, color: TERRA } }, "fadeIn", 0);
const quotes = (open: [number, number], close: [number, number], size = 40) => {
  art("quote", [open[0], open[1], size, size * 0.8], "Dấu ngoặc kép");
  art("quote", [close[0], close[1], size, size * 0.8, 180], "Dấu ngoặc kép");
};
/** Chữ trên nhãn giấy xé */
const label = (content: string, y: number, size = 26, width = 180) => {
  art("label-torn", [250 - width / 2, y - width / 8, width, width / 2], "Nhãn giấy xé", "webp");
  say(content, [100, y, 300, 44], size, { font: DISPLAY, lineHeight: 1.6 });
};
/** Chữ dọc, mỗi ký tự một dòng */
const tower = (content: string, left: number, y: number) =>
  say([...content].join("\n"), [left, y, 30, content.length * 32], 21, { font: DISPLAY, lineHeight: 1.52, spacing: 0 });
const ball = (left: number, top: number, size = 60) => art("ball", [left, top, size, size], "Viên bi cam đất", "svg", 0.1);

const WIDGET_STYLE = {
  color: INK,
  accentColor: TERRA,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: ảnh trong khung vòm, viên bi và sợi chỉ
// ===========================================================================
[24, 57, 91].forEach((y) => art("heart-dot", [24, y, 26, 26], "Tim nhỏ"));
say("WEDDING INVITATION", [10, 80, 480, 48], 30, { font: DISPLAY, lineHeight: 1.6 });
say("THIỆP MỜI ĐÁM CƯỚI", [10, 150, 480, 36], 22);
art("thread-arch", [240, 200, 250, 318], "Sợi chỉ uốn");
photo(asset("photo-wave"), [43, 273, 413, 600], "zoom", 0, { borderRadius: arch(413), border: { width: 9, color: TERRA, style: "solid", position: "all" } });
ball(219, 242);
art("thread-loop", [-14, 846, 104, 95], "Sợi chỉ uốn");
say("Đức Anh & Bảo Ngọc", [10, 916, 480, 42], 25, { bind: "{tên gọi chú rể} & {tên gọi cô dâu}" });
say("Trân trọng kính mời", [10, 968, 480, 30], 17, { font: DISPLAY, lineHeight: 1.6 });
say(GUEST_NAME_TOKEN, [10, 998, 480, 44], 25, { color: TERRA, italic: true });
say("đến chung vui trong ngày cưới của chúng mình", [10, 1044, 480, 30], 17, { font: DISPLAY, lineHeight: 1.6 });

// ===========================================================================
// 2. Chuyện hai đứa: hai ảnh trong một khung
// ===========================================================================
quotes([65, 1123], [384, 1255]);
label("STORY ABOUT US", 1184, 21, 236);
say("Chào mừng bạn đến với đám cưới của chúng mình!", [10, 1336, 480, 34], 18.5);
panel([25, 1412, 450, 340], 14);
photo(asset("photo-bride"), [40, 1427, 206, 310], "slideRight", 0);
photo(asset("photo-hug"), [254, 1427, 206, 310], "slideLeft", 0.1);
say("CÔ DÂU", [33, 1783, 200, 34], 19, { font: DISPLAY, align: "left" });
say("CHÚ RỂ", [267, 1783, 200, 34], 19, { font: DISPLAY, align: "right" });
say("Lý Bảo Ngọc", [33, 1822, 200, 36], 20, { font: DISPLAY, align: "left", bind: "{cô dâu}" });
say("Trương Đức Anh", [267, 1822, 200, 36], 20, { font: DISPLAY, align: "right", bind: "{chú rể}" });
art("thread-long", [214, 1784, 70, 150], "Sợi chỉ uốn");
say("Đức Anh & Bảo Ngọc", [10, 1956, 480, 42], 25, { bind: "{tên gọi chú rể} & {tên gọi cô dâu}" });
say(
  "Câu chuyện viết mãi rồi cũng tới chương này,\nchương có váy trắng, có hai họ ngồi chung bàn\nvà có bạn ở hàng ghế đầu.\n\nMời bạn đến xem hai đứa mình\nnói lời đồng ý với nhau.",
  [10, 2022, 480, 200],
  17,
  { lineHeight: 1.95 },
);

// ===========================================================================
// 3. Ảnh chồng ảnh, chữ dọc và lời kể
// ===========================================================================
ball(6, 2256);
art("thread-drop", [36, 2300, 82, 110], "Sợi chỉ uốn");
framed("photo-kiss", [7, 2409, 391, 391]);
framed("photo-shoulder", [268, 2715, 224, 311], 6, 0.1);
tower("STORY ABOUT US", 442, 2252);
art("quote", [14, 2890, 56, 45], "Dấu ngoặc kép");
say(
  "Mình gặp nhau\nở một lớp học buổi tối.\nAnh mượn em cây bút,\nmượn hoài không chịu trả.\nSau này mới biết anh có cả hộp,\nchỉ là muốn có cớ\nđể tuần sau lại ngồi cạnh em.",
  [14, 2950, 246, 260],
  15.5,
  { align: "left", lineHeight: 2.1 },
);
art("thread-long", [300, 3040, 130, 250], "Sợi chỉ uốn");
framed("photo-stand", [23, 3291, 204, 317]);
framed("photo-back", [250, 3291, 226, 226], 6, 0.1);
art("quote", [400, 3540, 56, 45, 180], "Dấu ngoặc kép");
tower("STORY ABOUT US", 20, 3650);
art("thread-wave", [52, 3806, 170, 108, -20], "Sợi chỉ uốn");
say(
  "Người ta nói chờ đúng người\nthì lâu mấy cũng đáng.\nMình không biết đã chờ bao lâu,\nchỉ biết từ hôm gặp nhau\nthì không phải chờ nữa.",
  [100, 3700, 376, 170],
  16,
  { align: "right", lineHeight: 2.1 },
);
framed("photo-seated", [69, 3990, 406, 272]);
art("quote", [110, 4296, 56, 45], "Dấu ngoặc kép");
say(
  "Hai đứa mình học được cách nhường nhau,\nhọc cách im lặng đúng lúc và xin lỗi trước.\nCuộc sống phía trước chắc còn nhiều chuyện vụn vặt,\nnhưng có nhau thì chuyện gì\ncũng ngồi xuống nói được.",
  [10, 4410, 480, 180],
  16,
  { lineHeight: 2.05 },
);
framed("photo-earring", [17, 4660, 224, 300]);
framed("photo-bouquet", [259, 4660, 224, 300], 6, 0.1);
art("quote", [336, 5040, 56, 45, 180], "Dấu ngoặc kép");
say("Từ ngày còn ngại ngùng đến ngày quen thói quen nhau,\ntừ hai người lạ thành một nhà.\nĐoạn đường ấy, mình gọi là cả một đời.", [10, 5110, 480, 120], 16, { lineHeight: 2.2 });
art("thread-wave", [-10, 5250, 300, 190], "Sợi chỉ uốn");
ball(250, 5380, 56);

// ===========================================================================
// 4. Thời gian: đếm ngược và lịch trình
// ===========================================================================
panel([15, 5500, 470, 760], 18);
quotes([70, 5560], [388, 5650], 48);
label("Thời gian", 5600, 26);
say("Thứ Bảy, 11.12.2027", [40, 5690, 420, 40], 22, { bind: "{thứ}, {ngày cưới}" });
say("(ngày 14 tháng 11 năm Đinh Mùi)", [40, 5728, 420, 30], 16, { italic: true, bind: "({âm lịch})" });
widget("countdown", [58, 5780, 384, 92], { ...WIDGET_STYLE, color: WHITE });
art("thread-wave", [196, 5950, 130, 230, 90], "Sợi chỉ uốn");
const stop = (left: number, y: number, time: string, name: string, bind?: string) => {
  say(time, [left, y, 170, 34], 21, { color: TERRA, bold: true, bind });
  say(name, [left, y + 32, 170, 30], 17);
};
stop(46, 5930, "10:00", "Đón khách", "{giờ lễ 1}");
stop(284, 6020, "11:30", "Làm lễ", "{giờ}");
stop(46, 6120, "12:00", "Khai tiệc", "{giờ lễ 2}");
art("thread-loop", [200, 6256, 120, 110], "Sợi chỉ uốn");

// ===========================================================================
// 5. Địa điểm: bản đồ và nút gọi
// ===========================================================================
panel([15, 6370, 470, 700], 18);
quotes([70, 6424], [388, 6510], 48);
label("Địa điểm", 6466, 26);
widget("map", [62, 6564, 376, 310], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Khách sạn Đất Nung", buttonText: "Chỉ đường" },
});
say("Khách sạn Đất Nung", [40, 6890, 420, 34], 20, { bind: "{địa điểm lễ 2}" });
say(VENUE, [44, 6924, 412, 50], 15.5, { bind: "{địa chỉ lễ 2}" });
const callStyle = { ...WIDGET_STYLE, color: WHITE, accentColor: TERRA, borderRadius: 10 };
widget("call", [62, 6990, 176, 44], { ...callStyle, button: { label: "Gọi cô dâu", phone: "0900000002", eventTitle: "" } });
widget("call", [262, 6990, 176, 44], { ...callStyle, button: { label: "Gọi chú rể", phone: "0900000001", eventTitle: "" } });

// ===========================================================================
// 6. Xác nhận tham dự trong khung vòm, mừng cưới, lời cảm ơn
// ===========================================================================
let y = 7180;
const formHeight = createWidgetElement("rsvp").size.height;
art("thread-arch", [262, y - 60, 236, 300], "Sợi chỉ uốn");
text("", [40, y, 420, formHeight + 240], { font: SERIF, size: 10, color: INK, bg: TERRA }, "fadeIn", 0);
photo("/assets/images/decor/white.svg", [60, y + 24, 380, formHeight + 196], "fadeIn", 0, { alt: "Nền vòm trắng", objectFit: "fill", borderRadius: arch(380) });
ball(216, y - 30, 68);
quotes([124, y + 96], [340, y + 154], 32);
label("RSVP", y + 112, 24);
widget("rsvp", [72, y + 200, 356, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: TERRA, buttonTextColor: WHITE },
});
y += formHeight + 300;
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderWidth: 5,
  borderColor: TERRA,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Bao Ngoc Duc Anh" },
});
art("thread-loop", [-12, y + 280, 130, 119], "Sợi chỉ uốn");
y += 400;
say("2027.12.11", [10, y, 480, 40], 21, { bold: true, bind: "{năm}.{tháng}.{ngày}" });
say("Trân trọng\n&\nCảm ơn!", [10, y + 46, 480, 140], 19, { bold: true, lineHeight: 2.3 });
[40, 73, 106].forEach((dy) => art("heart-dot", [436, y + dy, 26, 26], "Tim nhỏ"));
y += 230;

export const terracottaArchTemplate: Template = {
  id: "terracotta-arch",
  name: "Vòm cam đất",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: TERRA,
  code: "W010",
  tier: "FREE",
  description:
    "Thiệp trắng và cam đất hiện đại: ảnh studio trong khung vòm, sợi chỉ uốn nối từng phần, nhãn giấy xé, ảnh chồng ảnh và nút gọi hai bên.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
