/**
 * Mẫu "Nhà có hỷ" — nền giấy màu nước xanh lá xô thơm, vòm trắng với trúc và đèn lồng, ảnh studio trong khung vòm,
 * hai tấm thiệp "Nhà có hỷ" cho hai gia đình, đếm ngược xếp dọc, album ảnh và lời cảm ơn trên giấy xé.
 *
 * Ảnh trong public/assets/images/templates/sage-lantern: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/sage-lantern/${name}.${ext}`;

// Bảng màu chung
const SAGE = "#96b8a6";
const GREEN = "#32533c";
const MILK = "#fffbfb";
const RED = "#b80d12";
const BLACK = "#141414";

// Font chung
const SCRIPT = "UVN Buc Thu";
const ROUND = "Fz Poppins";
const SLIM = "FTV VIP Belinda Avenue";
const DATE = "KD Moon Light";
const VERSE = "FTV VIP Monsieur La Doulaise";
const SERIF = "FTV VIP Scarlet Bradley";
const HAPPY = "UVN Hoa Tay-1";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-12-04T11:00";
const HALL = "Số 18 Đường Nguyễn Văn Trỗi, TP. Huế";
const HOME = "Số 6 Đường Chi Lăng, TP. Huế";
const { elements, text, photo, shape, widget } = createBuilder("sag", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: GREEN, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const rule = (box: Box, fill = GREEN) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Tấm phẳng có bóng đổ mềm */
const sheet = (box: Box, fill: string) =>
  shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0, shadow: { enabled: true, x: 0, y: 2, blur: 10, color: "rgba(20,40,28,0.38)" } }, "fadeIn", 0);
const art = (file: string, box: Box, alt: string, delay = 0, extra = {}) => photo(asset(file), box, "zoom", delay, { alt, objectFit: "contain", ...extra });

const WIDGET_STYLE = {
  color: GREEN,
  accentColor: GREEN,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Vòm trắng: lời mời, tên, ngày giờ
// ===========================================================================
photo(asset("arch-card", "svg"), [48, 5, 409, 600], "fadeIn", 0, { alt: "Vòm trắng", objectFit: "fill" });
photo(asset("leaf-long"), [342, 0, 132, 214, 104], "fadeIn", 0.1, { alt: "Lá xanh", objectFit: "contain" });
photo(asset("leaf-curl"), [-34, 446, 180, 142, 62], "fadeIn", 0.1, { alt: "Lá xanh", objectFit: "contain" });
photo(asset("lanterns"), [-6, -6, 158, 198], "fadeIn", 0.2, { alt: "Trúc và đèn lồng", objectFit: "contain" });
say("TRÂN TRỌNG KÍNH MỜI", [60, 54, 380, 26], 16, { font: ROUND });
say("Bạn và Người thương", [40, 84, 420, 58], 36, { font: SCRIPT, bold: true }, 0.1);
say("Tham dự Lễ Thành Hôn", [60, 161, 380, 26], 17, { font: ROUND });
say("Bảo Ngọc", [54, 203, 186, 60], 38, { font: SCRIPT, bind: "{cô dâu}" }, 0.1);
photo(asset("rings", "svg"), [236, 216, 48, 34], "zoom", 0, { alt: "Cặp nhẫn", objectFit: "contain" });
say("Trung Kiên", [276, 203, 186, 60], 38, { font: SCRIPT, bind: "{chú rể}" }, 0.1);
rule([182, 312, 4, 117]);
rule([330, 312, 4, 117]);
say("Thứ Bảy", [58, 345, 124, 46], 26, { font: SLIM, bind: "{Thứ}" });
say("Tháng 12", [186, 293, 144, 35], 23, { font: ROUND, bind: "Tháng {tháng}" });
say("04", [186, 318, 144, 90], 58, { font: DATE, bold: true, bind: "{ngày}" }, 0.1);
say("Năm 2027", [186, 401, 144, 35], 23, { font: ROUND, bind: "Năm {năm}" });
say("11h00", [336, 345, 112, 46], 26, { font: SLIM, bind: "{giờ}" });
art("couple-hug", [204, 434, 100, 96], "Cô dâu chú rể vẽ tay", 0.1);
say("Trăm năm một chuyến đò ngang\nCó nhau thì sóng dẫu sang cũng bằng", [56, 530, 396, 72], 26, { font: VERSE });

// ===========================================================================
// 2. Lời ngỏ, cửa mở, dải chữ
// ===========================================================================
say(
  "Tụi mình viết tấm thiệp này vào một tối cuối tuần,\nvừa viết vừa nhắc lại từng cái tên trong danh sách khách.\nTên bạn nằm ngay những dòng đầu tiên.\nBận mấy cũng ráng ghé nhé, để hai đứa được nâng ly\nvà nói lời cảm ơn trực tiếp.",
  [40, 612, 420, 146],
  14,
  { color: MILK },
);
art("couple-door", [140, 762, 220, 140], "Cô dâu chú rể trước cửa");
sheet([0, 898, 500, 50], GREEN);
say("Wedding Invitation", [0, 907, 500, 46], 23, { font: SLIM, color: MILK, spacing: 2 }, 0.1);

// ===========================================================================
// 3. Hai bên gia đình
// ===========================================================================
const FRAME = { borderRadius: arch(207), border: { width: 6, color: MILK, style: "solid" as const, position: "all" as const } };
const family = (right: boolean, top: number, side: string, parents: string, bindParents: string, role: string, full: string, bindName: string) => {
  photo(asset(right ? "shot-bride" : "shot-groom"), [right ? 285 : 10, top, 207, 326], right ? "slideLeft" : "slideRight", 0, FRAME);
  const align = right ? "right" : "left";
  const left = right ? 7 : 242;
  say(side, [right ? 40 : 262, top + 14, 190, 56], 30, { font: SLIM, color: MILK });
  say(parents, [left, top + 86, 252, 68], 19, { color: MILK, align, bind: bindParents });
  say(role, [left, top + 262, 252, 30], 22, { font: SERIF, color: MILK, align });
  say(full, [left, top + 290, 252, 34], 24, { font: SERIF, color: MILK, align, bind: bindName });
};
family(false, 976, "Nhà Trai", "Ông : Lương Quang Hải\nBà : Cao Thị Nga", "Ông : {bố chú rể}\nBà : {mẹ chú rể}", "Chú Rể", "Lương Trung Kiên", "{chú rể}");
art("groom-mini", [424, 1150, 64, 100], "Chú rể vẽ tay", 0.2);
family(true, 1338, "Nhà Gái", "Ông : Phan Đức Tín\nBà : Tôn Nữ Diệu", "Ông : {bố cô dâu}\nBà : {mẹ cô dâu}", "Cô Dâu", "Phan Bảo Ngọc", "{cô dâu}");
art("bride-mini", [24, 1540, 68, 98], "Cô dâu vẽ tay", 0.2);

// ===========================================================================
// 4. Hai tấm "Nhà có hỷ"
// ===========================================================================
const house = (order: number, left: number, top: number, side: string, name: string, address: string, time: string, lunar: string) => {
  photo(asset("arch-low", "svg"), [left, top, 337, 74], "fadeIn", 0, { alt: "Mái vòm trắng", objectFit: "fill" });
  sheet([left, top + 124, 337, 264], MILK);
  sheet([left, top + 73, 337, 51], SAGE);
  say("Nhà Có Hỷ", [left + 40, top + 8, 257, 62], 36, { font: HAPPY, color: RED }, 0.1);
  say(`Địa chỉ tiệc cưới ${side}`, [left, top + 75, 337, 46], 30, { font: VERSE });
  say(name, [left + 8, top + 129, 321, 46], 27, { font: SERIF, bind: `{địa điểm lễ ${order}}` });
  say(address, [left + 8, top + 176, 321, 36], 14, { color: BLACK, bind: `{địa chỉ lễ ${order}}` });
  say("Chỉ Đường", [left + 99, top + 227, 139, 42], 19, {
    font: "Arial",
    color: MILK,
    bg: GREEN,
    radius: 14,
    lineHeight: 42 / 19,
    click: { type: "link", url: mapDirectionsUrl(address) },
    profile: `ceremony:${order}`,
  });
  rule([left + 84, top + 292, 2, 50]);
  rule([left + 226, top + 292, 2, 50]);
  say(time, [left + 4, top + 297, 78, 40], 22, { font: SERIF, bind: `{giờ lễ ${order}}` });
  say("04.12.2027", [left + 86, top + 294, 140, 46], 25, { font: SERIF, bind: `{ngày lễ ${order}}` });
  say("Thứ Bảy", [left + 228, top + 297, 106, 40], 22, { font: SERIF, bind: `{Thứ lễ ${order}}` });
  say(`(${lunar})`, [left + 8, top + 350, 321, 22], 14, { color: BLACK, bind: `({âm lịch lễ ${order}})` });
};
house(1, 0, 1734, "chú rể", "Nhà hàng Tịnh Tâm", HALL, "11h00", "Tức ngày 7 tháng 11 năm Đinh Mùi");
art("couple-arm", [340, 1756, 110, 124], "Cô dâu chú rể vẽ tay", 0.1);
const gift = (left: number, top: number, whose: string) => {
  art("gift-letter", [left + 18, top, 106, 114, -3], "Phong bì mừng cưới", 0.1);
  say(`${whose}\nở cuối thiệp`, [left, top + 130, 144, 38], 14, { color: MILK });
};
gift(346, 1932, "Mã mừng Chú Rể");
house(2, 163, 2189, "cô dâu", "Tư Gia Nhà Gái", HOME, "08h30", "Tức ngày 7 tháng 11 năm Đinh Mùi");
art("couple-dance", [22, 2206, 126, 126], "Cô dâu chú rể vẽ tay", 0.1);
gift(8, 2364, "Mã mừng Cô Dâu");

// ===========================================================================
// 5. Ảnh lớn, đếm ngược, lịch
// ===========================================================================
photo(asset("shot-hero"), [0, 2576, 500, 749], "fadeIn", 0);
photo(asset("fade-top"), [0, 2575, 500, 150], "none", 0, { alt: "Vệt mờ đầu ảnh", objectFit: "fill" });
photo(asset("fade-foot"), [0, 3146, 500, 180], "none", 0, { alt: "Vệt mờ chân ảnh", objectFit: "fill" });
widget("countdown", [7, 2634, 72, 284], { ...WIDGET_STYLE, color: MILK, fontFamily: "Arial", countdownStyle: "column" });
sheet([200, 3003, 300, 283], "rgba(196,216,205,0.72)");
widget("calendar", [203, 3006, 294, 278], { ...WIDGET_STYLE, fontFamily: "Arial", accentColor: "#e8505b", calendarHeader: false, dayMarker: "brush" });

// ===========================================================================
// 6. Xác nhận tham dự
// ===========================================================================
let y = 3345;
const RSVP = { ...DEFAULT_RSVP_SETTINGS, enableGuestCount: true, buttonColor: GREEN, buttonTextColor: MILK };
widget("rsvp", [28, y, 316, layoutRsvp(RSVP).height], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 6,
  rsvp: RSVP,
});
y += layoutRsvp(RSVP).height;
art("couple-dip", [352, y - 140, 136, 126], "Cô dâu chú rể khiêu vũ", 0.1);
y += 66;

// ===========================================================================
// 7. Album ảnh cưới
// ===========================================================================
sheet([32, y, 436, 54], SAGE);
say("Album ảnh cưới", [32, y, 436, 54], 38, { font: HAPPY, color: BLACK }, 0.1);
y += 65;
photo(asset("shot-lift"), [9, y, 141, 198], "slideRight", 0);
photo(asset("shot-side"), [157, y, 197, 198], "zoom", 0);
photo(asset("shot-stand"), [361, y, 131, 198], "slideLeft", 0);
photo(asset("shot-temple"), [9, y + 205, 483, 321], "fadeIn", 0);
photo(asset("shot-cheek"), [9, y + 533, 240, 368], "slideRight", 0);
photo(asset("shot-bouquet"), [255, y + 533, 237, 368], "slideLeft", 0);
photo(asset("shot-wide"), [9, y + 908, 240, 350], "slideRight", 0);
photo(asset("shot-hug"), [255, y + 908, 237, 171], "slideLeft", 0);
photo(asset("shot-floor"), [255, y + 1086, 237, 172], "slideLeft", 0.1);
y += 1300;

// ===========================================================================
// 8. Mừng cưới, lời cảm ơn trên giấy xé
// ===========================================================================
sheet([32, y, 436, 54], SAGE);
say("Mừng cưới", [32, y, 436, 54], 38, { font: HAPPY, color: BLACK }, 0.1);
y += 74;
const qr = (left: number, who: string, note: string) =>
  widget("giftQr", [left, y, 226, 290], {
    ...WIDGET_STYLE,
    backgroundColor: WHITE,
    borderRadius: 8,
    bindProfile: `gift:${who}`,
    gift: { title: who === "groom" ? "Chú rể" : "Cô dâu", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note },
  });
qr(16, "groom", "Mung cuoi Trung Kien");
qr(258, "bride", "Mung cuoi Bao Ngoc");
y += 326;
photo(asset("note-paper"), [4, y, 492, 500], "fadeIn", 0, { alt: "Giấy xé từ sổ", objectFit: "contain" });
say(
  "Cảm ơn bạn đã đọc đến trang cuối.\nCưới xong tụi mình vẫn ở chỗ cũ,\nvẫn cái bàn tròn kê sát cửa sổ,\nvẫn ấm trà lúc nào cũng nóng.\nHôm nào tiện đường, bạn cứ ghé,\nngồi lại ăn với hai đứa bữa cơm.\nCòn trước mắt thì mình hẹn nhau\nở tiệc cưới, nhớ đến sớm nha!",
  [146, y + 130, 310, 256, 7],
  17,
  { align: "left" },
);
say("Bảo Ngọc & Trung Kiên", [150, y + 386, 270, 60, 7], 27, { font: HAPPY, bind: "{cô dâu} & {chú rể}" }, 0.2);
y += 530;

const HEIGHT = y;

export const sageLanternTemplate: Template = {
  id: "sage-lantern",
  name: "Nhà có hỷ",
  thumbnail: asset("front"),
  category: "wedding",
  accent: GREEN,
  code: "W023",
  tier: "FREE",
  description:
    "Thiệp nền giấy màu nước xanh lá: vòm trắng với trúc và đèn lồng, ảnh studio trong khung vòm, thiệp \"Nhà có hỷ\" riêng cho hai gia đình, đếm ngược xếp dọc, lịch trên ảnh, album và lời cảm ơn trên giấy xé.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: SAGE,
    backgroundImage: asset("paper"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
