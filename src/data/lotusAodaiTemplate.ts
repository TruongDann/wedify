/**
 * Mẫu "Áo dài hoa sen" — bìa cặp đôi mặc áo dài và áo Nhật Bình, hoa sen vẽ màu nước, chữ hồng sen và xanh lá sen,
 * hai buổi lễ và tiệc tách riêng, lịch trên nền xanh, album tiệc vườn.
 *
 * Ảnh trong public/assets/images/templates/lotus-aodai: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/lotus-aodai/${name}.${ext}`;

// Bảng màu chung
const PAPER = "#fffdf5";
const LEAF = "#4c794b";
const LOTUS = "#d6789a";

// Font chung
const DISPLAY = "FTV VIP Chetta Vissto";
const DATE = "FTV VIP Alisheia";
const SCRIPT = "UTM Edwardian";
const HAND = "PCMP Alexandria Signature";
const FLOW = "UVN Hoa Tay-1";
const SERIF = "Lora";

const WEDDING_DATE = "2027-06-20T17:30";
const HOME = "Số 27 Phan Đăng Lưu, Phú Hòa, TP. Huế";
const HALL = "Số 5 Lê Lợi, Vĩnh Ninh, TP. Huế";
const { elements, text, photo, shape, widget } = createBuilder("lot", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: LEAF, lineHeight: 1.4, ...style }, "fadeIn", delay);
const lotus = (name: "row" | "tall" | "cluster", box: Box, delay = 0, flipX = false) =>
  photo(asset(`pink-lotus-${name}`), box, "fadeIn", delay, { alt: "Hoa sen màu nước", objectFit: "contain", flipX });
const button = (label: string, top: number, address: string, profile: string) =>
  say(label, [132, top, 236, 38], 18, { color: WHITE, bg: LEAF, radius: 19, lineHeight: 2.1, shadow: false, click: { type: "link", url: mapDirectionsUrl(address) }, profile });

const WIDGET_STYLE = {
  color: LEAF,
  accentColor: LEAF,
  backgroundColor: "transparent",
  borderRadius: 8,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: áo dài và áo Nhật Bình
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 744], "fadeIn", 0);
say("Minh Khôi", [0, 6, 500, 90], 54, { font: DISPLAY, color: WHITE, lineHeight: 1.5, bind: "{tên gọi chú rể}" }, 0.1);
say("Hà Anh", [0, 66, 500, 90], 54, { font: SCRIPT, color: WHITE, lineHeight: 1.5, bind: "{tên gọi cô dâu}" }, 0.2);

// ===========================================================================
// 2. Lời ngỏ, ảnh studio hồng, hai bên gia đình
// ===========================================================================
lotus("tall", [372, 742, 216, 232, -28], 0.1, true);
say("Our wedding", [0, 768, 500, 76], 50, { font: SCRIPT, lineHeight: 1.5 });
say("20.06.2027", [0, 838, 500, 46], 28, { font: DISPLAY, color: LOTUS, lineHeight: 1.5, bind: "{ngày cưới}" });
say("SEN NỞ ĐÚNG MÙA, NGƯỜI THƯƠNG ĐÚNG LÚC\nHAI NHÀ CHUNG MỘT NIỀM VUI\nMỜI BẠN VỀ HUẾ UỐNG CHÉN RƯỢU HỒNG", [6, 910, 488, 80], 17.5, { lineHeight: 1.42 });
photo(asset("shot-pink"), [93, 1012, 314, 442], "zoom", 0);
const family = (left: number, title: string, parents: string, bind: string) => {
  say(title, [left, 1488, 236, 28], 17, { color: LOTUS, bold: true });
  say(parents, [left, 1518, 236, 52], 16.5, { lineHeight: 1.5, bind });
};
family(8, "NHÀ TRAI", "Ông: Tôn Thất Đức\nBà: Lê Thị An", "Ông: {bố chú rể}\nBà: {mẹ chú rể}");
family(256, "NHÀ GÁI", "Ông: Nguyễn Tuấn Hải\nBà: Trần Thị Bích", "Ông: {bố cô dâu}\nBà: {mẹ cô dâu}");
photo(asset("song-hy", "svg"), [157, 1590, 186, 192], "fadeIn", 0, { alt: "Chữ song hỷ", objectFit: "contain" });
say("MINH KHÔI", [0, 1608, 500, 90], 58, { font: DISPLAY, color: LOTUS, lineHeight: 1.4, bind: "{TÊN GỌI CHÚ RỂ}" }, 0.1);
say("HÀ ANH", [0, 1686, 500, 90], 58, { font: DISPLAY, color: LOTUS, lineHeight: 1.4, bind: "{TÊN GỌI CÔ DÂU}" }, 0.2);
say("TRÂN TRỌNG KÍNH MỜI", [0, 1820, 500, 34], 19, { font: DISPLAY, color: LOTUS, bold: true, lineHeight: 1.5 });
say(GUEST_NAME_TOKEN, [20, 1874, 460, 56], 32, { font: "PCMP-Activists", color: "#222222", lineHeight: 1.6 }, 0.1);

// ===========================================================================
// 3. Tiệc chung vui và lễ thành hôn
// ===========================================================================
const event = (top: number, n: 1 | 2, title: string, time: string, lunar: string, place: string, address: string) => {
  say(title, [0, top, 500, 38], 23, { bold: true });
  say(time, [0, top + 40, 500, 34], 20.5, { bind: `ĐƯỢC TỔ CHỨC VÀO LÚC {giờ lễ ${n}}, {THỨ LỄ ${n}}` });
  say("20.06.2027", [0, top + 72, 500, 112], 80, { font: DATE, color: LOTUS, lineHeight: 1.3, bind: `{ngày lễ ${n}}` }, 0.1);
  say(lunar, [0, top + 180, 500, 32], 18.5, { italic: true, bind: `({âm lịch lễ ${n}})` });
  say(place, [0, top + 222, 500, 34], 20.5, { color: LOTUS, bold: true, bind: `TẠI {ĐỊA ĐIỂM LỄ ${n}}` });
  say(address, [10, top + 264, 480, 32], 18, { bind: `{địa chỉ lễ ${n}}` });
  button("XEM CHỈ ĐƯỜNG", top + 312, address, `ceremony:${n}`);
};
const LUNAR = "(Tức ngày 16 tháng 5 năm Đinh Mùi)";
event(1959, 2, "DỰ BỮA TIỆC CHUNG VUI", "ĐƯỢC TỔ CHỨC VÀO LÚC 17:30, CHỦ NHẬT", LUNAR, "TẠI NHÀ HÀNG HỒ TỊNH TÂM", HALL);
lotus("cluster", [172, 2338, 156, 136]);
event(2488, 1, "DỰ LỄ THÀNH HÔN", "ĐƯỢC TỔ CHỨC VÀO LÚC 10:30, CHỦ NHẬT", LUNAR, "TẠI TƯ GIA NHÀ TRAI", HOME);
lotus("tall", [-44, 2786, 180, 296], 0.1);
lotus("tall", [364, 2786, 180, 296], 0.1, true);
lotus("row", [78, 2958, 344, 112], 0.2);

// ===========================================================================
// 4. Chú rể, cô dâu
// ===========================================================================
photo(asset("shot-tea"), [0, 3070, 500, 326], "fadeIn", 0);
say("Love story", [0, 3280, 500, 110], 56, { font: "FTV VIP Arcittya Begatri", color: WHITE, lineHeight: 1.6 }, 0.1);
const drop = { shadow: { enabled: true, x: 0, y: 3, blur: 9, color: "rgba(40,50,30,0.3)" } };
photo(asset("shot-bride"), [256, 3424, 233, 343], "slideLeft", 0, drop);
photo(asset("shot-groom"), [12, 3541, 213, 324], "slideRight", 0, drop);
say("Chú rể", [12, 3440, 213, 44], 22, { font: HAND, color: LOTUS, lineHeight: 1.6 });
say("MINH KHÔI", [6, 3478, 228, 50], 32, { font: DATE, lineHeight: 1.4, bind: "{TÊN GỌI CHÚ RỂ}" });
say("Cô dâu", [256, 3784, 233, 44], 22, { font: HAND, color: LOTUS, lineHeight: 1.6 });
say("HÀ ANH", [256, 3822, 233, 50], 32, { font: DATE, lineHeight: 1.4, bind: "{TÊN GỌI CÔ DÂU}" });
say(
  "Anh lớn lên bên hồ sen của ngoại, em từ thành phố về làm phim. Hôm ấy em trượt chân, cả máy quay lẫn người suýt xuống hồ, may có người giữ lại. Người ấy sau này vẫn kể mãi chuyện cũ, mỗi lần kể lại thêm một chi tiết, và lần nào em cũng cười như mới nghe lần đầu.",
  [14, 3900, 472, 136],
  15.5,
  { lineHeight: 1.65, align: "left" },
);

// ===========================================================================
// 5. Lịch cưới
// ===========================================================================
lotus("tall", [0, 4056, 206, 232], 0.1);
say("Tháng 6", [216, 4100, 260, 96], 46, { font: HAND, color: LOTUS, lineHeight: 1.7, bind: "Tháng {tháng}" });
widget("calendar", [29, 4209, 442, 300], { ...WIDGET_STYLE, color: WHITE, backgroundColor: LEAF, accentColor: "#d8201f", borderRadius: 34, calendarHeader: false, dayMarker: "brush" });

// ===========================================================================
// 6. Album tiệc vườn
// ===========================================================================
photo(asset("shot-cheer"), [17, 4577, 465, 302], "slideUp", 0);
say("ALBUM", [200, 4776, 270, 96], 68, { font: DATE, color: "#e9a3bb", align: "right", lineHeight: 1.3 }, 0.1);
photo(asset("shot-ring"), [17, 4891, 140, 174], "slideRight", 0);
say("of love", [150, 4916, 176, 120], 58, { font: FLOW, lineHeight: 1.6 }, 0.1);
photo(asset("shot-path"), [319, 4891, 163, 407], "slideLeft", 0);
photo(asset("shot-shades"), [17, 5077, 291, 453], "slideRight", 0);
photo(asset("shot-forehead"), [320, 5309, 163, 221], "slideLeft", 0);
const grid: [string, number, number][] = [
  ["shot-wave", 17, 5542],
  ["shot-heart", 256, 5542],
  ["shot-veil", 17, 5885],
  ["shot-dance", 256, 5885],
];
grid.forEach(([picture, left, top], i) => photo(asset(picture), [left, top, 227, 331], i % 2 ? "slideLeft" : "slideRight", 0));

// ===========================================================================
// 7. Xác nhận tham dự, mừng cưới, lời cảm ơn trên ảnh
// ===========================================================================
let y = 6266;
say("Nhắn giúp gia đình một câu trước ngày cưới\nđể hai họ chuẩn bị chỗ ngồi cho chu đáo.\nTrân trọng!", [0, y, 500, 92], 18.5, { color: LOTUS, lineHeight: 1.55 });
y += 116;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  color: "#33472f",
  backgroundColor: WHITE,
  borderRadius: 18,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: LOTUS, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 50;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  color: "#33472f",
  backgroundColor: WHITE,
  borderRadius: 18,
  shadow: true,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Ha Anh Minh Khoi" },
});
lotus("cluster", [16, y + 250, 128, 112], 0.1);
y += 390;
photo(asset("shot-thanks"), [0, y, 500, 365], "fadeIn", 0);
shape("rectangle", [0, y, 500, 365], { fill: "rgba(20,28,18,0.28)", stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
say("Thank you", [0, y + 146, 500, 92], 48, { font: FLOW, color: WHITE, lineHeight: 1.6 }, 0.1);
say("Cảm ơn bạn đã đường xa ghé lại, cùng hai nhà\nuống chén trà sen và nghe chúng mình kể chuyện cũ.\nHẹn gặp bạn ở Huế, mùa sen năm ấy.", [12, y + 240, 476, 90], 16, { color: WHITE, lineHeight: 1.6 }, 0.1);
y += 365;

export const lotusAodaiTemplate: Template = {
  id: "lotus-aodai",
  name: "Áo dài hoa sen",
  thumbnail: asset("front"),
  category: "wedding",
  accent: LOTUS,
  code: "W015",
  tier: "FREE",
  description:
    "Thiệp đậm chất Việt: bìa áo dài và áo Nhật Bình, hoa sen vẽ màu nước, sắc hồng sen và xanh lá sen, tách riêng lễ thành hôn và tiệc chung vui, album tiệc vườn.",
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
