/**
 * Mẫu "Phong bì xanh dương" — nền kem, chữ xanh dương và than chì, phong bì niêm phong mở ra ảnh cưới,
 * lịch trình vẽ nét, màu trang phục gợi ý, chuyện tình, lịch giấy và ảnh trình chiếu.
 *
 * Ảnh trong public/assets/images/templates/blue-envelope: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { envelopeHeight } from "@/features/card/utils/envelope";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/blue-envelope/${name}.${ext}`;

// Bảng màu chung
const CREAM = "#f8f3eb";
const BLUE = "#4870a3";
const DEEP = "#325c93";
const INK = "#343432";
const OLIVE = "#4b5320";

// Font chung
const NAME = "Mallong";
const SCRIPT = "UTM Aquarelle";
const INVITE = "UVN Buc Thu";
const SIGN = "FTV VIP Retro Signature";
const HAND = "FTV Carlytte";
const NOTE = "FTV VIP Soul Note Display";
const SANS = "Quicksand";
const WIDE = "Montserrat";

const WEDDING_DATE = "2027-11-28T08:00";
const HOME = "Số 3 Đường Lương Văn Tụy, TP. Ninh Bình";
const HALL = "Số 88 Đường Trần Hưng Đạo, TP. Ninh Bình";
const { elements, text, photo, shape, widget } = createBuilder("blu", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: INK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const tall = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: NAME, bold: true, ...style }, delay);
const sign = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: SIGN, ...style }, delay);
const rule = (box: Box, fill = INK) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Vạch chấm mảnh, vẽ bằng viền chấm của một khung chữ trống */
const dots = (left: number, top: number, width: number, color = INK) =>
  text("·".repeat(Math.floor(width / 6.6)), [left, top - 9, width, 16], { font: "Arial", size: 14, color, shadow: false, spacing: 1.2, lineHeight: 1.1 }, "fadeIn", 0);
const line = (name: string, box: Box, alt: string, delay = 0) => photo(asset(name, "svg"), box, "zoom", delay, { alt, objectFit: "contain" });
const art = (name: string, box: Box, alt: string, delay = 0) => photo(asset(name), box, "zoom", delay, { alt, objectFit: "contain" });

const WIDGET_STYLE = {
  color: INK,
  accentColor: BLUE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Đầu thiệp, ảnh bìa ngang, lời mở đầu
// ===========================================================================
say("Lễ Vu Quy", [11, 8, 480, 62], 40, { font: INVITE });
say("Gia Bảo", [6, 74, 214, 72], 40, { font: SCRIPT, bind: "{chú rể}" }, 0.1);
say("&", [206, 69, 88, 74], 42, { font: SCRIPT, color: BLUE, bold: true }, 0.1);
say("Thu Hà", [280, 74, 214, 72], 40, { font: SCRIPT, bind: "{cô dâu}" }, 0.1);
say("28 THÁNG 11\n2027", [36, 167, 122, 40], 13, { bold: true, bind: "{ngày} THÁNG {tháng}\n{năm}" });
rule([161, 167, 2, 38]);
say("17:30\nCHỦ NHẬT", [173, 167, 122, 40], 13, { bold: true, bind: "{giờ lễ 2}\n{THỨ LỄ 2}" });
rule([305, 167, 2, 38]);
say("NHÀ HÀNG THIÊN AN\nTP. NINH BÌNH", [312, 167, 180, 40], 13, { bold: true, bind: "{ĐỊA ĐIỂM LỄ 2}" });
photo(asset("shot-cheek"), [0, 223, 500, 333], "fadeIn", 0);
say("28.11.2027", [100, 568, 300, 32], 20, { bold: true, bind: "{ngày}.{tháng}.{năm}" });
tall(
  "“Hai đứa quen nhau từ thư viện trường,\nmượn chung một cuốn sách rồi quên trả.\nTiền phạt năm ấy chẳng đáng bao nhiêu,\nđổi lại được một người đi cùng mãi mãi.”",
  [20, 598, 460, 104],
  17,
  { italic: true },
);

// ===========================================================================
// 2. Phong bì niêm phong
// ===========================================================================
widget("envelope", [107, 803 - (envelopeHeight(300) - 200), 300, envelopeHeight(300)], {
  backgroundColor: "transparent",
  envelope: { image: asset("shot-hug"), paperColor: BLUE, liningColor: DEEP, sealColor: "#a5683a", sealText: "", openOn: "tap", flat: true },
});

// ===========================================================================
// 3. Hai bên gia đình, tên cô dâu chú rể
// ===========================================================================
const family = (right: boolean, title: string, parents: string, bind: string, city: string) => {
  const align = right ? "right" : "left";
  const left = right ? 6 : 279;
  tall(title, [left, 1096, 216, 46], 26, { align });
  say(parents, [left, 1147, 216, 48], 17, { font: WIDE, align, bind });
  say(city, [left, 1201, 216, 22], 15, { font: WIDE, italic: true, align });
};
family(true, "Nhà Trai", "Bố : Tạ Quang Hưng\nMẹ : Phan Thị Liên", "Bố : {bố chú rể}\nMẹ : {mẹ chú rể}", "Nam Định");
family(false, "Nhà Gái", "Bố : Đoàn Văn Sơn\nMẹ : Mai Thị Huệ", "Bố : {bố cô dâu}\nMẹ : {mẹ cô dâu}", "Ninh Bình");
tall("Gia Bảo", [20, 1247, 290, 100], 59, { color: BLUE, bind: "{chú rể}" });
tall("Thu Hà", [200, 1363, 290, 100], 59, { color: BLUE, bind: "{cô dâu}" }, 0.1);
sign("and", [200, 1300, 190, 104, -7], 72, { color: OLIVE }, 0.2);

// ===========================================================================
// 4. Hai lễ
// ===========================================================================
tall("Trân trọng mời bạn", [96, 1471, 308, 46], 26);
const ceremony = (top: number, order: number, title: string, time: string, place: string, bindPlace: string, address: string) => {
  tall(title, [40, top, 420, 56], 33, { color: BLUE });
  tall(time, [15, top + 72, 470, 56], 33, { spacing: 2, bind: `VÀO {giờ lễ ${order}}, {THỨ LỄ ${order}}` });
  [top + 154, top + 207].forEach((at) => {
    dots(5, at, 184);
    dots(311, at, 184);
  });
  tall("THÁNG 11", [5, top + 156, 184, 50], 30, { spacing: 1.5, bind: "THÁNG {tháng}" });
  say("28", [173, top + 122, 154, 111], 89, { color: BLUE, bold: true, bind: "{ngày}" });
  tall("NĂM 2027", [311, top + 156, 184, 50], 30, { spacing: 1.5, bind: "NĂM {năm}" });
  tall("(Tức ngày 1 tháng 11 năm Đinh Mùi)", [60, top + 226, 380, 32], 17, { bind: `({âm lịch lễ ${order}})` });
  tall(place, [30, top + 274, 440, 56], 32, { color: BLUE, bind: bindPlace });
  tall(address, [40, top + 326, 420, 30], 17, { bind: `{địa chỉ lễ ${order}}` });
  say("CHỈ ĐƯỜNG", [182, top + 364, 150, 40], 17, {
    color: "#fffffa",
    bold: true,
    bg: BLUE,
    radius: 14,
    lineHeight: 40 / 17,
    click: { type: "link", url: mapDirectionsUrl(address) },
    profile: `ceremony:${order}`,
  });
};
ceremony(1521, 1, "Dự Lễ Vu Quy", "VÀO 08:00, CHỦ NHẬT", "TƯ GIA NHÀ GÁI", "{ĐỊA ĐIỂM LỄ 1}", HOME);
dots(77, 1989, 360, BLUE);
ceremony(2031, 2, "Dự Bữa Tiệc Chung Vui", "VÀO 17:30, CHỦ NHẬT", "NHÀ HÀNG THIÊN AN", "{ĐỊA ĐIỂM LỄ 2}", HALL);

// ===========================================================================
// 5. Lịch trình, trang phục
// ===========================================================================
photo(asset("stripe", "svg"), [0, 2470, 500, 720], "fadeIn", 0, { alt: "Nền sọc mờ", objectFit: "fill" });
sign("Timeline", [120, 2472, 270, 96], 76, { color: OLIVE });
const SCHEDULE: [string, Box, string, string, string][] = [
  ["line-rings", [26, 2566, 100, 100], "08:00", "Lễ thành hôn", "{giờ lễ 1}"],
  ["line-camera", [198, 2570, 100, 94], "17:00", "Đón khách, chụp ảnh", ""],
  ["line-toast", [368, 2566, 100, 100], "17:30", "Khai tiệc", "{giờ lễ 2}"],
];
SCHEDULE.forEach(([icon, box, time, name, bind], i) => {
  const left = [3, 160, 340][i];
  line(icon, box, name, i * 0.1);
  say(time, [left, 2690, [146, 176, 156][i], 33], 26, { color: "#000000", bind });
  say(name, [left, 2732, [146, 176, 156][i], 25], [19, 17, 20][i], { color: "#000000" });
});
sign("Dresscode", [90, 2776, 320, 96], 76, { color: OLIVE });
[BLUE, "#2f2f2f", "#f8efe5", "#fffffb"].forEach((color, i) =>
  text("", [68 + i * 101, 2904, 60, 60], { font: SANS, size: 10, bg: color, radius: 30, outline: { width: 1, color: INK } }, "zoom", i * 0.1),
);
say("Bạn đến sớm một chút nhé,\ntụi mình có góc chụp ảnh lấy liền\nđể bạn mang về làm kỷ niệm.", [40, 3005, 380, 84], 18.5, { color: "#000000" });

// ===========================================================================
// 6. Chú rể, cô dâu
// ===========================================================================
const corner = (left: number, right: number) => ({ topLeft: left, topRight: right, bottomLeft: 0, bottomRight: 0 });
photo(asset("shot-groom"), [6, 3160, 244, 329], "slideRight", 0, { borderRadius: corner(64, 0) });
photo(asset("shot-bride"), [250, 3160, 244, 329], "slideLeft", 0, { borderRadius: corner(0, 64) });
art("balloon", [382, 3022, 118, 190, -9], "Bóng bay trái tim", 0.3);
art("paper-heart", [157, 3380, 168, 156], "Trái tim giấy gấp", 0.3);
const person = (left: number, role: string, name: string, bind: string, birthday: string) => {
  say(role, [left, 3516, 200, 40], 32, { font: HAND, color: "#000000" });
  tall(name, [left, 3566, 200, 56], 32, { color: BLUE, bind });
  say(birthday, [left, 3619, 200, 40], 32, { font: HAND, color: BLUE });
};
person(6, "Chú rể", "Gia Bảo", "{chú rể}", "16.03.1999");
person(289, "Cô dâu", "Thu Hà", "{cô dâu}", "22.09.2000");

// ===========================================================================
// 7. Chuyện tình
// ===========================================================================
sign("Chuyện kể rằng...", [16, 3696, 370, 92], 66, { color: "#252524", align: "left" });
art("cupid-bow", [368, 3694, 118, 118, -12], "Cung tên tình yêu", 0.2);
say(
  "Bảo và Hà!\nTụi mình ngồi cạnh nhau suốt hai năm ở thư viện\nmà chỉ biết mỗi mã sinh viên của nhau. Hôm ấy trời\nmất điện, cả phòng ồ lên, Bảo bật đèn pin điện\nthoại soi cho Hà gói sách. Ra đến cổng thì mưa,\nhai đứa đứng trú dưới mái nhà xe gần một tiếng.\nCuốn sách hôm đó đến giờ vẫn chưa ai trả.\nBảy năm sau, tụi mình dọn về chung một nhà, kê\nmột giá sách thật dài. Cuốn sách năm nào nằm ở\nngăn đầu tiên, và ngày cưới của tụi mình thì\nđang ở ngay phía trước.",
  [44, 3793, 440, 329],
  16,
  { color: OLIVE, align: "left" },
);

// ===========================================================================
// 8. Lịch giấy, ảnh đứng, đếm ngược
// ===========================================================================
line("fan", [13, 4130, 170, 150, -3], "Quạt giấy trắng");
photo(asset("shot-hand-kiss"), [42, 4419, 412, 618], "fadeIn", 0);
rule([176, 4210, 302, 254], "#f4f1ec");
photo(asset("stripe", "svg"), [176, 4210, 302, 254], "fadeIn", 0, { alt: "Tờ lịch", objectFit: "cover" });
sign("Tháng 11", [300, 4182, 180, 60], 44, { color: BLUE, bind: "Tháng {tháng}" }, 0.1);
widget("calendar", [176, 4230, 302, 234], { ...WIDGET_STYLE, color: "#8c8c8c", accentColor: "#e0404a", calendarHeader: false, dayMarker: "brush" });
sign("Chỉ còn...", [196, 4908, 260, 76], 50, { color: "#252524", bold: true, align: "left" });
widget("countdown", [159, 4997, 327, 70], { ...WIDGET_STYLE, color: WHITE, countdownStyle: "small" });

// ===========================================================================
// 9. Kỷ niệm, ảnh trình chiếu
// ===========================================================================
photo(asset("shot-flower"), [31, 5090, 182, 221], "slideRight", 0, { border: { width: 6, color: BLUE, style: "solid", position: "all" } });
sign("Kỷ niệm", [220, 5104, 250, 100, -12], 66, { color: BLUE });
sign("của", [330, 5174, 90, 60, -7], 38, { color: "#252524" }, 0.1);
sign("Chúng mình", [236, 5210, 250, 66], 44, { color: BLUE }, 0.1);
text("", [16, 5357, 472, 354], { font: SANS, size: 10, radius: 8, outline: { width: 4, color: BLUE } }, "fadeIn", 0);
widget("slideshow", [29, 5370, 446, 328], {
  ...WIDGET_STYLE,
  borderRadius: 10,
  media: {
    videoUrl: "",
    images: ["shot-chins", "shot-whisper", "shot-sitting", "shot-glove", "shot-stroll"].map((name) => asset(name)),
    interval: 4,
    columns: 3,
  },
});

// ===========================================================================
// 10. Xác nhận tham dự, mừng cưới
// ===========================================================================
tall("Bạn điền giúp tụi mình phần bên dưới\nđể nhà hàng xếp chỗ cho đủ nhé", [50, 5792, 400, 72], 20, { color: BLUE });
let y = 5895;
widget("rsvp", [80, y, 340, 0], {
  ...WIDGET_STYLE,
  backgroundColor: CREAM,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: BLUE, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 70;
art("love-letter", [172, y, 160, 176], "Thư tình");
tall("Gửi mừng cưới", [80, y + 192, 340, 56], 32, { color: BLUE });
y += 266;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 10,
  shadow: true,
  bindProfile: "gift:bride",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Gia Bao Thu Ha" },
});
y += 390;

// ===========================================================================
// 11. Ảnh kết và lời cảm ơn trên tà váy
// ===========================================================================
photo(asset("shot-farewell"), [22, y, 465, 677], "fadeIn", 0);
say("Cảm ơn bạn đã đọc hết tấm thiệp này.\nTụi mình mong được thấy bạn hôm ấy,\nngồi xuống ăn một bữa cơm\nvà cười thật nhiều cùng hai đứa.", [44, y + 422, 420, 130], 17, { font: NOTE, bold: true, color: "#2c2a28" });
say("Thank you!", [44, y + 576, 420, 58], 28, { font: NOTE, bold: true, color: "#2c2a28" });
y += 677 + 28;

const HEIGHT = y;

export const blueEnvelopeTemplate: Template = {
  id: "blue-envelope",
  name: "Phong bì xanh dương",
  thumbnail: asset("front"),
  category: "wedding",
  accent: BLUE,
  code: "W019",
  tier: "FREE",
  description:
    "Thiệp nền kem chữ xanh dương: phong bì niêm phong chạm để mở ảnh cưới, giờ lễ và giờ tiệc riêng, lịch trình vẽ nét, màu trang phục gợi ý, chuyện tình, lịch giấy và ảnh trình chiếu.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: CREAM,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
