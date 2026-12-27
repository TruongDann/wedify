/**
 * Mẫu "Hoa hồng đỏ" — studio trắng với rèm nhung đỏ, tên viết tay nghiêng trên ảnh bìa, lịch tháng khổ lớn,
 * ảnh bo góc so le, chuyện tình trên giấy sổ tay và ảnh kết in đếm ngược.
 *
 * Ảnh trong public/assets/images/templates/crimson-drape: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/crimson-drape/${name}.${ext}`;

// Bảng màu chung
const WINE = "#8b2f30";
const BLACK = "#161515";
const INK = "#3b3232";

// Font chung
const SCRIPT = "UTM Aquarelle";
const HAND = "FTV Carlytte";
const MONO = "FTV VIP Katty Diona";
const NAME = "FTV VIP Madam Ghea";
const CONDENSED = "FTV VIP Belinda Avenue";
const TITLE = "FTV VIP Signora";
const TIME = "Mallong";
const SERIF = "Playfair Display";
const SANS = "Open Sans";

const WEDDING_DATE = "2027-12-25T10:30";
const VENUE = "Số 9 Đường Hạ Long, Bãi Cháy, Quảng Ninh";
const { elements, text, photo, shape, widget } = createBuilder("cri", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: BLACK, lineHeight: 1.4, ...style }, "fadeIn", delay);
const narrow = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) =>
  say(content, box, size, { font: CONDENSED, color: INK, lineHeight: 1.7, ...style });
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const art = (name: string, box: Box, alt: string, delay = 0) => photo(asset(name), box, "zoom", delay, { alt, objectFit: "contain" });

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: WINE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Bìa: ảnh lớn tan vào nền trắng, tên viết tay nghiêng
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 751], "fadeIn", 0);
photo("/assets/images/decor/fade-white.svg", [0, 560, 500, 192], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
say("Save The Date", [8, 6, 240, 84], 47, { font: MONO, align: "left", lineHeight: 1.6 }, 0.1);
say("Thu Hằng", [6, 478, 260, 84, -14], 42, { font: SCRIPT, lineHeight: 1.7, bind: "{tên gọi cô dâu}" }, 0.2);
say("&", [120, 548, 140, 62, -14], 34, { font: MONO, lineHeight: 1.6 }, 0.2);
say("Minh Trí", [108, 596, 260, 84, -13], 42, { font: SCRIPT, lineHeight: 1.7, bind: "{tên gọi chú rể}" }, 0.3);

// ===========================================================================
// 2. Lịch tháng khổ lớn
// ===========================================================================
say("Our wedding day", [15, 744, 250, 64], 38, { font: HAND, align: "left", lineHeight: 1.5 });
say("Tháng 12", [296, 742, 190, 60], 34, { font: NAME, lineHeight: 1.6, bind: "Tháng {tháng}" });
widget("calendar", [0, 812, 496, 384], { ...WIDGET_STYLE, accentColor: "#d8201f", fontFamily: "Arial", calendarHeader: false, dayMarker: "brush" });

// ===========================================================================
// 3. Cô dâu, chú rể: ảnh bo góc so le
// ===========================================================================
const soft = { borderRadius: round(30), shadow: { enabled: true, x: 0, y: 4, blur: 12, color: "rgba(20,10,10,0.35)" } };
photo(asset("shot-bride"), [20, 1212, 343, 443], "slideRight", 0, soft);
photo(asset("fade-foot"), [20, 1455, 343, 200], "fadeIn", 0.1, { alt: "Lớp mờ", objectFit: "fill", borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 30, bottomRight: 30 } });
const label = (role: string, name: string, bind: string, birthday: string, left: number, top: number) => {
  say(role, [left, top, 200, 50], 31, { font: HAND, align: "left", color: WHITE, lineHeight: 1.5 }, 0.2);
  say(name, [left, top + 42, 260, 50], 30, { font: NAME, align: "left", color: WHITE, lineHeight: 1.6, bind }, 0.2);
  say(birthday, [left + 2, top + 90, 190, 30], 20, { align: "left", color: WHITE, bold: true }, 0.2);
};
label("Cô dâu", "THU HẰNG", "{TÊN GỌI CÔ DÂU}", "20.08.2001", 48, 1520);
photo(asset("shot-shoulder"), [155, 1704, 321, 437], "slideLeft", 0, soft);
photo(asset("fade-foot"), [155, 1941, 321, 200], "fadeIn", 0.1, { alt: "Lớp mờ", objectFit: "fill", borderRadius: { topLeft: 0, topRight: 0, bottomLeft: 30, bottomRight: 30 } });
label("Chú rể", "MINH TRÍ", "{TÊN GỌI CHÚ RỂ}", "06.05.1998", 188, 2006);

// ===========================================================================
// 4. Chuyện tình trên giấy sổ tay
// ===========================================================================
photo(asset("notes"), [-2, 2136, 504, 494], "slideUp", 0, { alt: "Giấy sổ tay", objectFit: "contain" });
narrow("OUR LOVE STORY", [126, 2172, 260, 50, 8], 26, { align: "left", color: BLACK });
narrow(
  "Tụi mình quen nhau trong một chiều mưa,\nchung mái hiên mà ngại chẳng dám chào.\nAnh đưa ô rồi chạy về ướt nhẹp,\nhôm sau em mang trả, kèm ly trà gừng.\nCái ô ấy giờ vẫn treo ở cửa,\nchỉ khác là nhà đã có hai người.",
  [104, 2234, 316, 214, 8],
  15.5,
  { align: "left", color: BLACK, lineHeight: 2 },
);
narrow("Và rồi tụi mình cưới nhau.\nMưa hay nắng cũng về chung một lối.", [72, 2515, 290, 54, -2], 15, { align: "left", color: BLACK, lineHeight: 1.6 });

// ===========================================================================
// 5. Hai bên gia đình, giờ tiệc và địa điểm
// ===========================================================================
const family = (left: number, title: string, parents: string, bind: string, city: string) => {
  say(title, [left, 2668, 236, 38], 25, { font: "Arial", bold: true });
  say(parents, [left, 2722, 236, 60], 19, { lineHeight: 1.45, bind });
  say(city, [left, 2778, 236, 30], 19);
};
family(4, "Nhà Trai", "Ông: Hoàng Minh Phúc\nBà: Đỗ Thị Thu", "Ông: {bố chú rể}\nBà: {mẹ chú rể}", "TP. Hà Nội");
family(260, "Nhà Gái", "Ông: Lương Anh Tài\nBà: Bùi Thanh Mai", "Ông: {bố cô dâu}\nBà: {mẹ cô dâu}", "TP. Quảng Ninh");
say("Trân trọng kính mời", [20, 2832, 460, 34], 20, { italic: true });
say(GUEST_NAME_TOKEN, [20, 2860, 460, 62], 34, { font: SCRIPT, lineHeight: 1.7 });
say("Thu Hằng", [30, 2934, 440, 108], 58, { font: SCRIPT, color: WINE, lineHeight: 1.7, bind: "{tên gọi cô dâu}" }, 0.1);
say("&", [30, 3028, 440, 76], 48, { font: "FTV VIP The Hamstter", lineHeight: 1.5 }, 0.1);
say("Minh Trí", [30, 3096, 440, 108], 58, { font: SCRIPT, color: WINE, lineHeight: 1.7, bind: "{tên gọi chú rể}" }, 0.1);
narrow("TIỆC MỪNG LỄ THÀNH HÔN", [20, 3216, 460, 52], 27, { bold: true });
narrow("VÀO LÚC 10:30 THỨ BẢY", [20, 3264, 460, 44], 21, { bold: true, bind: "VÀO LÚC {giờ} {THỨ}" });
[3312, 3396].forEach((top) => [22, 306].forEach((left) => block([left, top, 172, 1.2], "#5d5555")));
narrow("THÁNG 12", [18, 3328, 180, 58], 29, { bold: true, bind: "THÁNG {tháng}" });
narrow("25", [190, 3308, 120, 140], 80, { color: WINE, bold: true, bind: "{ngày}" });
narrow("NĂM 2027", [302, 3328, 180, 58], 29, { bold: true, bind: "NĂM {năm}" });
narrow("(Tức ngày 28 tháng 11 năm Đinh Mùi)", [20, 3408, 460, 42], 21, { bind: "({âm lịch})" });
say("TẠI KHÁCH SẠN VỊNH XANH", [15, 3478, 470, 36], 22, { font: SANS, bind: "TẠI {ĐỊA ĐIỂM LỄ 2}" });
widget("map", [44, 3530, 412, 290], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Khách sạn Vịnh Xanh", buttonText: "Chỉ đường" },
});
say(`Địa chỉ: ${VENUE}`, [20, 3840, 460, 30], 16.5, { font: SANS, bind: "Địa chỉ: {địa chỉ lễ 2}" });

// ===========================================================================
// 6. Ảnh lớn, lịch trình
// ===========================================================================
photo(asset("shot-play"), [0, 3920, 500, 701], "fadeIn", 0);
say("Timeline", [100, 4640, 300, 88], 50, { font: TITLE, lineHeight: 1.6 });
const SCHEDULE: [string, string, string, string?][] = [
  ["sticker-hands", "09:30", "Đón tiếp khách"],
  ["sticker-ring", "10:00", "Lễ thành hôn", "{giờ lễ 1}"],
  ["sticker-toast", "10:30", "Khai tiệc", "{giờ lễ 2}"],
];
SCHEDULE.forEach(([icon, time, name, bind], i) => {
  const top = 4744 + i * 122;
  art(icon, [36, top, 84, 84], name, i * 0.1);
  say(time, [130, top - 4, 240, 46], 26, { font: TIME, lineHeight: 1.6, bind });
  say(name, [130, top + 38, 240, 46], 26, { font: TIME, lineHeight: 1.6 });
});

// ===========================================================================
// 7. Xác nhận tham dự, hộp quà mừng
// ===========================================================================
narrow("NHẮN GIÚP TỤI MÌNH MỘT CÂU TRƯỚC NGÀY CƯỚI\nĐỂ GIA ĐÌNH CHUẨN BỊ CHỖ NGỒI CHU ĐÁO.\nCẢM ƠN BẠN NHIỀU!", [15, 5116, 470, 108], 17, { color: BLACK, lineHeight: 2 });
let y = 5250;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: WINE, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 56;
art("gift", [200, y, 100, 100], "Hộp quà");
say("Hộp yêu thương", [100, y + 104, 300, 48], 27, { font: TITLE, lineHeight: 1.6 });
y += 166;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 16,
  shadow: true,
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Thu Hang Minh Tri" },
});
y += 390;

// ===========================================================================
// 8. Đếm ngược và lời cảm ơn trên ảnh kết
// ===========================================================================
photo(asset("shot-end"), [0, y, 500, 786], "fadeIn", 0);
say("Countdown", [120, y + 4, 340, 96], 54, { font: TITLE, color: WHITE, lineHeight: 1.6 }, 0.1);
widget("countdown", [150, y + 98, 320, 76], { ...WIDGET_STYLE, accentColor: WHITE, color: BLACK, borderRadius: 5, fontFamily: "Arial", countdownStyle: "small" });
narrow("Cảm ơn bạn đã dành cho tụi mình\nmột ngày giữa bao nhiêu bận rộn.\nCó bạn ở đó, ngày vui mới đủ đầy.", [130, y + 188, 336, 96], 16.5, { color: WHITE, lineHeight: 1.85 });
say("forever", [300, y + 278, 170, 56], 32, { font: SCRIPT, color: WHITE, lineHeight: 1.7 }, 0.2);
y += 786;

export const crimsonDrapeTemplate: Template = {
  id: "crimson-drape",
  name: "Hoa hồng đỏ",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W013",
  tier: "FREE",
  description:
    "Thiệp trắng đỏ nồng nàn: ảnh studio bên rèm nhung và hoa hồng, tên viết tay trên ảnh bìa, lịch tháng khổ lớn, chuyện tình trên giấy sổ tay và đếm ngược trên ảnh kết.",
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
