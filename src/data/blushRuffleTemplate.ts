/**
 * Mẫu "Hồng phấn" — phong bì đỏ gạch chạm để mở, ảnh studio hồng phấn, khung mảnh lệch sau ảnh, khối màu hồng khói,
 * lịch cưới in trên ảnh, lịch trình nối bằng tim.
 *
 * Ảnh trong public/assets/images/templates/blush-ruffle: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { envelopeHeight } from "@/features/card/utils/envelope";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/blush-ruffle/${name}.${ext}`;

// Bảng màu chung
const PAPER = "#f9f1ef";
const WINE = "#8b2f30";
const BRICK = "#a3403d";
const ROSE = "#834343";
const PINK = "#dcb9bb";
const INK = "#3b3232";

// Font chung
const SCRIPT = "UVN Hoa Tay-1";
const HAND = "FTV Carlytte";
const CONDENSED = "FTV VIP Belinda Avenue";
const NOTE = "FTV VIP the artisan";
const SANS = "Quicksand";
const CAPS = "Arial";

const WEDDING_DATE = "2027-12-12T10:30";
const VENUE = "Số 45 Tràng Tiền, Hoàn Kiếm, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("blu", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: INK, lineHeight: 1.4, ...style }, "fadeIn", delay);
const script = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) =>
  say(content, box, size, { font: SCRIPT, bold: true, lineHeight: 1.6, ...style }, delay);
const narrow = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) =>
  say(content, box, size, { font: CONDENSED, lineHeight: 1.7, ...style });
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Khung viền mảnh để lộ sau ảnh */
const frame = (box: Box, color = WINE, width = 1.5) => text("", box, { font: SANS, size: 10, color: INK, outline: { width, color } }, "fadeIn", 0);
const art = (name: string, box: Box, alt: string, ext = "svg", delay = 0) => photo(asset(name, ext), box, "fadeIn", delay, { alt, objectFit: "contain" });
/** Chấm hồng chuyển màu cạnh tựa viết tay */
const heading = (content: string, y: number, left: number) => {
  art("dot-soft", [left, y + 4, 64, 52], "Chấm hồng");
  say(content, [left + 62, y - 10, 210, 80], 46, { font: HAND, color: WINE, align: "left", lineHeight: 1.6 }, 0.1);
};

const WIDGET_STYLE = {
  color: INK,
  accentColor: BRICK,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Tên hai bạn và phong bì chạm để mở
// ===========================================================================
say("WEDDING INVITATION", [10, 12, 480, 24], 16, { font: CAPS, color: ROSE, spacing: 6 });
say("THIỆP MỜI CƯỚI", [10, 50, 480, 40], 26, { font: CAPS, color: ROSE, spacing: 1.5 });
say("Mai Chi", [16, 104, 200, 74], 39, { font: "UVN Buc Thu", lineHeight: 1.6, bind: "{tên gọi cô dâu}" }, 0.1);
say("&", [212, 112, 76, 70], 38, { font: CONDENSED, color: WINE, lineHeight: 1.7 }, 0.1);
say("Quốc Bảo", [284, 104, 200, 74], 39, { font: "UVN Buc Thu", lineHeight: 1.6, bind: "{tên gọi chú rể}" }, 0.1);
art("song-hy-round", [223, 192, 54, 54], "Chữ song hỷ");
photo(asset("shadow-soft", "svg"), [20, 616, 460, 52], "fadeIn", 0, { alt: "Bóng phong bì", objectFit: "fill" });
widget("envelope", [50, 588 - envelopeHeight(400), 400, envelopeHeight(400)], {
  ...WIDGET_STYLE,
  color: "transparent",
  envelope: { image: asset("shot-near"), paperColor: BRICK, liningColor: "#812927", sealColor: "#9a6a3c", sealText: "", openOn: "tap", flat: true },
});
say("Chạm để mở thiệp", [100, 618, 300, 48], 25, { font: "UTM Aquarelle", color: WINE, lineHeight: 1.7 });

// ===========================================================================
// 2. Ảnh bìa, đếm ngược và lời mời trên tấm giấy mờ
// ===========================================================================
photo(asset("shot-hero"), [2, 720, 496, 697], "fadeIn", 0);
text("", [32, 1052, 436, 338], { font: SANS, size: 10, color: INK, bg: "rgba(255,247,246,0.62)" }, "fadeIn", 0);
widget("countdown", [92, 1010, 316, 78], { ...WIDGET_STYLE, color: WHITE, borderRadius: 5, fontFamily: CAPS, countdownStyle: "small" });
say("INVITATION", [38, 1112, 424, 40], 26, { font: CAPS, color: WINE, spacing: 8 });
say("Trân trọng kính mời", [50, 1160, 400, 28], 16, { color: WINE });
script(GUEST_NAME_TOKEN, [40, 1182, 420, 58], 32, { color: WINE, bold: false });
say(
  "Có những ngày chỉ đến một lần trong đời,\nvà hai đứa mình rất muốn bạn có mặt.\nCảm ơn bạn đã ở bên từ những ngày còn bỡ ngỡ\nđến hôm nay, khi chúng mình về chung một nhà.",
  [50, 1248, 400, 120],
  15.5,
  { color: WINE, lineHeight: 1.75 },
);

// ===========================================================================
// 3. Lễ thành hôn, hai bên gia đình
// ===========================================================================
const bar = (top: number, height: number) => block([51, top, 2.5, height], "#c08a88");
bar(1428, 68);
bar(1658, 56);
["Lễ", "Thành", "Hôn"].forEach((word, i) => script(word, [-8, 1502 + i * 46, 120, 48], 26, { color: "#000000" }));
script("Đặng Quốc Bảo", [100, 1482, 270, 66], 35, { color: WINE, bind: "{chú rể}" });
script("&", [156, 1536, 200, 66], 36, { color: WINE });
script("Trịnh Mai Chi", [218, 1598, 270, 66], 35, { color: WINE, bind: "{cô dâu}" });
const family = (left: number, title: string, parents: string, bind: string, city: string) => {
  narrow(title, [left, 1726, 236, 48], 24);
  say(parents, [left, 1774, 236, 62], 17, { lineHeight: 1.75, bind });
  say(city, [left, 1838, 236, 30], 17);
};
family(8, "Nhà Trai", "Ông: Đặng Văn Hòa\nBà: Phan Thị Lệ", "Ông: {bố chú rể}\nBà: {mẹ chú rể}", "TP. Hà Nội");
family(256, "Nhà Gái", "Ông: Trịnh Công Minh\nBà: Vũ Thị Hạnh", "Ông: {bố cô dâu}\nBà: {mẹ cô dâu}", "TP. Hải Phòng");

narrow("TIỆC MỪNG LỄ THÀNH HÔN", [20, 1906, 460, 52], 27, { bold: true });
narrow("VÀO LÚC 10:30 CHỦ NHẬT", [20, 1954, 460, 44], 21, { bold: true, bind: "VÀO LÚC {giờ} {THỨ}" });
[2000, 2084].forEach((top) => [17, 306].forEach((left) => block([left, top, 178, 1.2], "#8d8584")));
narrow("THÁNG 12", [14, 2016, 176, 58], 29, { bold: true, bind: "THÁNG {tháng}" });
narrow("12", [190, 1996, 120, 140], 80, { color: WINE, bold: true, bind: "{ngày}" });
narrow("NĂM 2027", [306, 2016, 180, 58], 29, { bold: true, bind: "NĂM {năm}" });
narrow("(Tức ngày 15 tháng 11 năm Đinh Mùi)", [20, 2100, 460, 42], 21, { bind: "({âm lịch})" });
narrow("ĐỊA ĐIỂM TỔ CHỨC", [20, 2152, 460, 50], 26);
narrow("NHÀ HÀNG MƯA HỒNG", [20, 2202, 460, 52], 27, { bold: true, bind: "{ĐỊA ĐIỂM LỄ 2}" });
narrow(`(${VENUE})`, [20, 2252, 460, 40], 20, { bind: "({địa chỉ lễ 2})" });
widget("map", [46, 2300, 408, 262], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Nhà hàng Mưa Hồng", buttonText: "Chỉ đường" },
});

// ===========================================================================
// 4. Lời cầu hôn trên khối hồng khói
// ===========================================================================
block([256, 2616, 244, 858], PINK);
art("dot-soft", [22, 2588, 70, 56], "Chấm hồng");
say("SWEET WEDDING", [20, 2614, 464, 34], 23, { font: CAPS, color: ROSE, spacing: 11 });
frame([135, 2684, 354, 346], "#ecd3d3", 4);
photo(asset("shot-laugh"), [150, 2699, 324, 316], "slideLeft", 0);
const loud = { color: ROSE, bold: true, spacing: 6, lineHeight: 1.3 } as const;
say("MARRY", [12, 2738, 260, 64], 46, { ...loud, align: "left", spacing: 7, shadow: true }, 0.1);
say("ME?", [52, 2836, 170, 64], 46, { ...loud, align: "left", spacing: 7, shadow: true }, 0.1);
photo(asset("shot-bride-full"), [11, 2932, 300, 450], "slideRight", 0.1);
art("hearts", [364, 3150, 124, 88], "Chùm tim", "svg", 0.1);
say("YES!", [312, 3224, 182, 64], 42, { ...loud, color: WHITE, spacing: 5 }, 0.1);
say("I DO", [312, 3294, 182, 64], 42, { ...loud, color: WHITE, spacing: 5 }, 0.1);

// ===========================================================================
// 5. Cô dâu, chú rể: ảnh lớn chồng lên khung mảnh
// ===========================================================================
heading("About us", 3416, 54);
frame([42, 3508, 176, 320]);
photo(asset("shot-bride"), [192, 3485, 292, 386], "slideLeft", 0);
script("Mai Chi", [44, 3560, 146, 50], 27, { bind: "{tên gọi cô dâu}" });
say("14/05/2000", [44, 3614, 146, 30], 16);
say("Thích trà sen, hay cười,\nkhó dậy sớm", [44, 3652, 146, 86], 17, { font: NOTE, lineHeight: 1.8 });
frame([10, 3914, 417, 228]);
photo(asset("shot-giggle"), [21, 3891, 372, 236], "slideRight", 0.1);
say("Bride", [384, 3988, 130, 46, 90], 27, { color: PINK, spacing: 4, font: CONDENSED, lineHeight: 1.6 });

heading("About us", 4182, 38);
frame([318, 4327, 170, 320]);
photo(asset("shot-groom"), [38, 4287, 306, 404], "slideRight", 0);
script("Quốc Bảo", [346, 4378, 142, 50], 27, { bind: "{tên gọi chú rể}" });
say("05/08/1998", [346, 4432, 142, 30], 16);
say("Ít nói, nấu ăn ngon,\nluôn đến đón đúng giờ", [346, 4470, 142, 86], 17, { font: NOTE, lineHeight: 1.8 });
frame([74, 4780, 370, 228]);
photo(asset("shot-seated"), [111, 4760, 367, 234], "slideLeft", 0.1);
say("Groom", [-12, 4854, 130, 46, -90], 27, { color: PINK, spacing: 4, font: CONDENSED, lineHeight: 1.6 });

// ===========================================================================
// 6. Lịch cưới in trên ảnh, lịch trình nối bằng tim
// ===========================================================================
art("dot-soft", [127, 5064, 60, 50], "Chấm hồng");
say("Save the date", [150, 5046, 280, 60], 34, { font: "Playfair Display", color: WINE, lineHeight: 1.5 });
frame([38, 5108, 440, 236]);
photo(asset("shot-calendar"), [57, 5144, 443, 670], "slideUp", 0);
text("", [436, 5030, 43, 146], { font: SANS, size: 10, color: WHITE, bg: "#df9b9f" }, "slideDown", 0.1);
say("2027 / 12", [392, 5086, 130, 34, 90], 20, { color: WHITE, shadow: false, spacing: 1, lineHeight: 1.6, bind: "{năm} / {tháng}" }, 0.1);
text("", [177, 5506, 310, 278], { font: SANS, size: 10, color: INK, bg: "rgba(255,240,240,0.6)", outline: { width: 1, color: WINE } }, "fadeIn", 0.1);
widget("calendar", [180, 5512, 304, 268], { ...WIDGET_STYLE, color: "#1f1717", accentColor: "#d8201f", fontFamily: CAPS, calendarHeader: false, dayMarker: "brush" });

block([231, 5866, 3, 218], "#a59a9a");
const SCHEDULE: [string, string, string, string?][] = [
  ["sticker-car", "09:00", "Rước dâu", "{giờ lễ 1}"],
  ["sticker-camera", "10:00", "Chụp ảnh chung"],
  ["sticker-toast", "10:30", "Khai tiệc", "{giờ lễ 2}"],
];
SCHEDULE.forEach(([icon, time, label, bind], i) => {
  const top = 5874 + i * 74;
  art(icon, [148, top - 8, 62, 52], label, "webp", i * 0.1);
  art("heart", [219, top + 5, 27, 25], "Tim", "svg", i * 0.1);
  narrow(time, [262, top - 6, 72, 40], 21, { bind, align: "left" });
  narrow(label, [330, top - 6, 166, 40], 20, { align: "left" });
});

// ===========================================================================
// 7. Ba ảnh trên nền ảnh mờ, xác nhận tham dự
// ===========================================================================
photo(asset("shot-tulle"), [0, 6112, 500, 911], "fadeIn", 0);
text("", [0, 6112, 500, 911], { font: SANS, size: 10, color: INK, bg: "rgba(249,230,228,0.55)" }, "fadeIn", 0);
text("", [38, 6148, 416, 658], { font: SANS, size: 10, color: INK, bg: "rgba(255,255,255,0.4)" }, "fadeIn", 0);
say("INVITATION", [10, 6116, 480, 30], 19, { font: CAPS, color: WHITE, spacing: 14 });
const poem = { font: HAND, color: WINE, lineHeight: 1.6 } as const;
say("I love you forever", [-108, 6310, 330, 60, 90], 36, poem, 0.1);
say("Nice to meet you", [276, 6560, 330, 60, 90], 36, poem, 0.1);
photo(asset("shot-near"), [80, 6171, 341, 225], "slideRight", 0);
photo(asset("shot-whisper"), [80, 6406, 341, 186], "slideLeft", 0);
photo(asset("shot-kiss"), [80, 6602, 341, 190], "slideRight", 0);

let y = 6838;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: "#df9b9f", buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 56;
say(
  "Chúng mình rất muốn chụp chung với bạn một tấm hình,\nnên nếu được, bạn đến sớm một chút nhé.\nNgày vui có thêm bạn là thêm một phần trọn vẹn.",
  [20, y, 460, 90],
  15.5,
  { color: "#1f1717", lineHeight: 1.8 },
);

// ===========================================================================
// 8. Hộp quà mừng, lời cảm ơn
// ===========================================================================
y += 140;
say("GỬI QUÀ MỪNG", [40, y, 420, 40], 26, { font: CAPS, color: "#cf7f84", spacing: 1 });
y += 72;
const gift = (top: number, left: boolean, side: "bride" | "groom", title: string, accountName: string, accountNumber: string, picture: string) => {
  const x = left ? 18 : 336;
  art("ring-dash", [x, top + 74, 148, 148], "Vòng nét đứt");
  photo(asset(picture), [x + 15, top + 89, 118, 118], "zoom", 0, { borderRadius: round(59) });
  widget("giftQr", [left ? 192 : 28, top, 280, 296], {
    ...WIDGET_STYLE,
    backgroundColor: "#eee7e6",
    borderRadius: 24,
    shadow: true,
    bindProfile: `gift:${side}`,
    gift: { title, bankCode: "VCB", accountNumber, accountName, note: "Mung cuoi Mai Chi Quoc Bao" },
  });
};
gift(y, true, "bride", "Cô dâu", "NGUYEN THI B", "9876543210", "avatar-bride");
y += 330;
gift(y, false, "groom", "Chú rể", "NGUYEN VAN A", "0123456789", "avatar-groom");
y += 336;
art("dancing-couple", [160, y, 180, 180], "Cô dâu chú rể khiêu vũ", "webp");
say("Thank you", [20, y + 140, 460, 150], 74, { font: "FTV VIP The Hamstter", color: WINE, lineHeight: 1.7 }, 0.2);
y += 320;

export const blushRuffleTemplate: Template = {
  id: "blush-ruffle",
  name: "Hồng phấn",
  thumbnail: asset("front"),
  category: "wedding",
  accent: BRICK,
  code: "W012",
  tier: "FREE",
  description:
    "Thiệp hồng phấn ngọt ngào: phong bì đỏ gạch chạm để mở, ảnh studio váy bồng, lời cầu hôn trên khối hồng khói, lịch cưới in trên ảnh và hộp quà hai bên.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: PAPER,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
