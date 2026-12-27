/**
 * Mẫu "Phong lan xanh rêu" — nền giấy sần màu kem, phong bì xanh rêu chạm để mở, nhành lan trắng rủ, ảnh đồi cỏ,
 * hai ảnh chụp lấy liền đặt nghiêng, lịch cưới in trên sườn đồi và album ghép so le.
 *
 * Ảnh trong public/assets/images/templates/moss-orchid: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { envelopeHeight } from "@/features/card/utils/envelope";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/moss-orchid/${name}.${ext}`;

// Bảng màu chung
const PAPER = "#f0ede6";
const MOSS = "#465c3d";
const PINE = "#3a4a3a";
const OLIVE = "#4b5320";
const IVORY = "#faf7f7";

// Font chung
const SCRIPT = "UVN Hoa Tay-1";
const LARGE = "Monsieur La Doulaise";
const DISPLAY = "FTV VIP Soul Note Display";
const PLACE = "FTV VIP Scarlet Bradley";
const SOFT = "FTV VIP Summerfun";
const SERIF = "Playfair Display";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-11-21T09:00";
const VENUE = "Thôn Đồi Chè, Tân Cương, TP. Thái Nguyên";
const { elements, text, photo, shape, widget, polaroid } = createBuilder("mos", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: PINE, lineHeight: 1.4, ...style }, "fadeIn", delay);
const script = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) =>
  say(content, box, size, { font: SCRIPT, color: OLIVE, lineHeight: 1.6, ...style }, delay);
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const orchid = (name: "hang" | "stem" | "bloom", box: Box, delay = 0, flipX = false) =>
  photo(asset(`white-orchid-${name}`), box, "fadeIn", delay, { alt: "Hoa lan trắng", objectFit: "contain", flipX });
const art = (name: string, box: Box, alt: string, delay = 0) => photo(asset(name, "svg"), box, "fadeIn", delay, { alt, objectFit: "contain" });

const WIDGET_STYLE = {
  color: PINE,
  accentColor: MOSS,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Tựa viết tay, phong bì chạm để mở
// ===========================================================================
orchid("bloom", [378, 74, 132, 146, 8], 0.1);
orchid("hang", [-46, 58, 160, 292], 0, true);
say("Save our date", [30, 6, 440, 116], 58, { font: "UTM Aquarelle", color: MOSS, lineHeight: 1.7 });
photo(asset("shadow-soft", "svg"), [48, 536, 404, 48], "fadeIn", 0, { alt: "Bóng phong bì", objectFit: "fill" });
widget("envelope", [75, 512 - envelopeHeight(350), 350, envelopeHeight(350)], {
  ...WIDGET_STYLE,
  color: "transparent",
  envelope: { image: asset("shot-letter"), paperColor: MOSS, liningColor: "#36482f", sealColor: "#a4643f", sealText: "", openOn: "tap", flat: true },
});
say("Chạm để mở thiệp", [80, 538, 340, 48], 26, { font: "FTV VIP Signora", color: OLIVE, lineHeight: 1.6 });
photo(asset("shot-walk"), [0, 662, 500, 330], "fadeIn", 0);

// ===========================================================================
// 2. Hai bên gia đình, tên hai bạn, giờ tiệc
// ===========================================================================
say("Nhà Trai", [6, 1030, 214, 38], 25, { align: "right", bold: true });
say("Nhà Gái", [280, 1030, 214, 38], 25, { align: "left", bold: true });
art("icon-hearts", [234, 1032, 32, 32], "Hai trái tim");
block([240, 1068, 21, 104], MOSS);
shape("circle", [246, 1076, 9, 9], { fill: PAPER, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
art("song-hy", [243, 1148, 15, 15], "Chữ song hỷ");
say("Ông Hoàng Xuân Lâm\nBà Ngô Thị Thu", [6, 1082, 222, 54], 18, { align: "right", bind: "Ông {bố chú rể}\nBà {mẹ chú rể}" });
say("Ông Phan Đức Kiên\nBà Lê Hồng Vân", [272, 1082, 222, 54], 18, { align: "left", bind: "Ông {bố cô dâu}\nBà {mẹ cô dâu}" });
say("TP. Thái Nguyên", [6, 1140, 222, 28], 17, { align: "right", italic: true });
say("TP. Hải Phòng", [272, 1140, 222, 28], 17, { align: "left", italic: true });
orchid("stem", [262, 1184, 226, 134]);
const name = { font: DISPLAY, bold: true, lineHeight: 1.6 } as const;
say("HẢI LÂM", [27, 1194, 300, 78], 44, { ...name, align: "left", bind: "{TÊN GỌI CHÚ RỂ}" }, 0.1);
say("&", [130, 1264, 200, 76], 44, name, 0.1);
say("YẾN CHI", [170, 1330, 284, 78], 44, { ...name, align: "right", bind: "{TÊN GỌI CÔ DÂU}" }, 0.1);
say("TRÂN TRỌNG KÍNH MỜI", [40, 1416, 420, 32], 21, { font: "Times New Roman" });
say(GUEST_NAME_TOKEN, [20, 1452, 460, 72], 42, { font: "FTV Carlytte", color: "#a81f1f", lineHeight: 1.6 }, 0.1);
say("THAM DỰ TIỆC CHUNG VUI\nCÙNG GIA ĐÌNH CHÚNG TÔI", [6, 1556, 488, 76], 24.5, { font: SERIF, color: OLIVE, lineHeight: 1.45 });
say("09:00, CHỦ NHẬT", [40, 1664, 420, 44], 29, { bind: "{giờ}, {THỨ}" });
[1725, 1782].forEach((top) => [10, 308].forEach((left) => block([left, top, 178, 1.6], PINE)));
say("THÁNG 11", [6, 1728, 184, 54], 33, { bind: "THÁNG {tháng}" });
say("21", [186, 1700, 128, 104], 78, { lineHeight: 1.3, bind: "{ngày}" });
say("NĂM 2027", [310, 1728, 184, 54], 33, { bind: "NĂM {năm}" });
say("(Tức ngày 24 tháng 10 năm Đinh Mùi)", [30, 1814, 440, 32], 19, { bind: "({âm lịch})" });
say("Hôn lễ được tổ chức tại", [40, 1862, 420, 34], 22, { bold: true });
say("TƯ GIA NHÀ TRAI", [20, 1908, 460, 70], 40, { font: PLACE, lineHeight: 1.6, bind: "{ĐỊA ĐIỂM LỄ 1}" });
say(VENUE, [20, 1978, 460, 30], 18, { bind: "{địa chỉ lễ 1}" });
art("pin", [146, 2022, 34, 46], "Ghim bản đồ");
say("CHỈ ĐƯỜNG", [184, 2016, 190, 58], 31, { font: PLACE, align: "left", lineHeight: 1.7, click: { type: "link", url: mapDirectionsUrl(VENUE) }, profile: "ceremony:1" });

// ===========================================================================
// 3. Ảnh đồi cỏ cao hết khung
// ===========================================================================
photo(asset("shot-run"), [0, 2138, 500, 817], "fadeIn", 0);
orchid("stem", [-12, 2064, 196, 116, 180], 0.1);
script("All of me loves", [14, 2150, 320, 90], 46, { color: WHITE, bold: true, shadow: true });
script("All of you", [164, 2208, 322, 90], 46, { color: WHITE, bold: true, shadow: true }, 0.2);

// ===========================================================================
// 4. Chú rể, cô dâu: ảnh lấy liền đặt nghiêng, nhành lan rủ
// ===========================================================================
orchid("hang", [-26, 2964, 182, 316], 0, true);
polaroid("groom", asset("shot-groom"), [58, 3010, 232, 286, -8], { paper: "#fdfcf9", margin: 11, foot: 20 });
polaroid("bride", asset("shot-bride"), [212, 3282, 240, 290, 16], { paper: "#fdfcf9", margin: 11, foot: 20 }, [], 0.1);
orchid("bloom", [206, 3158, 178, 178], 0.2, true);
orchid("hang", [326, 3452, 164, 286], 0.2);
say("Chú rể", [309, 3012, 182, 52], 26, { font: SOFT, lineHeight: 1.6 });
script("Hải Lâm", [292, 3064, 200, 78], 42, { bind: "{tên gọi chú rể}" });
say("Cô dâu", [22, 3336, 182, 52], 26, { font: SOFT, lineHeight: 1.6 });
script("Yến Chi", [12, 3386, 200, 78], 42, { bind: "{tên gọi cô dâu}" });

say("Our story", [20, 3636, 460, 130], 72, { font: LARGE, color: OLIVE, lineHeight: 1.6 }, 0.1);
say(
  "Anh trồng chè, em bán sách ở phố.\nHai công việc chẳng dính dáng gì nhau,\ncho tới hôm em lên đồi chụp ảnh\nrồi quên cuốn sổ trên bậc cửa nhà anh.\nSổ thì trả lại từ hôm sau,\ncòn người thì đi về mãi con dốc ấy.\nHôm nay dốc vẫn thế, chỉ khác là\nem không phải xin phép đi về nữa.",
  [16, 3782, 468, 270],
  18.5,
  { color: OLIVE, lineHeight: 1.8 },
);

// ===========================================================================
// 5. Lịch cưới trên sườn đồi, lịch trình
// ===========================================================================
photo(asset("shot-hill"), [0, 4141, 500, 706], "fadeIn", 0);
say("Tháng 11", [230, 4452, 240, 78], 44, { font: SOFT, color: IVORY, lineHeight: 1.6, shadow: false, bind: "Tháng {tháng}" }, 0.1);
widget("calendar", [44, 4550, 412, 290], { ...WIDGET_STYLE, color: IVORY, accentColor: "#d8201f", fontFamily: "Arial", calendarHeader: false, dayMarker: "brush" });
script("Timeline", [20, 4886, 460, 98], 56);
const SCHEDULE: [string, string, string, string?][] = [
  ["icon-camera", "08:30", "Đón khách"],
  ["icon-rings", "09:00", "Lễ thành hôn", "{giờ lễ 1}"],
  ["icon-toast", "10:30", "Khai tiệc", "{giờ lễ 2}"],
];
SCHEDULE.forEach(([icon, time, label, bind], i) => {
  const left = 14 + i * 158;
  art(icon, [left + 20, 5024, 116, 110], label, i * 0.1);
  say(time, [left, 5148, 156, 32], 20, { font: "Arial", color: OLIVE, bind });
  say(label, [left, 5182, 156, 32], 20, { font: "Arial", color: OLIVE });
});

// ===========================================================================
// 6. Ảnh trên khối ô liu, đếm ngược
// ===========================================================================
block([0, 5283, 500, 262], "#59602f");
photo(asset("shot-park"), [12, 5295, 243, 238], "slideRight", 0);
say("Being with you\nturns ordinary moments\ninto timeless memories.", [262, 5346, 232, 110], 20, { font: "FTV VIP the artisan", color: IVORY, lineHeight: 1.75, shadow: false }, 0.1);
orchid("hang", [208, 5452, 118, 206], 0.2, true);
script("Countdown", [20, 5626, 460, 98], 58);
widget("countdown", [62, 5726, 380, 88], { ...WIDGET_STYLE, color: IVORY, borderRadius: 5, fontFamily: "Arial" });

// ===========================================================================
// 7. Album ghép so le
// ===========================================================================
say("ALBUM", [24, 5900, 336, 92], 62, { font: SERIF, color: OLIVE, align: "left" });
say("of", [112, 5972, 124, 110], 60, { font: LARGE, color: OLIVE, lineHeight: 1.6 }, 0.1);
say("LOVE", [254, 5992, 236, 92], 62, { font: SERIF, color: OLIVE, align: "left" }, 0.1);
const album: [string, Box][] = [
  ["shot-walk", [12, 6123, 476, 314]],
  ["shot-run-near", [12, 6446, 232, 236]],
  ["shot-forest", [252, 6446, 236, 311]],
  ["shot-smile", [12, 6690, 232, 334]],
  ["shot-flowers", [252, 6765, 236, 234]],
  ["shot-dip", [252, 7007, 236, 157]],
  ["shot-groom", [12, 7032, 232, 297]],
  ["shot-lake", [252, 7172, 236, 157]],
];
album.forEach(([picture, box], i) => photo(asset(picture), box, i % 2 ? "slideLeft" : "slideRight", 0));

// ===========================================================================
// 8. Xác nhận tham dự, mừng cưới, lời cảm ơn
// ===========================================================================
let y = 7400;
say("Nhắn giúp chúng mình một câu trước ngày cưới\nđể gia đình chuẩn bị chỗ ngồi cho chu đáo.\nCảm ơn bạn nhiều!", [10, y, 480, 92], 19, { color: OLIVE, lineHeight: 1.6 });
y += 116;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  color: OLIVE,
  backgroundColor: IVORY,
  borderRadius: 10,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: "#3c4d3b", buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 60;
script("Gửi mừng cưới", [20, y, 460, 98], 54);
y += 110;
widget("giftQr", [110, y, 280, 330], {
  ...WIDGET_STYLE,
  backgroundColor: IVORY,
  borderRadius: 14,
  shadow: true,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Yen Chi Hai Lam" },
});
orchid("bloom", [40, y + 262, 110, 120], 0.1, true);
orchid("stem", [288, y + 278, 206, 122], 0.1);
y += 420;
say("Cảm ơn bạn đã dành cho chúng mình một ngày đẹp trời.\nCó bạn đứng cùng trên triền cỏ hôm ấy,\nbức ảnh cưới của chúng mình mới đủ người.", [10, y, 480, 100], 17, { lineHeight: 1.8 });
photo(asset("shot-lake-wide"), [0, y + 110, 500, 334], "fadeIn", 0);
photo(asset("fade-paper", "svg"), [0, y + 109, 500, 130, 180], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
script("Thank you!", [20, y + 470, 460, 98], 56);
y += 600;

export const mossOrchidTemplate: Template = {
  id: "moss-orchid",
  name: "Phong lan xanh rêu",
  thumbnail: asset("front"),
  category: "wedding",
  accent: MOSS,
  code: "W014",
  tier: "FREE",
  description:
    "Thiệp xanh rêu thanh lịch trên nền giấy sần: phong bì chạm để mở, nhành lan trắng rủ, ảnh cưới trên đồi cỏ, lịch in trên sườn đồi và album ghép so le.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: PAPER,
    backgroundImage: asset("paper"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
