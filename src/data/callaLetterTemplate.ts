/**
 * Mẫu "Thư hoa calla" — phong thư mở nắp kẹp hai tấm ảnh nghiêng, bó calla đỏ rượu ở các góc,
 * nền trắng, chữ viết tay mảnh. Màn mở là phong thư khép kín, chạm để mở (xem LetterIntro).
 *
 * Ảnh trong public/assets/images/templates/calla-letter: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { COUPLE_TITLE } from "@/features/card/utils/letterCover";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_MEDIA, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, createBuilder, round } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/calla-letter/${name}.webp`;
const FLOWER = "/assets/images/intro/letter-flower-orchid.webp";
const SEAL = "/assets/images/intro/letter-seal-butterfly.webp";

// Bảng màu chung
const INK = "#171410";
const PLUM = "#661734";
const PAPER = "#f3f1ec";
const SOFT = { enabled: true, x: 0, y: 4, blur: 14, color: "rgba(40,30,20,0.22)" };

// Font chung
const HAND = "FTV VIP Brotherside Signature";
const CALLIGRAPHY = "SFU Edwardian Script";
const SCRIPT = "Luxurious Script";
const SANS = "Open Sans Semi Condensed";
const NAME = "SVN-Mightiest";
const SERIF = "Lora";

const PHOTO = {
  couple: asset("photo-couple"),
  wide: asset("photo-wide"),
  groom: asset("photo-groom"),
  bride: asset("photo-bride"),
  portrait: asset("photo-portrait"),
  hands: asset("photo-hands"),
  smile: asset("photo-smile"),
};

const WEDDING_DATE = "2027-11-20T10:30";
const VENUE = "Số 30 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội";
const { elements, text, photo, shape, widget, polaroid } = createBuilder("cal", WEDDING_DATE);

const rule = (box: Box, color = INK) => shape("line", box, { fill: "transparent", stroke: color, strokeWidth: 1 }, "fadeIn");
/** Bó calla rủ; ảnh cao gấp 2,72 lần bề ngang */
const flower = (left: number, top: number, width: number, rotation = 0, delay = 0.3) =>
  photo(FLOWER, [left, top, width, width * 3.01, rotation], "fadeIn", delay, { alt: "Bó calla đỏ rượu", objectFit: "contain" });
const hand = (content: string, box: Box, size = 43, delay = 0, bind?: string) =>
  text(content, box, { font: HAND, size, color: INK, lineHeight: 1.5, bind }, "fadeIn", delay);
const label = (content: string, box: Box, size = 17, extra: { bold?: boolean; bind?: string; lineHeight?: number } = {}, delay = 0.2) =>
  text(content, box, { font: SANS, size, color: INK, lineHeight: 1.45, ...extra }, "fadeIn", delay);

const WIDGET_STYLE = {
  color: INK,
  accentColor: PLUM,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Phong thư mở nắp, hai tấm ảnh nghiêng
// ===========================================================================
hand("Save the date!", [60, 24, 380, 66], 43, 0.5);
flower(-30, 70, 112, -4);
photo(asset("envelope-open"), [57, 93, 387, 483], "fadeIn", 0, { alt: "Phong bì mở nắp", objectFit: "fill", shadow: SOFT });
polaroid("cal-shot-1", PHOTO.wide, [58, 152, 199, 282, -8], {}, [
  ["Huy + Hân", 243, 36, { font: HAND, size: 23, color: INK, bind: "{tên gọi chú rể} + {tên gọi cô dâu}" }],
]);
polaroid("cal-shot-2", PHOTO.portrait, [250, 162, 205, 289, 7], {}, [
  ["20.11.2027", 254, 28, { font: SANS, size: 20, color: INK, bind: "{ngày cưới}" }],
], 0.3);
photo(SEAL, [219, 451, 62, 63], "fadeIn", 0.4, { alt: "Con dấu sáp", objectFit: "contain" });
flower(380, 330, 124);
hand("Hẹn gặp bạn trong\nngày vui của chúng mình", [30, 612, 440, 132], 43, 0.6);

// ===========================================================================
// 2. Lịch đặt trên ảnh cưới, chữ lồng và đếm ngược
// ===========================================================================
photo(PHOTO.portrait, [0, 788, 500, 312], "fadeIn", 0);
shape("rectangle", [0, 788, 500, 312], { fill: "rgba(240,233,226,0.62)", stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
widget("calendar", [36, 800, 428, 290], { ...WIDGET_STYLE, titleFontFamily: HAND });
flower(384, 1050, 92);
text("", [215, 1121, 70, 92], { font: SANS, size: 10, color: INK, radius: 35, outline: { width: 1, color: INK, style: "dotted" } }, "fadeIn");
text("", [219, 1125, 62, 84], { font: SANS, size: 10, color: INK, radius: 31, outline: { width: 1, color: INK } }, "fadeIn");
text("H", [222, 1130, 38, 42], { font: CALLIGRAPHY, size: 30, color: INK, bind: "{chữ cái chú rể}" }, "fadeIn");
text("H", [236, 1160, 38, 42], { font: CALLIGRAPHY, size: 30, color: INK, bind: "{chữ cái cô dâu}" }, "fadeIn");
label("ĐẾM NGƯỢC TỚI NGÀY CHUNG ĐÔI", [60, 1226, 380, 28], 18);
widget("countdown", [88, 1269, 324, 85], { ...WIDGET_STYLE, accentColor: PAPER, countdownStyle: "small" });

// ===========================================================================
// 3. Ảnh lớn và lời mời theo tên khách
// ===========================================================================
photo(PHOTO.couple, [88, 1392, 324, 460], "fadeIn", 0, { borderRadius: round(4), shadow: SOFT });
flower(0, 1652, 108);
label("Trân trọng mời bạn", [60, 1917, 380, 30], 19);
text(GUEST_NAME_TOKEN, [40, 1962, 420, 48], { font: NAME, size: 27, color: PLUM }, "fadeIn", 0.2);
label("Đến tham dự lễ cưới của chúng mình", [60, 2029, 380, 30], 19);

// ===========================================================================
// 4. Chú rể, cô dâu và hai bên gia đình
// ===========================================================================
polaroid("cal-groom", PHOTO.groom, [28, 2117, 229, 320, -5], { foot: 62 }, [
  ["Chú rể", 259, 34, { font: HAND, size: 24, color: INK }],
  ["ĐỨC HUY", 288, 24, { font: SERIF, size: 14, color: INK, bind: "{CHÚ RỂ}" }],
]);
polaroid("cal-bride", PHOTO.bride, [245, 2101, 228, 319, 6], { foot: 62 }, [
  ["Cô dâu", 258, 34, { font: HAND, size: 24, color: INK }],
  ["NGỌC HÂN", 287, 24, { font: SERIF, size: 14, color: INK, bind: "{CÔ DÂU}" }],
], 0.3);
photo(asset("calla-pair"), [294, 2392, 212, 151], "slideLeft", 0.5, { alt: "Hai cành calla", objectFit: "contain" });
label("NHÀ TRAI\nÔNG PHAN QUỐC BẢO\nBÀ LÊ MINH NGUYỆT", [8, 2540, 238, 80], 17, { bind: "NHÀ TRAI\nÔNG {BỐ CHÚ RỂ}\nBÀ {MẸ CHÚ RỂ}" });
label("NHÀ GÁI\nÔNG VŨ ĐÌNH KHÔI\nBÀ ĐỖ THU HÀ", [254, 2540, 238, 80], 17, { bind: "NHÀ GÁI\nÔNG {BỐ CÔ DÂU}\nBÀ {MẸ CÔ DÂU}" });

// ===========================================================================
// 5. Thẻ thông tin lễ cưới
// ===========================================================================
let y = 2665;
text("", [19, y, 462, 379], { font: SANS, size: 10, color: INK, bg: PAPER, radius: 24, shadow: true }, "slideUp", 0);
label("LỄ THÀNH HÔN & TIỆC MỪNG", [40, y + 20, 420, 28], 20, { bold: true, bind: "{TÊN LỄ 2}" });
label("DIỄN RA VÀO LÚC 10:30 - THỨ BẢY", [40, y + 50, 420, 26], 17, { bind: "DIỄN RA VÀO LÚC {GIỜ LỄ 2} - {THỨ LỄ 2}" });
rule([169, y + 93, 162, 2]);
label("20.11.2027", [140, y + 96, 220, 34], 24, { bind: "{ngày lễ 2}" });
rule([169, y + 131, 162, 2]);
label("(TỨC NGÀY 23 THÁNG 10 NĂM ĐINH MÙI)", [40, y + 139, 420, 24], 15, { bind: "({ÂM LỊCH LỄ 2})" });
photo(asset("pin"), [237, y + 176, 26, 34], "fadeIn", 0.2, { alt: "Ghim địa điểm", objectFit: "contain" });
text("Khách sạn Hoa Mận", [34, y + 220, 432, 44], { font: CALLIGRAPHY, size: 31, color: INK, bind: "{địa điểm lễ 2}" }, "fadeIn", 0.2);
label("SỐ 30 LÝ THƯỜNG KIỆT, HOÀN KIẾM, HÀ NỘI", [34, y + 264, 432, 24], 15, { bind: "{ĐỊA CHỈ LỄ 2}" });
label("ĐÓN KHÁCH TRƯỚC GIỜ LÀM LỄ 30 PHÚT", [34, y + 286, 432, 24], 15);
text("XEM BẢN ĐỒ", [144, y + 322, 212, 32], {
  font: SANS,
  size: 15,
  color: INK,
  radius: 16,
  lineHeight: 2.1,
  outline: { width: 1, color: INK },
  click: { type: "link", url: mapDirectionsUrl(VENUE) },
  profile: "ceremony:2",
}, "fadeIn", 0.3);
y += 438;

// ===========================================================================
// 6. Album
// ===========================================================================
text("Album ảnh cưới", [14, y, 320, 66], { font: HAND, size: 43, color: INK, align: "left", lineHeight: 1.5 }, "fadeIn");
rule([318, y + 38, 170, 2]);
text(
  "Bộ ảnh này chụp trong một buổi chiều cuối thu, nắng xiên qua khung cửa và hai đứa cười suốt từ đầu đến cuối. Mời bạn xem cùng chúng mình nhé.",
  [12, y + 68, 476, 76],
  { font: SANS, size: 16, color: INK, italic: true, lineHeight: 1.45 },
  "fadeIn",
);
y += 164;
const ALBUM = [PHOTO.couple, PHOTO.bride, PHOTO.groom, PHOTO.portrait, PHOTO.hands, PHOTO.wide];
widget("slideshow", [12, y, 476, 686], { media: { ...DEFAULT_MEDIA, images: ALBUM, interval: 4 }, borderRadius: 10 });
widget("album", [12, y + 698, 476, 76], { media: { ...DEFAULT_MEDIA, images: ALBUM, columns: 6 }, borderRadius: 4 });
y += 810;

// ===========================================================================
// 7. Xác nhận tham dự và mừng cưới
// ===========================================================================
label("BẠN TRẢ LỜI GIÚP CHÚNG MÌNH ĐỂ GIA ĐÌNH XẾP ĐỦ CHỖ NGỒI\nVÀ ĐÓN TIẾP BẠN CHU ĐÁO HƠN NHÉ!", [12, y, 476, 48], 15);
y += 62;
text("Xác nhận tham dự", [20, y, 460, 76], { font: SCRIPT, size: 56, color: PLUM }, "fadeIn");
y += 84;
widget("rsvp", [36, y, 428, 0], {
  ...WIDGET_STYLE,
  fontFamily: SERIF,
  color: PLUM,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, title: "Phiếu trả lời", buttonColor: INK, buttonTextColor: "#ffffff" },
});
y += createWidgetElement("rsvp").size.height + 36;
text("GỬI QUÀ MỪNG CƯỚI", [39, y, 422, 42], {
  font: SANS,
  size: 17,
  color: "#ffffff",
  bg: "#000000",
  radius: 21,
  lineHeight: 2.45,
  shadow: false,
  click: { type: "gift" },
}, "fadeIn");
y += 66;
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  backgroundColor: PAPER,
  borderRadius: 18,
  gift: {
    title: "Hộp mừng cưới",
    bankCode: "VCB",
    accountNumber: "0123456789",
    accountName: "NGUYEN VAN A",
    note: "Mung cuoi Ngoc Han Duc Huy",
  },
});
y += 402;

// ===========================================================================
// 8. Ảnh cuối và lời cảm ơn
// ===========================================================================
photo(PHOTO.smile, [0, y, 500, 478], "fadeIn", 0);
shape("rectangle", [0, y + 214, 500, 185], { fill: "rgba(243,238,232,0.68)", stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0.1);
hand("Cảm ơn bạn!", [40, y + 222, 420, 62], 40, 0.3);
label("CẢM ƠN BẠN ĐÃ ĐỌC TẤM THIỆP NHỎ NÀY.\nHAI GIA ĐÌNH MONG ĐƯỢC ĐÓN BẠN TRONG NGÀY VUI,\nHẸN GẶP BẠN THẬT SỚM NHÉ!", [20, y + 290, 460, 80], 17, {}, 0.3);
y += 478;

export const callaLetterTemplate: Template = {
  id: "calla-letter",
  name: "Thư hoa calla",
  thumbnail: asset("cover-3"),
  category: "wedding",
  accent: PLUM,
  code: "W004",
  tier: "FREE",
  description:
    "Phong thư có dấu sáp, chạm để mở. Bên trong là hai tấm ảnh kẹp nghiêng, bó calla đỏ rượu và chữ viết tay mảnh trên nền trắng.",
  publishedAt: "2026-12-26",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: "#ffffff",
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
    intro: {
      style: "letter-calla",
      title: COUPLE_TITLE,
      subtitle: "Thiệp mời",
      buttonText: "Nhấp để mở",
      color: "#ffffff",
      textColor: INK,
    },
  },
  elements,
};
