/**
 * Mẫu "Trắng bạc" — nền lụa trắng có vệt sáng, ảnh bìa trong khung bốn cánh với chữ chạy vòng trên dưới,
 * tựa chữ hoa mảnh, ảnh bầu dục, lịch viền hồng và khung QR kiểu tờ ghi chú.
 *
 * Ảnh trong public/assets/images/templates/silver-white: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, onCircle } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/silver-white/${name}.${ext}`;

// Bảng màu chung
const INK = "#454139";
const BLACK = "#1a1918";
const RED = "#c44b4b";
const PINK = "#f396a1";
const RULE = "#a3a3a3";

// Font chung
const DISPLAY = "PCMP Shanell";
const THIN = "PCMP-VIP-Vapour";
const SERIF = "Playfair Display";
const SCRIPT = "UTM Aquarelle";
const NAME = "Mallong";
const HAND = "FTV Carlytte";
const SIGN = "FTV The Yoshi";
const SANS = "Open Sans";

const WEDDING_DATE = "2027-10-10T12:00";
const VENUE = "Số 6 Đường Lê Lợi, Đà Nẵng";
const HALL = "Trung tâm tiệc cưới Bạch Vân";
const { elements, text, photo, shape, widget } = createBuilder("sil", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: INK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const verse = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: SCRIPT, ...style });
const head = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: DISPLAY, color: BLACK, ...style });
const rule = (box: Box, fill = RULE) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const star = (box: Box, delay = 0.3) => photo(asset("sparkle", "svg"), box, "zoom", delay, { alt: "Lấp lánh", objectFit: "contain" });
/** Khung vẽ đè lên ảnh để tạo hình bốn cánh, bầu dục: thay ảnh bên dưới vẫn giữ nguyên hình */
const frame = (name: string, box: Box) => photo(asset(name), box, "none", 0, { alt: "Khung ảnh", objectFit: "fill" });

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: RED,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: ảnh trong khung bốn cánh, chữ chạy vòng trên và dưới
// ===========================================================================
say("I love three things in this world. Sun, moon and you.\nSun for morning, moon for night, and you forever.", [30, 13, 420, 36], 13);
photo(asset("shot-hero"), [26, 137, 452, 684], "fadeIn", 0);
frame("frame-hero", [0, 133, 500, 700]);
const top = onCircle(254, 311, 200, 18, 95);
say("WEDDING INVITATION", top.box, 18, { font: SERIF, spacing: 7, curve: top.curve }, 0.2);
const bottom = onCircle(258, 610, 238, 18, 81, 0, true);
say("· WE GOT MARRIED ·", bottom.box, 18, { font: SERIF, spacing: 8, curve: bottom.curve }, 0.2);
star([32, 148, 34, 46]);
star([66, 109, 25, 34], 0.5);
star([426, 106, 25, 34], 0.7);
say("WEDDING", [90, 668, 330, 80], 52, { font: DISPLAY, color: WHITE, shadow: true }, 0.3);
star([257, 739, 34, 46], 0.6);

// ===========================================================================
// 2. Tên, ngày giờ, địa điểm
// ===========================================================================
say("Thảo Chi & Hoàng Long", [50, 890, 400, 40], 26, { font: SERIF, color: BLACK, bind: "{cô dâu} & {chú rể}" }, 0.1);
rule([100, 957, 307, 2]);
rule([202, 959, 1.2, 65]);
rule([289, 959, 1.2, 65]);
rule([103, 1027, 307, 2]);
say("Chủ Nhật\n12:00", [96, 964, 104, 54], 19, { color: BLACK, bind: "{Thứ}\n{giờ}" });
say("10", [204, 972, 84, 44], 36, { font: "Arial", color: BLACK, bold: true, bind: "{ngày}" });
say("Tháng 10\n2027", [291, 964, 114, 54], 19, { color: BLACK, bind: "Tháng {tháng}\n{năm}" });
say("INVITATION", [331, 985, 280, 60, 90], 45, { font: THIN, color: "#7d7a74" }, 0.2);
say("Address /", [9, 1046, 112, 42], 34, { font: HAND, color: RED, bold: true, align: "left" });
say(HALL, [122, 1050, 296, 28], 18.5, { color: BLACK, bind: "{địa điểm lễ 1}" });
photo(asset("shot-rose"), [63, 1135, 415, 276], "slideLeft", 0);
photo(asset("shot-scent"), [64, 1421, 413, 275], "slideRight", 0);
verse("Mời bạn đến dự ngày chung đôi\nđể chúng mình được đón bạn từ cửa", [22, 1727, 463, 82], 23, { align: "left" });

// ===========================================================================
// 3. Cô dâu, chú rể
// ===========================================================================
head("ABOUT US", [6, 1838, 220, 56], 38, { align: "left" });
photo(asset("shot-groom"), [233, 1849, 266, 374], "slideLeft", 0);
photo(asset("shot-bride"), [0, 1899, 221, 506], "slideRight", 0);
say("Thảo Chi", [262, 2233, 214, 62], 36, { font: NAME, color: RED, bold: true, align: "right", bind: "{cô dâu}" }, 0.1);
say("&", [262, 2295, 214, 62], 36, { font: NAME, color: RED, bold: true, align: "right" }, 0.1);
say("Hoàng Long", [262, 2357, 214, 62], 36, { font: NAME, color: RED, bold: true, align: "right", bind: "{chú rể}" }, 0.1);
verse("Năm ấy em cười dưới tán bàng\nanh ngẩn người quên cả lối sang\nBây giờ vẫn nụ cười ngày đó\nchỉ khác là ta đã chung đàng", [33, 2442, 438, 172], 25);

// ===========================================================================
// 4. Ảnh bầu dục, đếm ngược xếp dọc
// ===========================================================================
photo(asset("shot-smile"), [2, 2664, 408, 576], "fadeIn", 0);
frame("frame-oval", [0, 2660, 412, 584]);
widget("countdown", [412, 2786, 80, 332], { ...WIDGET_STYLE, accentColor: WHITE, color: RED, fontFamily: "Poppins", countdownStyle: "column" });
verse("Đường dài có lúc nắng lúc mưa\nđi cạnh nhau rồi, nắng hóa vừa\nMai mốt tóc mình cùng bạc trắng\nvẫn chờ nhau tan sở như xưa", [70, 3257, 416, 176], 22, { align: "right" });
head("LOVE", [26, 3340, 200, 66], 43, { align: "left" });
rule([32, 3410, 1.5, 82]);

// ===========================================================================
// 5. Bốn ảnh xếp so le
// ===========================================================================
photo(asset("shot-long-rose"), [265, 3493, 216, 324], "slideLeft", 0);
say("YOU ARE MY END\nAND MY\nBEGINNING", [33, 3497, 200, 96], 19, { align: "left" });
photo(asset("shot-kiss"), [29, 3602, 223, 287], "slideRight", 0);
photo(asset("shot-shoulder"), [233, 3837, 248, 248], "slideLeft", 0.1, { border: { width: 5, color: "#fbfbfb", style: "solid", position: "all" } });
photo(asset("shot-behind"), [27, 3903, 193, 291], "slideRight", 0.1);
say("LOVE AND FREEDOM\nYOU AND\nGENTLENESS", [254, 4098, 206, 96], 19);
verse("Đời này may mắn bao nhiêu\nCó người chung bước sớm chiều bên nhau", [30, 4240, 440, 92], 26);

// ===========================================================================
// 6. Ảnh lớn
// ===========================================================================
photo(asset("shot-walk"), [0, 4358, 500, 753], "fadeIn", 0);
verse("Có anh ngày dài hóa ngắn thôi\nbữa cơm nhà cũng rộn tiếng cười\nChiều tan làm có người chờ cửa\nem thấy đời mình đủ lắm rồi", [45, 5130, 410, 184], 23);

// ===========================================================================
// 7. Ảnh voan, ảnh bầu dục nhỏ, Save the date
// ===========================================================================
photo(asset("shot-veil"), [18, 5347, 355, 534], "slideRight", 0);
photo(asset("shot-bouquet"), [290, 5662, 205, 304], "zoom", 0.2, { borderRadius: { topLeft: 102.5, topRight: 102.5, bottomLeft: 102.5, bottomRight: 102.5 }, border: { width: 6, color: WHITE, style: "solid", position: "all" } });
say("I LOVE YOU", [292, 5455, 293, 60, 90], 50, { font: THIN, color: "#7d7a74" }, 0.2);
say("Save the Date", [-20, 5842, 460, 110, -8], 37, { font: SIGN, color: RED }, 0.3);

// ===========================================================================
// 8. Lịch viền hồng, thời gian, địa điểm
// ===========================================================================
shape("rectangle", [58, 5982, 371, 302], { fill: WHITE, stroke: PINK, strokeWidth: 2 }, "fadeIn", 0);
[6046, 6206].forEach((at) => rule([53, at, 12, 34], PINK));
say("10", [84, 5994, 80, 34], 24, { font: "Arial", color: PINK, align: "left", bind: "{tháng}" });
say("2027", [310, 5994, 96, 34], 24, { font: "Arial", color: PINK, align: "right", bind: "{năm}" });
text("", [82, 6058, 323, 24], { font: SANS, size: 10, bg: PINK, radius: 9 }, "fadeIn", 0);
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [82 + i * 46.1, 6058, 46.1, 24], 14, { font: "Arial", color: BLACK }));
widget("calendar", [70, 6080, 347, 202], { ...WIDGET_STYLE, color: "#8b8b8b", accentColor: "#e8505b", calendarHeader: false, dayMarker: "brush" });
head("TIME", [20, 6296, 170, 74], 50, { align: "left" });
say("Chủ nhật ngày 10 tháng 10 năm 2027\n(Tức ngày 11 tháng 9 năm Đinh Mùi)", [172, 6316, 318, 52], 16.5, { color: BLACK, align: "left", bind: "{Thứ} ngày {ngày} tháng {tháng} năm {năm}\n({âm lịch})" });
widget("map", [63, 6400, 356, 226], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:1",
  map: { address: VENUE, placeName: HALL, buttonText: "Chỉ đường" },
});
head("ADDRESS", [22, 6645, 230, 66], 41, { align: "left" });
say(`${HALL}\n${VENUE}`, [246, 6652, 250, 52], 15, { color: BLACK, align: "left", bind: "{địa điểm lễ 1}\n{địa chỉ lễ 1}" });
photo(asset("shot-rose"), [0, 6765, 500, 331], "fadeIn", 0);
frame("fade-wide", [0, 6765, 500, 331]);

// ===========================================================================
// 9. Lời nhắn cho khách
// ===========================================================================
head("TIPS", [40, 7100, 200, 84], 56, { align: "left" });
const TIPS: [string, number][] = [
  ["Bạn điền giúp chúng mình phần phản hồi bên dưới để nhà hàng chuẩn bị đủ chỗ ngồi nhé.", 2],
  ["Bận đột xuất không đến được thì nhắn một tiếng, chúng mình hiểu mà.", 2],
  ["Khách ở xa cần chỗ nghỉ, gọi sớm để hai đứa đặt phòng gần sảnh tiệc.", 2],
  ["Sảnh có khu gửi xe miễn phí ở tầng hầm, lối vào bên hông phải.", 2],
  ["Ngày vui đông người, có chỗ nào sơ suất mong bạn bỏ qua cho.", 2],
];
let y = 7204;
TIPS.forEach(([tip, lines]) => {
  text("", [30, y + 11, 9, 9], { font: SANS, size: 10, bg: RED, radius: 4.5 }, "fadeIn", 0);
  text(tip, [51, y, 428, lines * 30], { font: SANS, size: 18, color: BLACK, shadow: false, lineHeight: 30 / 18, align: "left" }, "fadeIn", 0);
  y += lines * 30 + 14;
});

// ===========================================================================
// 10. Xác nhận tham dự, QR mừng cưới, lời cảm ơn
// ===========================================================================
y += 60;
widget("rsvp", [74, y, 347, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: "#f15b5b", buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 70;
photo(asset("note-frame", "svg"), [70, y, 360, 436], "fadeIn", 0, { alt: "Khung giấy ghi chú", objectFit: "fill" });
widget("giftQr", [104, y + 122, 280, 284], {
  ...WIDGET_STYLE,
  bindProfile: "gift:bride",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Thao Chi Hoang Long" },
});
say("Thảo Chi", [100, y + 47, 300, 64], 27, { font: "Arial", color: BLACK, bind: "{cô dâu}" });
y += 450;
say("Quét mã để gửi quà mừng\ntới chúng mình nhé", [120, y, 260, 38], 13, { color: BLACK });
y += 66;
say("Cảm ơn bạn đã đọc đến tận đây.\nCó bạn đến chung vui,\nngày của chúng mình mới trọn.\nHẹn gặp bạn ở sảnh tiệc!", [50, y, 400, 146], 18, { color: BLACK });
y += 176;
photo(asset("sketch-couple"), [162, y, 176, 222], "fadeIn", 0, { alt: "Tranh màu nước", objectFit: "contain", opacity: 0.38 });
head("THANK YOU", [70, y + 58, 360, 76], 50, {});
y += 262;

const HEIGHT = y;

export const silverWhiteTemplate: Template = {
  id: "silver-white",
  name: "Trắng bạc",
  thumbnail: asset("front"),
  category: "wedding",
  accent: RED,
  code: "W017",
  tier: "FREE",
  description:
    "Thiệp nền lụa trắng: ảnh studio trong khung bốn cánh có chữ chạy vòng, tựa chữ hoa mảnh, thơ viết tay, ảnh bầu dục với đếm ngược xếp dọc, lịch viền hồng và khung QR kiểu tờ ghi chú.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: "#fbfbfb",
    backgroundImage: asset("silk"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
