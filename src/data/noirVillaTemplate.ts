/**
 * Mẫu "Điện ảnh đen trắng" — nền trắng, bìa đen trắng tan dần vào giấy, ảnh biệt thự cổ ánh cửa sổ,
 * tựa chữ hoa mảnh, dấu ngoặc kép xám, vạch dọc và lịch đầu đỏ rượu có số năm chìm.
 *
 * Ảnh trong public/assets/images/templates/noir-villa: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { DEFAULT_RSVP_SETTINGS } from "@/features/editor/store/helpers/elementHelpers";
import { layoutRsvp } from "@/features/card/utils/widgetModel";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string, ext = "webp") => `/assets/images/templates/noir-villa/${name}.${ext}`;

// Bảng màu chung
const COCOA = "#402424";
const WINE = "#540505";
const BLACK = "#0b0b0b";

// Font chung
const DISPLAY = "PCMP VIP ArgakaFashion-Regular";
const CAPS = "FTV VIP Beezle";
const BODY = "SVN-Miller Banner";
const LOVE = "VN Sunshine Script";
const MARKER = "SVN-Lumios Marker";

const WEDDING_DATE = "2027-12-18T09:00";
const HOME = "Số 9 Phố Phan Đình Phùng, Hà Nội";
const HALL = "Số 51 Phố Lý Thái Tổ, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("noi", WEDDING_DATE);

/** Khung chữ lấy đúng số dòng: chiều cao khung chia đều cho các dòng. */
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: BODY, size, color: COCOA, shadow: false, lineHeight: box[3] / content.split("\n").length / size, ...style }, "fadeIn", delay);
/** Đoạn văn: mỗi dòng cao 24px */
const prose = (content: string, left: number, top: number, width: number, style: Partial<TextStyle> = {}) =>
  say(content, [left, top, width, content.split("\n").length * 24], 18, style);
const title = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: DISPLAY, color: BLACK, ...style }, delay);
const caps = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) => say(content, box, size, { font: CAPS, bold: true, ...style }, delay);
const rule = (box: Box, fill = COCOA) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const quote = (kind: "open" | "close", left: number, top: number) =>
  photo(asset(`quote-${kind}`, "svg"), [left, top, 36, 28], "zoom", 0.1, { alt: "Dấu ngoặc kép", objectFit: "contain" });

const WIDGET_STYLE = {
  color: BLACK,
  accentColor: WINE,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: "Arial",
};

// ===========================================================================
// 1. Bìa đen trắng tan vào nền
// ===========================================================================
photo(asset("shot-hero"), [0, 0, 500, 640], "fadeIn", 0);
photo(asset("fade-white", "svg"), [0, 420, 500, 222], "none", 0, { alt: "Vệt mờ chân ảnh", objectFit: "fill" });
title("INVITATION", [60, 376, 380, 96], 74, { color: WHITE, shadow: true }, 0.2);
caps("LỜI MỜI ĐÁM CƯỚI", [12, 472, 475, 36], 26, { color: WHITE, shadow: true }, 0.3);
caps("HOÀI NAM & THU TRANG", [12, 556, 475, 42], 30, { bind: "{CHÚ RỂ} & {CÔ DÂU}" }, 0.2);
title("WELCOME TO OUR WEDDING", [30, 632, 440, 58], 36);
say("Chúng tôi trân trọng kính mời bạn\nđến dự đám cưới của chúng tôi.", [26, 705, 449, 54], 20, { color: "#000000" });
rule([244, 775, 1.5, 66]);
quote("open", 40, 846);
quote("close", 449, 906);
say("Đã lâu chúng ta chưa ngồi cùng bàn.\nNhận được thiệp này, bạn gác việc\nmột buổi để về chung vui nhé.", [25, 858, 449, 81], 20, { color: "#000000" });

// ===========================================================================
// 2. Ảnh hiên nhà, hai chân dung
// ===========================================================================
photo(asset("shot-veranda"), [82, 965, 337, 459], "fadeIn", 0);
text("WEDDING", [158, 1471, 184, 32], { font: "Arial", size: 26, color: WINE, shadow: false, lineHeight: 32 / 26, outline: { width: 2, color: WINE } }, "zoom", 0);
prose("Nhà cũ có một ô cửa sổ lớn,\nnắng vào lúc bốn giờ chiều.\nChúng tôi chọn chụp ảnh cưới ở đó,\nvì lần đầu hẹn nhau cũng vào giờ ấy.", 13, 1554, 475);
rule([55, 1703, 382, 1]);
photo(asset("shot-bride"), [18, 1735, 227, 340], "slideRight", 0);
photo(asset("shot-groom"), [255, 1735, 227, 340], "slideLeft", 0);
caps("THU TRANG", [18, 2030, 227, 42], 28, { color: WHITE, shadow: true, bind: "{CÔ DÂU}" }, 0.2);
caps("HOÀI NAM", [255, 2030, 227, 42], 28, { color: WHITE, shadow: true, bind: "{CHÚ RỂ}" }, 0.2);
quote("open", 22, 2170);
quote("close", 436, 2310);
prose("Ngoài vườn cây bàng vừa thay lá,\ntrong nhà ấm nước vừa sôi.\nHai chúng tôi đứng cạnh nhau,\nkhông ai nói câu nào,\nmà thấy mọi thứ đều vừa đủ.", 50, 2198, 400);

// ===========================================================================
// 3. Bốn ảnh xếp chồng
// ===========================================================================
photo(asset("shot-mirror"), [25, 2370, 229, 344], "slideRight", 0);
photo(asset("shot-doorway-bw"), [25, 2728, 230, 177], "slideRight", 0.1);
photo(asset("shot-candle"), [223, 2522, 248, 383], "slideLeft", 0.1, { border: { width: 7, color: WHITE, style: "solid", position: "all" } });
say("Love", [330, 2462, 150, 56], 34, { font: LOVE, color: "#5c0606" }, 0.3);

// ===========================================================================
// 4. Chuyện của chúng tôi
// ===========================================================================
rule([42, 2948, 1.5, 88]);
title("OUR STORY", [40, 3042, 320, 56], 44, { align: "left" });
prose("Câu chuyện tình yêu của chúng tôi", 41, 3098, 360, { align: "left" });
quote("open", 40, 3164);
prose("Ngày ấy cô đến sửa bức tranh cũ,\ncòn anh giữ chìa khóa căn nhà.\nTranh sửa xong từ mùa thu năm trước,\ncô vẫn ghé mỗi chiều thứ Bảy.\nRồi có hôm anh đưa luôn chùm chìa khóa.", 55, 3190, 391);
photo(asset("shot-window-bw"), [42, 3346, 304, 207], "slideRight", 0);
photo(asset("shot-balcony-tall"), [357, 3346, 143, 207], "slideLeft", 0.1);
prose("Người ta hay hỏi vì sao lại là người này.\nNghĩ mãi cũng không ra lý do,\nchỉ biết đi đâu xa vài hôm\nlà muốn về sớm\nđể kể cho nhau nghe.", 78, 3613, 391, { align: "right" });
photo(asset("shot-spotlight"), [161, 3783, 307, 199], "zoom", 0);
quote("close", 436, 4022);
prose("Chiều nào nhà cũng có đèn vàng,\ncó tiếng dép ngoài hành lang,\nvà có người hỏi hôm nay thế nào.", 22, 4114, 420, { align: "left" });

// ===========================================================================
// 5. Ảnh nắm tay, hai ảnh đứng
// ===========================================================================
photo(asset("shot-hands"), [25, 4224, 446, 604], "fadeIn", 0);
say("Wedding", [55, 4880, 391, 68], 42, { font: MARKER }, 0.1);
prose("Mong ước thì có nhiều,\nnhà nhỏ, vườn rau, một con mèo.\nĐiều ước đầu tiên đã có rồi,\nlà hai chúng tôi về chung một nhà.", 55, 4960, 391);
photo(asset("shot-bride-window"), [15, 5091, 227, 340], "slideRight", 0);
photo(asset("shot-doorway"), [256, 5091, 227, 340], "slideLeft", 0);
prose("“Về cái ngày mà lời hẹn cũ\ncuối cùng cũng thành ngày cưới.”", 53, 5452, 391);
rule([250, 5520, 1.5, 92]);

// ===========================================================================
// 6. Thời gian hai lễ
// ===========================================================================
title("ABOUT WEDDING", [80, 5636, 340, 60], 40);
caps("THÔNG TIN ĐÁM CƯỚI", [12, 5698, 475, 32], 22);
title("TIME", [150, 5782, 200, 56], 42);
caps("THỜI GIAN", [12, 5840, 475, 32], 22);
const ceremony = (order: number, top: number, right: boolean, name: string, time: string, date: string, place: string) => {
  const align = right ? "right" : "left";
  const left = right ? 144 : 31;
  caps(name, [left, top, 330, 42], 30, { align });
  say(time, [left, top + 43, 330, 32], 23, { align, bold: true, bind: `{giờ lễ ${order}} {Thứ lễ ${order}}` });
  say(date, [left, top + 81, 330, 32], 23, { align, bold: true, bind: `{ngày lễ ${order}}` });
  caps(place, [left, top + 120, 330, 36], 24, { align, bind: `{ĐỊA ĐIỂM LỄ ${order}}` });
};
ceremony(1, 5913, false, "LỄ THÀNH HÔN", "09:00 Thứ Bảy", "18.12.2027 (21/11 âm lịch)", "TƯ GIA NHÀ TRAI");
photo(asset("groom-mini"), [372, 5910, 96, 168], "zoom", 0.2, { alt: "Chú rể vẽ tay", objectFit: "contain" });
ceremony(2, 6109, true, "TIỆC MỪNG", "17:30 Thứ Bảy", "18.12.2027 (21/11 âm lịch)", "KHÁCH SẠN LONG BIÊN");
photo(asset("bride-mini"), [28, 6100, 112, 168], "zoom", 0.2, { alt: "Cô dâu vẽ tay", objectFit: "contain" });

rule([61, 6292, 378, 53], WINE);
say("12.2027", [96, 6292, 220, 53], 29, { font: "Arial", color: WHITE, align: "left", bind: "{tháng}.{năm}" });
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [72 + i * 50.8, 6359, 50.8, 35], 14, { font: "Arial", color: BLACK }));
say("2027", [70, 6420, 360, 120], 96, { font: "Arial", color: WINE, opacity: 0.2, bind: "{năm}" });
widget("calendar", [66, 6392, 368, 232], { ...WIDGET_STYLE, accentColor: "#e8505b", calendarHeader: false, dayMarker: "brush" });
photo(asset("shot-window-kiss"), [72, 6668, 357, 223], "fadeIn", 0);

// ===========================================================================
// 7. Địa chỉ hai nơi
// ===========================================================================
title("ADDRESS", [130, 6948, 240, 56], 40);
caps("ĐỊA CHỈ", [13, 7004, 475, 32], 22);
const place = (order: number, top: number, name: string, address: string) => {
  caps(name, [50, top, 400, 34], 22, { bind: `{ĐỊA ĐIỂM LỄ ${order}}` });
  widget("map", [72, top + 40, 356, 250], {
    ...WIDGET_STYLE,
    backgroundColor: WHITE,
    bindProfile: `ceremony:${order}`,
    map: { address, placeName: name, buttonText: "Chỉ đường" },
  });
};
place(1, 7060, "TƯ GIA NHÀ TRAI", HOME);
place(2, 7390, "KHÁCH SẠN LONG BIÊN", HALL);
photo(asset("shot-near"), [36, 7719, 261, 360], "slideRight", 0);
photo(asset("shot-bouquet"), [310, 7719, 174, 360], "slideLeft", 0);

// ===========================================================================
// 8. Xác nhận tham dự, lời nhắn, ảnh kết
// ===========================================================================
let y = 8130;
const RSVP = { ...DEFAULT_RSVP_SETTINGS, enableGuestCount: true, enableGuestSide: true, buttonColor: COCOA, buttonTextColor: WHITE };
widget("rsvp", [70, y, 360, layoutRsvp(RSVP).height], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  shadow: true,
  rsvp: RSVP,
});
y += layoutRsvp(RSVP).height + 70;
title("TIPS", [150, y, 200, 62], 44);
prose("Bạn ở xa hoặc bận việc không về kịp\nthì nhắn cho chúng tôi một tiếng là được.\nLời chúc của bạn chúng tôi vẫn nhận đủ.", 50, y + 84, 400);
prose("Còn nếu đến được, bạn nhớ mang theo\nbụng đói và đôi giày dễ nhảy.\nHẹn gặp bạn ở sảnh tiệc!", 50, y + 178, 400);
y += 292;
photo(asset("shot-doorway-wide"), [0, y, 500, 574], "fadeIn", 0);
y += 614;
say("Hẹn gặp nhau tại đám cưới!\nWe are getting married", [50, y, 402, 56], 21);
title("THANK YOU", [90, y + 92, 320, 64], 46, {}, 0.1);
y += 196;

const HEIGHT = y;

export const noirVillaTemplate: Template = {
  id: "noir-villa",
  name: "Điện ảnh đen trắng",
  thumbnail: asset("front"),
  category: "wedding",
  accent: WINE,
  code: "W021",
  tier: "FREE",
  description:
    "Thiệp nền trắng như một cuốn phim: bìa đen trắng tan dần vào giấy, ảnh biệt thự cổ bên cửa sổ, tựa chữ hoa mảnh, dấu ngoặc kép xám, giờ riêng cho hai lễ và lịch đầu đỏ rượu.",
  publishedAt: "2026-12-27",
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
