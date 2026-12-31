/**
 * Mẫu "Lâu đài oải hương" — bìa là dinh thự vẽ màu nước, thư mời trên tấm giấy hồng bo vòm, hoa oải hương và bướm tím,
 * ảnh hai bên gia đình bo góc so le, lịch cưới in trên ảnh, lịch trình có hình vẽ nét.
 *
 * Ảnh trong public/assets/images/templates/lavender-manor: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/lavender-manor/${name}.${ext}`;

// Bảng màu chung
const LILAC = "#e6e0f0";
const BLUSH = "#fff5f5";
const PURPLE = "#6f4777";
const VIOLET = "#9350a0";
const INK = "#2b2230";
const GREY = "#524c4c";

// Font chung
const HAND = "VN Chillatos";
const SCRIPT = "UVN Hoa Tay-1";
const HEADING = "FTV VIP Chetta Vissto";
const DATE = "FTV VIP Scarlet Bradley";
const SANS = "Quicksand";
const SERIF = "Playfair Display";
const BODY = "FTV VIP Brikey Moura";

const WEDDING_DATE = "2027-11-20T10:00";
const VENUE = "Số 8 Phan Đình Phùng, Ba Đình, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("lav", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: INK, lineHeight: 1.4, ...style }, "fadeIn", delay);
const hand = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) =>
  text(content, box, { font: HAND, size, color: PURPLE, lineHeight: 1.7, ...style }, "fadeIn", delay);
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const card = (box: Box, style: Partial<TextStyle>) => text("", box, { font: SANS, size: 10, color: INK, ...style }, "fadeIn", 0);
const flower = (name: string, box: Box, alt: string, ext?: string, delay = 0) => photo(asset(name, ext), box, "fadeIn", delay, { alt, objectFit: "contain" });
const rule = (box: Box, color = PURPLE) => shape("line", box, { fill: "transparent", stroke: color, strokeWidth: 1 }, "fadeIn", 0);

const WIDGET_STYLE = {
  color: INK,
  accentColor: PURPLE,
  backgroundColor: "transparent",
  borderRadius: 6,
  fontFamily: SANS,
};

/** Khối ngày: tên lễ, giờ, tháng | ngày | năm, âm lịch, nơi tổ chức */
const dateBlock = (y: number, name: string, time: string, timeBind: string, place: string, placeBind?: string) => {
  say(name, [10, y, 480, 44], 28, { font: DATE });
  say(time, [100, y + 46, 300, 26], 16, { bind: timeBind });
  say("THÁNG 11", [10, y + 86, 180, 44], 27, { font: DATE, align: "right", bind: "THÁNG {tháng}" });
  say("20", [200, y + 72, 100, 70], 56, { font: "Times New Roman", color: VIOLET, bold: true, lineHeight: 1.2, bind: "{ngày}" });
  say("NĂM 2027", [310, y + 86, 180, 44], 27, { font: DATE, align: "left", bind: "NĂM {năm}" });
  rule([172, y + 107, 60, 1, 90]);
  rule([268, y + 107, 60, 1, 90]);
  say("Tức ngày 23 tháng 10 năm Đinh Mùi", [60, y + 146, 380, 26], 15, { bind: "Tức {âm lịch}" });
  say(place, [40, y + 180, 420, 30], 18, { bold: true, bind: placeBind });
};

// ===========================================================================
// 1. Bìa: dinh thự màu nước, tựa viết tay
// ===========================================================================
photo(asset("mansion"), [0, 0, 500, 880], "fadeIn", 0, { alt: "Tranh màu nước dinh thự" });
photo("/assets/images/decor/fade-lilac.svg", [0, 760, 500, 122], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
hand("Save the date", [10, 40, 480, 110], 58, {}, 0.1);
hand("Minh Quân", [6, 172, 226, 60], 30, { align: "right", bind: "{tên gọi chú rể}" }, 0.2);
hand("&", [230, 172, 40, 60], 26, {}, 0.2);
hand("Tường Vy", [268, 172, 226, 60], 30, { align: "left", bind: "{tên gọi cô dâu}" }, 0.2);

// ===========================================================================
// 2. Thư mời trên tấm giấy hồng bo vòm
// ===========================================================================
card([14, 912, 472, 400], { bg: BLUSH, radius: 110 });
block([14, 1110, 472, 412], BLUSH);
flower("butterfly", [-22, 850, 124, 96, -14], "Bướm màu nước", undefined, 0.1);
flower("spray", [394, 838, 118, 170, 8], "Cành hoa màu nước", undefined, 0.1);
text("Thư mời dự tiệc", [60, 936, 380, 74], { font: SCRIPT, size: 42, color: GREY, lineHeight: 1.6 }, "fadeIn", 0.1);
rule([125, 1008, 250, 1], GREY);
say("Minh Quân", [24, 1030, 214, 70], 38, { font: "FTV VIP Katty Diona", color: PURPLE, bold: true, lineHeight: 1.6, bind: "{tên gọi chú rể}" });
flower("icon-rings", [228, 1036, 44, 44], "Đôi nhẫn", "svg");
say("Tường Vy", [262, 1030, 214, 70], 38, { font: "FTV VIP Katty Diona", color: PURPLE, bold: true, lineHeight: 1.6, bind: "{tên gọi cô dâu}" });
say("TRÂN TRỌNG KÍNH MỜI", [10, 1108, 480, 30], 18, { font: "Times New Roman", color: "#000000" });
hand(GUEST_NAME_TOKEN, [16, 1144, 468, 60], 31);
text("Đến dự tiệc mừng\nlễ thành hôn", [16, 1210, 468, 170], { font: SCRIPT, size: 56, color: INK, lineHeight: 1.45 }, "slideUp", 0.1);
say("THỨ BẢY - 10:00", [100, 1392, 300, 34], 20, { font: HEADING, color: GREY, bind: "{THỨ} - {giờ}" });
say("20.11.2027", [50, 1424, 400, 66], 42, { font: HEADING, color: GREY, bind: "{ngày}.{tháng}.{năm}" });
widget("countdown", [48, 1494, 404, 92], { ...WIDGET_STYLE, color: WHITE, borderRadius: 2 });
hand("Wedding invitation", [10, 1626, 480, 66], 32);

// ===========================================================================
// 3. Hai bên gia đình, ảnh bo góc so le
// ===========================================================================
block([0, 1721, 500, 760], BLUSH);
photo(asset("photo-aodai"), [0, 1721, 250, 378], "slideRight", 0, { borderRadius: { topLeft: 0, topRight: 60, bottomLeft: 60, bottomRight: 0 } });
photo(asset("photo-groom"), [250, 2099, 250, 382], "slideLeft", 0, { borderRadius: { topLeft: 0, topRight: 60, bottomLeft: 60, bottomRight: 0 } });
flower("magnolia", [420, 1710, 78, 130, 62], "Cành mộc lan");
flower("magnolia", [8, 2076, 78, 130, -62], "Cành mộc lan");
const family = (left: number, y: number, side: string, parents: string, bind: string, place: string) => {
  say(side, [left, y, 230, 28], 18, { font: SERIF, bold: true, color: "#000000" });
  say(parents, [left, y + 50, 230, 50], 15, { font: SERIF, bold: true, color: "#000000", lineHeight: 1.6, bind });
  say(place, [left, y + 110, 230, 26], 16, { font: SERIF, color: "#000000" });
};
family(262, 1812, "NHÀ GÁI", "ÔNG PHAN QUỐC BẢO\nBÀ HOÀNG THU HÀ", "ÔNG {BỐ CÔ DÂU}\nBÀ {MẸ CÔ DÂU}", "Hoàn Kiếm, Hà Nội");
say("Cô dâu", [286, 1968, 110, 40], 27, { font: "FTV Carlytte", align: "left" });
hand("Tường Vy", [262, 1996, 230, 64], 33, { color: INK, bind: "{tên gọi cô dâu}" });
family(8, 2210, "NHÀ TRAI", "ÔNG TRỊNH VĂN HÒA\nBÀ NGUYỄN LAN PHƯƠNG", "ÔNG {BỐ CHÚ RỂ}\nBÀ {MẸ CHÚ RỂ}", "Từ Sơn, Bắc Ninh");
say("Chú rể", [110, 2362, 104, 40], 27, { font: "FTV Carlytte", align: "right" });
hand("Minh Quân", [8, 2390, 230, 64], 33, { color: INK, bind: "{tên gọi chú rể}" });

// ===========================================================================
// 4. Tiệc cưới và bản đồ
// ===========================================================================
flower("magnolia", [14, 2470, 76, 126, 64], "Cành mộc lan");
flower("magnolia", [410, 2470, 76, 126, -64], "Cành mộc lan");
dateBlock(2570, "TIỆC MỪNG LỄ THÀNH HÔN", "THỨ BẢY - 11:00", "{THỨ LỄ 2} - {giờ lễ 2}", "TRUNG TÂM TỔ CHỨC TIỆC CƯỚI");
hand("Hoa Viên", [0, 2776, 500, 104], 52, { bind: "{địa điểm lễ 2}" });
say(VENUE, [40, 2882, 420, 30], 19, { font: BODY, bind: "{địa chỉ lễ 2}" });
widget("map", [54, 2932, 392, 300], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 22,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Trung tâm tiệc cưới Hoa Viên", buttonText: "Chỉ đường" },
});

// ===========================================================================
// 5. Ảnh vòm, gợi ý trang phục, lịch cưới in trên ảnh
// ===========================================================================
flower("arc-welcome", [31, 3274, 438, 168], "Welcome to our wedding");
photo(asset("photo-arch"), [52, 3314, 397, 594], "slideUp", 0, { borderRadius: arch(397) });
hand("Dresscode", [80, 3938, 300, 80], 40);
flower("petals", [352, 3920, 106, 104], "Cánh hoa màu nước", undefined, 0.1);
["#6f4777", "#2f2f2f", "#f6f1ea", "#fffef8"].forEach((color, i) => card([57 + i * 106, 4036, 62, 62], { bg: color, radius: 31, outline: { width: 1, color: "#5c5160" } }));
card([4, 4150, 492, 660], { outline: { width: 1.5, color: PURPLE } });
photo(asset("photo-seated"), [21, 4170, 458, 356], "fadeIn", 0);
block([21, 4170, 458, 356], "rgba(255,255,255,0.6)");
widget("calendar", [32, 4176, 436, 344], {
  ...WIDGET_STYLE,
  color: "#4b1758",
  accentColor: "#d8201f",
  calendarHeader: false,
  dayMarker: "brush",
  fontFamily: "Arial",
});
text("11/2027", [404, 4126, 104, 34, 95], { font: SANS, size: 18, color: WHITE, bg: PURPLE, lineHeight: 1.8, shadow: false, bind: "{tháng}/{năm}" }, "slideLeft", 0.1);
flower("spray", [-14, 4094, 100, 150, -28], "Cành hoa màu nước", undefined, 0.1);
dateBlock(4556, "LỄ THÀNH HÔN", "THỨ BẢY - 08:30", "{THỨ LỄ 1} - {giờ lễ 1}", "TẠI TƯ GIA NHÀ TRAI", "TẠI {ĐỊA ĐIỂM LỄ 1}");
flower("spray-2", [412, 4664, 84, 160, 12], "Cành hoa màu nước", undefined, 0.1);
flower("butterfly", [26, 4716, 66, 52, -16], "Bướm màu nước", undefined, 0.2);

// ===========================================================================
// 6. Lịch trình, ảnh đôi, xác nhận tham dự
// ===========================================================================
hand("Timeline", [10, 4836, 480, 80], 40);
const SCHEDULE: [string, string, string, string?][] = [
  ["icon-rings", "08:30", "Lễ thành hôn", "{giờ lễ 1}"],
  ["icon-camera", "10:30", "Đón khách"],
  ["icon-toast", "11:00", "Khai tiệc", "{giờ lễ 2}"],
];
SCHEDULE.forEach(([icon, time, label, bind], i) => {
  const left = 14 + i * 162;
  flower(icon, [left + 24, 4926, 100, 94], label, "svg", i * 0.1);
  say(time, [left, 5036, 148, 38], 26, { bind });
  say(label, [left, 5076, 148, 30], 19);
});
block([0, 5146, 500, 700], "#d8cbe4");
photo(asset("wide-floral"), [60, 5180, 430, 294], "slideLeft", 0);
photo(asset("wide-heart"), [0, 5500, 430, 294], "slideRight", 0.1);
let y = 5876;
card([8, y, 484, 150], { outline: { width: 1, color: PURPLE } });
say(
  "Bạn đến là ngày vui của chúng mình thêm trọn vẹn.\nNhắn giúp chúng mình một câu trước ngày cưới\nđể gia đình chuẩn bị chỗ ngồi cho chu đáo nhé.\nThương mến!",
  [14, y + 18, 472, 116],
  19,
  { font: BODY, lineHeight: 1.45 },
);
y += 180;
widget("rsvp", [15, y, 470, 0], {
  ...WIDGET_STYLE,
  backgroundColor: LILAC,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, title: "Xác nhận tham dự", buttonColor: PURPLE, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 50;

// ===========================================================================
// 7. Hộp quà mừng, album, ảnh kết
// ===========================================================================
say("GỬI QUÀ MỪNG", [40, y, 420, 44], 26, { font: HEADING, color: PURPLE });
y += 66;
const gift = (top: number, left: boolean, side: "bride" | "groom", title: string, accountName: string, accountNumber: string, picture: string) => {
  photo(asset(picture), [left ? 24 : 316, top + 30, 160, 236], left ? "slideRight" : "slideLeft", 0, {
    borderRadius: left ? { topLeft: 0, topRight: 50, bottomLeft: 50, bottomRight: 0 } : { topLeft: 50, topRight: 0, bottomLeft: 0, bottomRight: 50 },
  });
  widget("giftQr", [left ? 206 : 24, top, 270, 300], {
    ...WIDGET_STYLE,
    backgroundColor: BLUSH,
    borderRadius: 14,
    shadow: true,
    bindProfile: `gift:${side}`,
    gift: { title, bankCode: "VCB", accountNumber, accountName, note: "Mung cuoi Tuong Vy Minh Quan" },
  });
};
gift(y, true, "bride", "Cô dâu", "NGUYEN THI B", "9876543210", "photo-seated");
flower("gift-box", [2, y + 236, 86, 96], "Hộp quà màu nước", undefined, 0.2);
y += 340;
gift(y, false, "groom", "Chú rể", "NGUYEN VAN A", "0123456789", "photo-groom");
flower("gift-box", [412, y + 236, 86, 96], "Hộp quà màu nước", undefined, 0.2);
y += 360;
photo(asset("wide-floral"), [14, y, 472, 322], "slideUp", 0);
y += 330;
const pair = (left: string, right: string) => {
  photo(asset(left), [14, y, 232, 348], "slideRight", 0);
  photo(asset(right), [254, y, 232, 348], "slideLeft", 0.1);
  y += 356;
};
pair("photo-cheer", "photo-arch");
pair("photo-seated", "photo-aodai");
photo(asset("photo-heart"), [14, y, 472, 704], "fadeIn", 0);
hand("Thank you!", [10, y + 610, 480, 76], 36);
y += 740;

export const lavenderManorTemplate: Template = {
  id: "lavender-manor",
  name: "Lâu đài oải hương",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: PURPLE,
  code: "W009",
  tier: "FREE",
  description:
    "Thiệp tím oải hương lãng mạn: bìa dinh thự vẽ màu nước, bướm và cành hoa tím, lịch cưới in trên ảnh, gợi ý trang phục và lịch trình trong ngày.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: LILAC,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
