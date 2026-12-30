/**
 * Mẫu "Hồng khói" — nền trắng điểm hoa hồng nhạt, ảnh studio viền hồng khói, ngày cưới số đỏ sẫm giữa hai vạch,
 * mảng vòm hồng ghi địa điểm, album sáu ảnh và lịch cùng tông.
 *
 * Ảnh trong public/assets/images/templates/blush-studio: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { ImageElement, Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_MEDIA, layoutRsvp, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/blush-studio/${name}.${ext}`;

// Bảng màu chung
const BLUSH = "#e9d1d8";
const WINE = "#631717";
const BLACK = "#000000";
const GREY = "#4a4a4a";

// Font chung
const SANS = "Quicksand";
const CAPS = "FTV VIP Beezle";
const SCRIPT = "PCMP Alexandria Signature";
const PEN = "UVN Hoa Tay-1";
const WIDE = "UTM Amherst";
const VENUE_FONT = "FTV VIP Chetta Vissto";

const WEDDING_DATE = "2027-03-20T10:30";
const HALL = "Số 45 Đường Hùng Vương, Ninh Kiều, Cần Thơ";
const { elements, text, photo, shape, widget } = createBuilder("bls", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SANS, size, color: BLACK, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
const strong = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}) => say(content, box, size, { bold: true, ...style });
const vector = (file: string, box: Box, alt: string, extra: Partial<ImageElement> = {}, animation: Parameters<typeof photo>[2] = "fadeIn") =>
  photo(asset(file, "svg"), box, animation, 0, { alt, objectFit: "contain", ...extra });
const block = (box: Box, color = BLACK) => shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Ảnh có viền; viền vẽ giữa mép ảnh nên khung truyền vào được thụt nửa bề dày. */
const framed = (file: string, [left, top, width, height]: Box, animation: Parameters<typeof photo>[2]) =>
  photo(asset(file), [left + 2, top + 2, width - 4, height - 4], animation, 0, { border: { width: 4, color: BLUSH, style: "solid", position: "all" } });
const SOFT = { enabled: true, x: 0, y: 3, blur: 10, color: "rgba(0,0,0,0.3)" };

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: BLUSH,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa: tên, ảnh lớn và ngày cưới giữa hoa hồng nhạt
// ===========================================================================
vector("blossom", [0, 0, 500, 901], "Hoa hồng nhạt", { objectFit: "fill" });
say("Save The Date", [20, 14, 460, 116], 38, { font: SCRIPT });
say("BẢO KHANG & THANH TÚ", [4, 147, 492, 61], 33, { font: CAPS, bind: "{TÊN GỌI CHÚ RỂ} & {TÊN GỌI CÔ DÂU}" }, 0.1);
photo(asset("shot-wave"), [91, 228, 317, 460], "fadeIn", 0);
vector("tulip-line", [4, 676, 100, 226], "Hoa tulip nét mảnh");
say("10:30", [56, 709, 110, 30], 20, { font: WIDE, bold: true, bind: "{giờ}" });
say("THỨ BẢY", [44, 743, 134, 30], 20, { font: WIDE, bold: true, bind: "{THỨ}" });
block([184, 707, 1, 64]);
say("20.03", [185, 709, 172, 74], 58, { font: "DFVN Berfilem", bold: true, bind: "{ngày}.{tháng}" }, 0.1);
block([357, 707, 1, 64]);
say("2027", [359, 720, 100, 38], 26, { font: WIDE, bind: "{năm}" });
say("(Tức ngày 13 tháng 2 năm Đinh Mùi)", [10, 789, 480, 28], 20, { font: "FTV VIP Brikey Moura", bind: "({âm lịch})" });
say("Thương nhau từ những điều nhỏ xíu,\nmình về chung một mái nhà", [11, 908, 480, 98], 21, { font: SCRIPT });

// ===========================================================================
// 2. Chú rể, cô dâu
// ===========================================================================
const family = (left: number, top: number, side: string, parents: string, parentBind: string, home: string, role: string, name: string, nameBind: string) => {
  strong(side, [left, top, 250, 27], 20);
  strong(parents, [left, top + 36, 250, 46], 15, { bind: parentBind });
  say(home, [left, top + 88, 250, 20], 14);
  say(role, [left, top + 142, 250, 40], 22, { font: "MTD Antro Vectra" });
  say(name, [left, top + 172, 250, 66], 41, { font: "SFU Edwardian Script", bind: nameBind });
};
framed("shot-groom", [11, 1040, 235, 313], "slideRight");
family(247, 1062, "NHÀ TRAI", "ÔNG : LÝ VĂN THÀNH\nBÀ : ĐỖ THỊ NGA", "ÔNG : {BỐ CHÚ RỂ}\nBÀ : {MẸ CHÚ RỂ}", "Cần Thơ", "Chú rể", "Bảo Khang", "{tên gọi chú rể}");
framed("shot-bride", [256, 1363, 239, 314], "slideLeft");
family(2, 1428, "NHÀ GÁI", "ÔNG : HỒ MINH TÂM\nBÀ : VÕ THỊ LAN", "ÔNG : {BỐ CÔ DÂU}\nBÀ : {MẸ CÔ DÂU}", "Vĩnh Long", "Cô dâu", "Thanh Tú", "{tên gọi cô dâu}");
block([144, 1720, 209, 1]);

// ===========================================================================
// 3. Thư mời, lễ thành hôn
// ===========================================================================
say("Thư mời", [110, 1722, 280, 54], 39, { font: PEN });
strong("THAM DỰ LỄ CƯỚI BẢO KHANG & THANH TÚ", [10, 1782, 480, 27], 15, { bind: "THAM DỰ LỄ CƯỚI {TÊN GỌI CHÚ RỂ} & {TÊN GỌI CÔ DÂU}" });
photo(asset("shot-glance"), [19, 1841, 143, 215], "slideUp", 0, { shadow: SOFT });
photo(asset("shot-stand"), [180, 1861, 139, 212], "slideUp", 0.1, { shadow: SOFT });
photo(asset("shot-table"), [336, 1841, 143, 215], "slideUp", 0.2, { shadow: SOFT });
strong("TRÂN TRỌNG KÍNH MỜI", [20, 2087, 460, 32], 18);
say(GUEST_NAME_TOKEN, [20, 2140, 460, 66], 43, { font: PEN, color: WINE }, 0.1);
strong("TỚI DỰ BỮA TIỆC THÂN MẬT\nCHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI", [0, 2226, 500, 64], 18);
const when = (order: number, top: number, title: string, time: string, weekday: string, day: string, month: string, lunar: string) => {
  strong(title, [20, top, 460, 45], 25, order === 1 ? { bind: "{TÊN LỄ 1}" } : {});
  strong("ĐƯỢC TỔ CHỨC VÀO LÚC", [20, top + 74, 460, 27], 15);
  say(`${time}\n${weekday}`, [7, top + 127, 176, 76], 26, { bind: `{giờ lễ ${order}}\n{Thứ lễ ${order}}` });
  block([183, top + 124, 1, 89]);
  strong(day, [184, top + 123, 130, 90], 77, { font: "Times New Roman", color: WINE, bind: "{ngày}" });
  block([314, top + 124, 1, 89]);
  say(`${month}\nNăm 2027`, [315, top + 127, 176, 76], 26, { bind: "Tháng {tháng}\nNăm {năm}" });
  say(lunar, [15, top + 230, 470, 26], 18, { bind: `({âm lịch lễ ${order}})` });
};
when(1, 2320, "LỄ THÀNH HÔN", "08h00", "Thứ Bảy", "20", "Tháng 03", "(Tức ngày 13 tháng 2 năm Đinh Mùi)");
strong("Địa chỉ", [185, 2608, 130, 30], 22);
block([185, 2639, 125, 1]);
strong("TƯ GIA NHÀ TRAI", [7, 2668, 486, 42], 31, { bind: "{ĐỊA ĐIỂM LỄ 1}" });
say("Ninh Kiều, Cần Thơ", [6, 2718, 488, 26], 18, { bind: "{địa chỉ lễ 1}" });
photo("/assets/images/templates/green-meadow/couple-wave.webp", [208, 2795, 80, 108], "zoom", 0, { alt: "Cô dâu chú rể", objectFit: "contain" });
when(2, 2927, "TIỆC MỪNG LỄ THÀNH HÔN", "10h30", "Thứ Bảy", "20", "Tháng 03", "(Tức ngày 13 tháng 2 năm Đinh Mùi)");

// ===========================================================================
// 4. Địa điểm trong mảng vòm hồng
// ===========================================================================
vector("arch-pink", [25, 3240, 451, 491], "Mảng vòm hồng", { objectFit: "fill" });
say("Địa điểm tổ chức", [110, 3247, 280, 54], 36, { font: PEN });
vector("pin", [64, 3324, 56, 70], "Ghim vị trí", {}, "zoom");
say("BẾN NINH KIỀU", [108, 3314, 330, 54], 30, { font: VENUE_FONT, bold: true, bind: "{ĐỊA ĐIỂM LỄ 2}" });
say("- SẢNH HOA ĐÀO -", [108, 3359, 330, 34], 20, { font: VENUE_FONT });
say(HALL, [108, 3395, 330, 24], 14, { italic: true, bind: "{địa chỉ lễ 2}" });
say("XEM CHỈ ĐƯỜNG", [57, 3446, 156, 27], 14, { font: VENUE_FONT, bold: true, bg: WHITE, radius: 13, click: { type: "link", url: mapDirectionsUrl(HALL) } });
widget("map", [57, 3494, 386, 196], {
  ...WIDGET_STYLE,
  accentColor: WINE,
  backgroundColor: WHITE,
  borderRadius: 0,
  bindProfile: "ceremony:2",
  map: { address: HALL, placeName: "Bến Ninh Kiều", buttonText: "Xem bản đồ" },
});
vector("icon-arch", [24, 3800, 76, 68], "Cổng hoa nét mảnh");
say("10h30\nĐón khách", [115, 3801, 150, 76], 22, { font: "Mallong", bold: true, color: GREY, align: "left" });
vector("icon-plate", [282, 3802, 88, 69], "Đĩa tiệc nét mảnh");
say("11h00\nKhai tiệc", [383, 3801, 116, 76], 22, { font: "Mallong", bold: true, color: GREY, align: "left" });

// ===========================================================================
// 5. Lịch
// ===========================================================================
say("Save The Date", [90, 3938, 320, 88], 27, { font: SCRIPT });
block([20, 4062, 452, 62], BLUSH);
say("3.2027", [65, 4062, 240, 62], 29, { font: "Arial", color: WHITE, align: "left", bind: "{tháng}.{năm}" });
say("2027", [40, 4222, 412, 126], 100, { font: "Arial", color: "#fbf5f7", bind: "{năm}" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [45 + i * 58.6, 4148, 58.6, 34], 14, { font: "Arial" }));
widget("calendar", [30, 4174, 440, 275], { ...WIDGET_STYLE, accentColor: "#e3343f", calendarHeader: false, dayMarker: "heart" });

// ===========================================================================
// 6. Album
// ===========================================================================
say("Album ảnh cưới", [8, 4478, 250, 66], 28, { font: "VN Chillatos", align: "left" });
photo("/assets/images/templates/blush-ruffle/hearts.svg", [252, 4506, 26, 22], "zoom", 0, { alt: "Trái tim hồng", objectFit: "contain" });
block([284, 4516, 190, 1]);
["shot-veil", "shot-run", "shot-stand", "shot-cool", "shot-bride", "shot-glance"].forEach((file, i) =>
  photo(asset(file), [i % 2 ? 252 : 16, 4562 + Math.floor(i / 2) * 363, 225, 353], i % 2 ? "slideLeft" : "slideRight", 0),
);
say("Xem thêm album", [8, 5640, 270, 76], 28, { font: SCRIPT, color: WINE, align: "left" });
block([284, 5679, 186, 1], WINE);
const ALBUM = ["shot-table", "shot-wave", "shot-veil", "shot-run", "shot-bride", "shot-cool", "shot-groom"].map((name) => asset(name));
widget("slideshow", [12, 5736, 476, 400], { ...WIDGET_STYLE, backgroundColor: "#f3f4f6", borderRadius: 14, media: { ...DEFAULT_MEDIA, images: ALBUM, interval: 3 } });
widget("album", [12, 6148, 476, 64], { ...WIDGET_STYLE, borderRadius: 6, media: { ...DEFAULT_MEDIA, images: ALBUM, columns: 7 } });

// ===========================================================================
// 7. Hộp quà, ảnh lớn có đếm ngược
// ===========================================================================
vector("heart-box", [138, 6280, 224, 140, -2], "Hộp quà trái tim", {}, "zoom");
say("Hộp quà mừng", [90, 6450, 320, 48], 26, { font: WIDE, click: { type: "gift" } });
widget("giftQr", [110, 6512, 280, 330], {
  ...WIDGET_STYLE,
  accentColor: WINE,
  backgroundColor: WHITE,
  bindProfile: "gift:groom",
  gift: { title: "Mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Bao Khang Thanh Tu" },
});
let y = 6900;
photo(asset("shot-table"), [0, y, 500, 700], "fadeIn", 0);
widget("countdown", [101, y + 354, 298, 72], { ...WIDGET_STYLE, color: WHITE, accentColor: "#d9a9b7", countdownStyle: "boxes" });
block([0, y + 442, 500, 192], "rgba(233,209,216,0.86)");
say(
  "Ngày vui của hai đứa mình\nsẽ trọn vẹn hơn khi có bạn ở đó.\nBạn đến ăn với gia đình một bữa,\nchụp chung một tấm ảnh thật vui.\nHẹn gặp bạn nhé!",
  [11, y + 458, 478, 160],
  18,
  { font: "FTV VIP Brikey Moura" },
);

// ===========================================================================
// 8. Xác nhận tham dự
// ===========================================================================
const RSVP = { ...DEFAULT_RSVP_SETTINGS, enableGuestCount: true, buttonColor: "#dfa0ab", buttonTextColor: WHITE };
const rsvpHeight = layoutRsvp(RSVP).height;
y += 658;
widget("rsvp", [82, y, 336, rsvpHeight], { ...WIDGET_STYLE, accentColor: "#dfa0ab", backgroundColor: WHITE, shadow: true, rsvp: RSVP });
y += rsvpHeight + 84;
photo("/assets/images/templates/red-lantern/heart.svg", [146, y - 4, 208, 180], "zoom", 0, { alt: "Trái tim đỏ", objectFit: "contain" });
photo("/assets/images/templates/daisy-envelope/couple-ink.webp", [186, y, 128, 184], "fadeIn", 0.2, { alt: "Cô dâu chú rể nét mực", objectFit: "contain" });
const HEIGHT = y + 250;

export const blushStudioTemplate: Template = {
  id: "blush-studio",
  name: "Hồng khói",
  thumbnail: asset("front"),
  category: "wedding",
  accent: "#c98a9b",
  code: "W029",
  tier: "FREE",
  description:
    "Thiệp nền trắng điểm hoa hồng nhạt: ảnh bìa lớn, hai nhà với ảnh viền hồng khói, ngày cưới số đỏ sẫm, mảng vòm ghi địa điểm có bản đồ, lịch, album, hộp quà mừng, đếm ngược và xác nhận tham dự.",
  publishedAt: "2026-12-30",
  canvasSettings: {
    width: 500,
    height: HEIGHT,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
