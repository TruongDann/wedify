/**
 * Mẫu "Báo hỷ hoa sen" — nền ngà ánh xanh, sen hồng màu nước, sen vẽ nét vàng, thẻ trắng bo góc viền rêu,
 * chữ hỷ tròn đỏ, hai lễ có ngày âm lịch và lịch khung xanh rêu.
 *
 * Ảnh trong public/assets/images/templates/lotus-blessing: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { layoutRsvp, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/lotus-blessing/${name}.${ext}`;

// Bảng màu chung
const IVORY = "#fbfff5";
const MOSS = "#5a6946";
const BLACK = "#0f0f0f";
const GREY = "#6f6f6f";

// Font chung
const THIN = "PCMP-VIP-Logate";
const NAME = "FTV VIP Anisa Signature";
const TALL = "UTM Cafeta";
const SOFT = "SVN-Mightiest";
const SERIF = "Cormorant Garamond Gnosis";
const BLOCK = "PCMP Alton JNL";
const FLASH = "VL Flash Back";

const WEDDING_DATE = "2027-11-28T10:00";
const HALL = "Số 35 Đường Thanh Niên, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("lob", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: "Arial", size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const tall = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { font: TALL, ...style });
const name = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) => say(content, box, size, { font: NAME, ...style }, delay);
const flower = (file: string, box: Box, alt: string, delay = 0, extra = {}) => photo(asset(file), box, "fadeIn", delay, { alt, objectFit: "contain", ...extra });
const petal = (n: number, box: Box, delay = 0) => photo(asset(`petal-${n}`), box, "slideDown", delay, { alt: "Cánh sen", objectFit: "contain" });
const wash = (file: string, box: Box) => photo(asset(file, "svg"), box, "none", 0, { alt: "Vệt màu nước", objectFit: "fill" });
/** Thẻ trắng bo góc lớn, viền rêu mảnh */
const card = (top: number, height: number) =>
  text("", [24, top, 456, height], { font: "Arial", size: 10, bg: WHITE, radius: 54, outline: { width: 1, color: MOSS } }, "fadeIn", 0);

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: MOSS,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: sen hồng màu nước
// ===========================================================================
wash("wash-pink", [330, -90, 290, 290]);
wash("wash-green", [-150, 560, 320, 300]);
flower("leaf-top", [-52, -46, 178, 172, 8], "Lá sen màu nước");
petal(1, [352, 42, 40, 58], 0.2);
petal(2, [40, 150, 54, 44, 10], 0.4);
petal(3, [474, 476, 48, 50], 0.6);
petal(4, [58, 504, 46, 52], 0.5);
petal(1, [144, 676, 40, 58, -14], 0.7);
say("THIỆP BÁO HỶ", [13, 203, 475, 81], 45, { font: THIN });
name("Khánh Vy & Đình Phong", [6, 303, 488, 98], 58, { bind: "{cô dâu} & {chú rể}" });
say("28.11.2027", [13, 440, 475, 56], 35, { font: THIN, spacing: 2, bind: "{ngày}.{tháng}.{năm}" }, 0.2);
flower("lotus-group", [262, 532, 246, 242], "Sen hồng màu nước", 0.2);

// ===========================================================================
// 2. Thẻ báo tin của hai gia đình
// ===========================================================================
card(819, 456);
const family = (left: number, side: string, parents: string, bind: string, city: string) => {
  tall(`${side}\n${parents}`, [left, 854, 186, 87], 18, { bind: `${side}\n${bind}` });
  say(city, [left, 943, 186, 26], 17, { font: SERIF, bold: true });
};
family(37, "NHÀ TRAI", "ÔNG: VŨ QUANG THÁI\nBÀ: HỒ THỊ LAN", "ÔNG: {BỐ CHÚ RỂ}\nBÀ: {MẸ CHÚ RỂ}", "Tây Hồ, Hà Nội");
family(283, "NHÀ GÁI", "ÔNG: ĐỖ VĂN KHOA\nBÀ: LÝ THU HẰNG", "ÔNG: {BỐ CÔ DÂU}\nBÀ: {MẸ CÔ DÂU}", "Hoàn Kiếm, Hà Nội");
photo(asset("song-hy", "svg"), [210, 863, 80, 80], "zoom", 0.1, { alt: "Song hỷ", objectFit: "contain" });
say("Trân trọng báo tin lễ thành hôn của", [12, 989, 475, 36], 22, { font: SOFT });
flower("gold-lotus-2", [22, 1118, 122, 150], "Sen vẽ nét vàng");
flower("gold-lotus-1", [352, 1106, 126, 164], "Sen vẽ nét vàng");
name("Vũ Đình Phong", [60, 1044, 380, 62], 56, { bind: "{chú rể}" });
name("&", [200, 1110, 100, 60], 52);
name("Đỗ Khánh Vy", [60, 1173, 380, 65], 56, { bind: "{cô dâu}" });

// ===========================================================================
// 3. Ảnh hoàng hôn, thư mời hai lễ
// ===========================================================================
photo(asset("shot-dusk"), [0, 1325, 500, 333], "fadeIn", 0);
photo(asset("fade-ivory", "svg"), [0, 1540, 500, 120], "none", 0, { alt: "Vệt mờ chân ảnh", objectFit: "fill" });
say("THƯ MỜI THAM DỰ TIỆC CƯỚI", [12, 1639, 475, 42], 26, { font: SOFT, color: MOSS, bold: true });
petal(3, [-14, 1690, 66, 50, -10], 0.2);
flower("lotus-side", [404, 1836, 150, 240], "Sen hồng màu nước", 0.1);
const ceremony = (order: number, top: number, title: string, time: string, lunar: string, place: string) => {
  tall(title, [12, top, 475, 54], 34);
  say(time, [12, top + 57, 475, 32], 20, { bind: `{giờ lễ ${order}} - {Thứ lễ ${order}}` });
  tall("28.11.2027", [12, top + 92, 475, 48], 30, { spacing: 2, bind: `{ngày lễ ${order}}` });
  say(`(${lunar})`, [12, top + 145, 475, 26], 16, { italic: true, color: GREY, bind: `({âm lịch lễ ${order}})` });
  say(place, [12, top + 186, 475, 32], 20, { bind: `{địa điểm lễ ${order}}` });
};
ceremony(1, 1714, "LỄ THÀNH HÔN", "10:00 - Chủ Nhật", "Tức ngày 1 tháng 11 năm Đinh Mùi", "Tư gia nhà trai");
photo(asset("gold-divider"), [130, 1944, 240, 54], "zoom", 0, { alt: "Vạch hoa sen vàng", objectFit: "contain" });
ceremony(2, 2021, "TIỆC MỪNG CƯỚI", "17:30 - Chủ Nhật", "Tức ngày 1 tháng 11 năm Đinh Mùi", "Nhà hàng Sen Hồ Tây");
flower("gold-lotus-1", [-34, 2112, 130, 170], "Sen vẽ nét vàng");

// ===========================================================================
// 4. Bản đồ, lịch khung rêu
// ===========================================================================
flower("gold-lotus-3", [388, 2446, 140, 170, 12], "Sen vẽ nét vàng");
text("", [54, 2254, 400, 276], { font: "Arial", size: 10, bg: WHITE, radius: 26, outline: { width: 1, color: MOSS } }, "fadeIn", 0);
widget("map", [55, 2255, 398, 274], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 25,
  bindProfile: "ceremony:2",
  map: { address: HALL, placeName: "Nhà hàng Sen Hồ Tây", buttonText: "Xem bản đồ" },
});
say("CHỈ ĐƯỜNG", [161, 2571, 178, 47], 18, {
  font: BLOCK,
  color: IVORY,
  bg: MOSS,
  radius: 23.5,
  lineHeight: 47 / 18,
  click: { type: "link", url: mapDirectionsUrl(HALL) },
  profile: "ceremony:2",
});
petal(2, [34, 2628, 40, 34, 20], 0.2);
shape("rectangle", [96, 2712, 358, 334], { fill: WHITE, stroke: MOSS, strokeWidth: 2 }, "fadeIn", 0);
[2771, 2951].forEach((at) => text("", [91, at, 12, 38], { font: "Arial", size: 10, bg: MOSS, radius: 6 }, "fadeIn", 0));
say("11", [121, 2726, 80, 40], 24, { color: MOSS, align: "left", bind: "{tháng}" });
say("2027", [340, 2726, 89, 40], 24, { color: MOSS, align: "right", bind: "{năm}" });
text("", [121, 2788, 308, 26], { font: "Arial", size: 10, bg: MOSS, radius: 9 }, "fadeIn", 0);
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [121 + i * 44, 2788, 44, 26], 14, { color: IVORY }));
widget("calendar", [111, 2816, 328, 222], { ...WIDGET_STYLE, color: "#7d7d7d", accentColor: "#e8505b", calendarHeader: false, dayMarker: "brush" });
flower("bud-green", [-26, 2740, 148, 270, -6], "Búp sen màu nước", 0.1);

// ===========================================================================
// 5. Xác nhận tham dự, gửi quà mừng
// ===========================================================================
let y = 3079;
// Tựa lớn đã nằm trên thẻ, nên tựa của khung chỉ là lời nhắn
const RSVP = { ...DEFAULT_RSVP_SETTINGS, title: "Bạn điền giúp chúng mình nhé", enableGuestCount: true, buttonColor: MOSS, buttonTextColor: IVORY };
const rsvpHeight = layoutRsvp(RSVP).height;
card(y, rsvpHeight + 110);
flower("gold-lotus-2", [28, y + 10, 74, 95], "Sen vẽ nét vàng");
flower("gold-lotus-1", [406, y + rsvpHeight + 6, 70, 90], "Sen vẽ nét vàng");
tall("XÁC NHẬN THAM DỰ", [13, y + 18, 475, 54], 34, { color: MOSS });
widget("rsvp", [82, y + 74, 340, rsvpHeight], {
  ...WIDGET_STYLE,
  shadow: false,
  rsvp: RSVP,
});
y += rsvpHeight + 145;
tall("GỬI QUÀ MỪNG", [13, y, 475, 54], 34, { color: MOSS });
photo(asset("song-hy", "svg"), [185, y + 66, 130, 130], "zoom", 0, { alt: "Song hỷ", objectFit: "contain" });
widget("giftQr", [110, y + 214, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 18,
  shadow: true,
  bindProfile: "gift:bride",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Khanh Vy Dinh Phong" },
});
y += 590;

// ===========================================================================
// 6. Album
// ===========================================================================
flower("bud-green", [404, y + 60, 108, 170, 6], "Búp sen màu nước", 0.1);
photo(asset("shot-veil"), [61, y, 118, 158], "slideRight", 0);
say("Album", [200, y - 2, 200, 74], 56, { font: FLASH }, 0.1);
say("Ảnh cưới", [215, y + 56, 180, 30], 22, { font: "SVN-Miller Banner" }, 0.1);
photo(asset("shot-shades"), [125, y + 107, 236, 293], "zoom", 0.1);
photo(asset("shot-piggyback"), [22, y + 266, 89, 134], "slideRight", 0.1);
photo(asset("shot-cheer"), [374, y + 266, 89, 134], "slideLeft", 0.1);
photo(asset("shot-forehead"), [90, y + 416, 143, 196], "slideRight", 0);
photo(asset("shot-grass"), [252, y + 416, 143, 196], "slideLeft", 0);
flower("lotus-side", [-58, y + 600, 150, 190], "Sen hồng màu nước", 0.1);

// ===========================================================================
// 7. Lời kết, dải sen vàng
// ===========================================================================
say("HÂN HẠNH ĐƯỢC ĐÓN TIẾP!", [12, y + 667, 475, 42], 26, { font: SOFT, color: MOSS, bold: true });
name("Khánh Vy & Đình Phong", [6, y + 722, 488, 98], 58, { color: MOSS, bind: "{cô dâu} & {chú rể}" });
y += 780;
photo(asset("gold-border"), [0, y, 500, 494], "fadeIn", 0, { alt: "Dải sen vàng" });
y += 494;

const HEIGHT = y;

export const lotusBlessingTemplate: Template = {
  id: "lotus-blessing",
  name: "Báo hỷ hoa sen",
  thumbnail: asset("front"),
  category: "wedding",
  accent: MOSS,
  code: "W022",
  tier: "FREE",
  description:
    "Thiệp nền ngà với sen hồng màu nước và sen vẽ nét vàng: thẻ báo tin của hai gia đình, giờ và ngày âm lịch riêng cho từng lễ, lịch khung xanh rêu, mã QR mừng cưới và album ảnh hoàng hôn.",
  publishedAt: "2026-12-27",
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
