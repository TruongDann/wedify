/**
 * Mẫu "Phong bì hoa cúc" — phong bì kem nằm ngay đầu thiệp, khách chạm thì nắp lật, tấm ảnh trượt lên và tim bay ra.
 * Bên dưới là lời mời chữ vàng, chân dung hai người, dải phim đen, ảnh biển và ảnh núi lúc chiều.
 *
 * Ảnh trong public/assets/images/templates/daisy-envelope: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { envelopeHeight } from "@/features/card/utils/envelope";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/daisy-envelope/${name}.webp`;
const DAISY = "/assets/images/intro/letter-flower-daisy-paint.webp";
const ROSE = "/assets/images/intro/letter-flower-rose-paint.webp";

// Bảng màu chung
const INK = "#1b1a18";
const GOLD = "#b39a78";
const BROWN = "#94745c";

// Font chung
const DISPLAY = "Mallong";
const CONDENSED = "FTV VIP Signora";
const STRIP = "iCiel Showcase";
const SANS = "Quicksand";
const SERIF = "Playfair Display";
const TITLE = "PCMP Camiro";

const PHOTO = {
  dip: asset("photo-dip"),
  apart: asset("photo-apart"),
  gaze: asset("photo-gaze"),
  groom: asset("photo-groom"),
  bride: asset("photo-bride"),
  rocks: asset("photo-rocks"),
  laugh: asset("photo-laugh"),
  shore: asset("photo-shore"),
  sky: asset("photo-sky-blue"),
  month: asset("photo-lead-dusk"),
};

const WEDDING_DATE = "2027-12-18T16:00";
const VENUE = "Số 12 Trần Phú, Vĩnh Nguyên, Nha Trang";
const { elements, text, photo, decor, shape, widget } = createBuilder("dsy", WEDDING_DATE);

const say = (content: string, box: Box, style: TextStyle, delay = 0) => text(content, box, { color: INK, ...style }, "fadeIn", delay);
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
const ornament = (src: string, alt: string, box: Box, delay = 0) => photo(src, box, "fadeIn", delay, { alt, objectFit: "contain" });
const heart = (y: number) => shape("heart", [237, y, 26, 22], { fill: GOLD, stroke: "transparent", strokeWidth: 0 }, "zoom", 0);
/** Dải ba chữ: trái, giữa, phải */
const strip = (y: number, words: [string, string, string], size = 26, color = INK, font = STRIP) =>
  words.forEach((word, i) =>
    say(word, [26 + i * 149.3, y, 149.3, size * 1.4], { font, size, color, align: (["left", "center", "right"] as const)[i], lineHeight: 1.4, shadow: false }),
  );
const title = (content: string, y: number, box: Box = [20, y, 460, 68]) => say(content, box, { font: TITLE, size: 58, spacing: 3, color: GOLD, lineHeight: 1.2 });

const WIDGET_STYLE = {
  color: INK,
  accentColor: GOLD,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Phong bì chạm để mở
// ===========================================================================
strip(4, ["YOU ARE", "THE LOVE OF", "MY LIFE"], 19);
say("Wedding Invitation", [10, 66, 480, 104], { font: "FTV VIP Katty Diona", size: 62, lineHeight: 1.5 });
ornament(DAISY, "Bó hoa cúc", [-26, 92, 124, 188, -4], 0.1);
ornament(ROSE, "Nhành hoa hồng", [398, 508, 134, 226, 0], 0.1);
widget("envelope", [99, 502 - envelopeHeight(300), 300, envelopeHeight(300)], {
  ...WIDGET_STYLE,
  fontFamily: DISPLAY,
  envelope: { image: PHOTO.gaze, paperColor: "#dad3c7", liningColor: "#c5bcab", sealColor: "#8a5a3c", sealText: "", openOn: "tap", flat: true },
});

// ===========================================================================
// 2. Lời mời
// ===========================================================================
say("TRÂN TRỌNG KÍNH MỜI", [20, 566, 460, 40], { font: DISPLAY, size: 23, lineHeight: 1.6 });
say(GUEST_NAME_TOKEN, [30, 606, 440, 40], { font: CONDENSED, size: 27, color: BROWN, lineHeight: 1.4 }, 0.1);
say("ĐẾN DỰ BUỔI TIỆC CHUNG VUI\nCÙNG GIA ĐÌNH CHÚNG TÔI VÀO LÚC", [10, 694, 480, 72], { font: DISPLAY, size: 21, lineHeight: 1.6 });
say("16:00 | THỨ BẢY | 18.12.2027", [6, 778, 488, 66], { font: CONDENSED, size: 41, color: GOLD, lineHeight: 1.5, bind: "{GIỜ LỄ 2} | {THỨ LỄ 2} | {NGÀY LỄ 2}" }, 0.1);
say("(Tức ngày 21 tháng 11 năm Đinh Mùi)", [10, 850, 480, 28], { font: CONDENSED, size: 20, bind: "({âm lịch lễ 2})" });
decor("divider-key", [155, 896, 190, 11.4], "fadeIn", 0);
say("HÔN LỄ ĐƯỢC CỬ HÀNH TẠI", [8, 928, 484, 38], { font: DISPLAY, size: 21, lineHeight: 1.6 });
say("KHÁCH SẠN SÓNG BIỂN", [8, 972, 484, 60], { font: CONDENSED, size: 39, color: GOLD, lineHeight: 1.4, bind: "{ĐỊA ĐIỂM LỄ 2}" }, 0.1);
say(VENUE, [10, 1034, 480, 28], { font: CONDENSED, size: 20, bind: "{địa chỉ lễ 2}" });
text("Xem đường đi", [142, 1076, 217, 34], {
  font: SANS,
  size: 17,
  color: WHITE,
  bold: true,
  bg: BROWN,
  radius: 17,
  lineHeight: 2,
  shadow: false,
  click: { type: "link", url: mapDirectionsUrl(VENUE) },
  profile: "ceremony:2",
}, "fadeIn", 0.1);
say(
  "Gửi bạn tấm thiệp chúng mình tự tay chọn từng tấm ảnh.\nAi cầm thiệp này cũng là người rất thân của hai đứa.\nMong bạn và gia đình thu xếp đến chung vui,\nngồi lại ăn bữa cơm, chụp với nhau tấm hình.\nCảm ơn vì đã luôn thương chúng mình.\nHẹn gặp bạn hôm ấy nhé!",
  [9, 1176, 482, 190],
  { font: CONDENSED, size: 20, lineHeight: 1.55 },
);

// ===========================================================================
// 3. Ảnh núi trên nền tối và lời cảm ơn
// ===========================================================================
strip(1426, ["FALL IN", "LOVE", "WEDDING"]);
block([0, 1464, 500, 306], "#2b2a29");
photo(PHOTO.dip, [0, 1490, 500, 252], "fadeIn", 0);
say("Khi mây mù tan hết, ai cũng biết mình thương nhau", [10, 1745, 480, 22], { font: SANS, size: 15, color: WHITE, shadow: false });
say("Gửi gia đình và bạn bè,\ncảm ơn mọi người đã có mặt trong ngày đặc biệt này\nvà luôn đứng về phía hai đứa.", [10, 1812, 480, 82], { font: SANS, size: 17, lineHeight: 1.5 });
heart(1964);

// ===========================================================================
// 4. Chân dung hai người
// ===========================================================================
title("MY LOVER", 2030);
photo(PHOTO.groom, [53, 2134, 180, 258], "slideRight", 0);
photo(PHOTO.bride, [269, 2134, 181, 258], "slideLeft", 0.1);
shape("line", [131, 2410, 24, 1, 90], { fill: "transparent", stroke: GOLD, strokeWidth: 1 }, "fadeIn", 0);
shape("line", [347, 2410, 24, 1, 90], { fill: "transparent", stroke: GOLD, strokeWidth: 1 }, "fadeIn", 0);
say("Minh Quân", [20, 2438, 230, 46], { font: DISPLAY, size: 25, lineHeight: 1.5, bind: "{chú rể}" });
say("Bảo Châu", [252, 2438, 230, 46], { font: DISPLAY, size: 25, lineHeight: 1.5, bind: "{cô dâu}" });
say("Con trai ông Phạm Gia Bình\nvà bà Trần Thu Hương", [26, 2486, 224, 48], { font: CONDENSED, size: 17, color: BROWN, lineHeight: 1.4, bind: "Con trai ông {bố chú rể}\nvà bà {mẹ chú rể}" });
say("Con gái ông Lê Hữu Phước\nvà bà Ngô Kim Liên", [252, 2486, 224, 48], { font: CONDENSED, size: 17, color: BROWN, lineHeight: 1.4, bind: "Con gái ông {bố cô dâu}\nvà bà {mẹ cô dâu}" });
say("Trái tim em như cánh chim nhỏ\nbay mãi giữa trời rộng,\nrồi tìm thấy chỗ đậu bình yên\ntrong đôi mắt anh.", [20, 2590, 460, 100], { font: SERIF, size: 18, color: "#252525", lineHeight: 1.34 });
say("Ở đâu có người mình thương,\nở đó là nhà.", [40, 2738, 420, 50], { font: SANS, size: 17, lineHeight: 1.45 });

// ===========================================================================
// 5. Dải phim ba khung và đếm ngược
// ===========================================================================
strip(2844, ["WELCOME", "TO", "WEDDING"]);
photo(asset("film"), [0, 2885, 500, 1036], "fadeIn", 0, { alt: "Dải phim đen", objectFit: "fill" });
photo(PHOTO.apart, [48, 2913, 407, 278], "fadeIn", 0);
photo(PHOTO.dip, [48, 3196, 407, 279], "fadeIn", 0);
photo(PHOTO.gaze, [48, 3480, 407, 278], "fadeIn", 0);
say("Mình yêu ba điều trên đời", [60, 3156, 382, 24], { font: SANS, size: 16, color: WHITE });
say("Mặt trời, mặt trăng và em", [60, 3440, 382, 24], { font: SANS, size: 16, color: WHITE });
say("Mặt trời buổi sáng, mặt trăng ban đêm, còn em mãi mãi", [54, 3722, 395, 24], { font: SANS, size: 15, color: WHITE });
widget("countdown", [34, 3820, 432, 70], { ...WIDGET_STYLE, color: WHITE, accentColor: "transparent", fontFamily: "Times New Roman", countdownStyle: "small" });
say("Có lẽ ngoài kia còn nhiều điều đẹp lắm,\nnhưng với em, đẹp nhất vẫn là anh.", [10, 4014, 480, 62], { font: CONDENSED, size: 20, lineHeight: 1.55 });

// ===========================================================================
// 6. Ảnh biển, cặp đôi cắt viền trắng chồng lên
// ===========================================================================
photo(PHOTO.rocks, [99, 4159, 368, 491], "slideUp", 0);
say("MY LOVE", [16, 4208, 126, 30, 90], { font: STRIP, size: 21, color: GOLD, lineHeight: 1.4 });
say("FOREVER", [-6, 4364, 170, 30, 90], { font: STRIP, size: 21, color: GOLD, lineHeight: 1.4 });
photo(asset("couple-cutout"), [28, 4455, 230, 452], "slideRight", 0.2, { alt: "Ảnh cô dâu chú rể cắt viền", objectFit: "contain" });
say("I LOVE YOU", [226, 4704, 246, 58], { font: TITLE, size: 45, spacing: 2, color: GOLD, align: "right", lineHeight: 1.2 });
say("Mong gió xuân hiền với em hơn,\nthổi hết những điều buồn cũ,\nđể ngày nào cũng dịu êm.", [204, 4792, 266, 88], { font: DISPLAY, size: 17, align: "right", lineHeight: 1.7 });
photo(PHOTO.laugh, [0, 4909, 500, 261], "fadeIn", 0);
strip(5171, ["FALL IN", "LOVE", "WEDDING"], 22);
photo(PHOTO.shore, [0, 5204, 500, 262], "fadeIn", 0);
heart(5528);

// ===========================================================================
// 7. Lịch cưới trong khung đen
// ===========================================================================
title("SAVE THE DATE", 5588);
say("Đi một vòng thật lớn rồi vẫn gặp anh,\ntừ đó mọi con đường đều dịu dàng.", [40, 5694, 420, 52], { font: SANS, size: 17, lineHeight: 1.45 });
photo(asset("frame"), [32, 5818, 435, 697], "fadeIn", 0, { alt: "Khung đen", objectFit: "fill" });
photo(PHOTO.month, [58, 5849, 384, 548], "fadeIn", 0);
widget("calendar", [82, 6126, 336, 268], { ...WIDGET_STYLE, color: WHITE, accentColor: "#d8201f", fontFamily: "Arial", calendarHeader: false, dayMarker: "brush" });
say("Thứ Bảy, 18.12.2027 | 16:00", [58, 6418, 384, 38], { font: "FTV VIP Madam Ghea", size: 25, color: WHITE, shadow: false, lineHeight: 1.45, bind: "{thứ}, {ngày cưới} | {giờ}" });
say("Tức ngày 21 tháng 11 năm Đinh Mùi", [58, 6458, 384, 34], { font: "FTV VIP Madam Ghea", size: 20, color: WHITE, shadow: false, lineHeight: 1.45, bind: "{âm lịch}" });
say("Hạnh phúc là được nắm tay anh,\nđi hết quãng đường còn lại.", [46, 6566, 408, 64], { font: DISPLAY, size: 18.5, lineHeight: 1.7 });

// ===========================================================================
// 8. Ảnh biển mờ dần xuống nền trắng, hộp quà, xác nhận tham dự
// ===========================================================================
photo(PHOTO.sky, [0, 6671, 500, 846], "fadeIn", 0);
photo(asset("fade"), [0, 7217, 500, 302], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
strip(6688, ["SWEET", "WEDDING", "INVITATION"], 18, WHITE, "FTV VIP Belinda Avenue");
say("Lần nào cũng vậy, mình cứ kể chuyện hai đứa cho cả thế gian,\nvì mỗi lần nhìn em, mình lại thấy tự hào.", [10, 7450, 480, 58], { font: DISPLAY, size: 16.5, lineHeight: 1.7 });
heart(7570);
photo(asset("gift-flat"), [196, 7616, 108, 113, -4], "bounce", 0, { alt: "Hộp quà", objectFit: "contain", clickAction: { type: "gift" } });
say("Hộp quà cưới", [108, 7746, 284, 38], { font: DISPLAY, size: 21, lineHeight: 1.6 });
let y = 7808;
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  backgroundColor: "#f7f3ec",
  borderRadius: 8,
  gift: {
    title: "Mừng cưới",
    bankCode: "VCB",
    accountNumber: "0123456789",
    accountName: "NGUYEN VAN A",
    note: "Mung cuoi Bao Chau Minh Quan",
  },
});
y += 396;
widget("rsvp", [68, y, 364, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 6,
  borderWidth: 1,
  borderColor: "#e5dfd4",
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: GOLD, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 60;
photo(asset("couple-ink"), [194, y - 6, 112, 156], "fadeIn", 0, { alt: "Tranh vẽ cô dâu chú rể", objectFit: "contain" });
y += 162;
title("THANK YOU", y);
y += 110;

export const daisyEnvelopeTemplate: Template = {
  id: "daisy-envelope",
  name: "Phong bì hoa cúc",
  thumbnail: asset("cover-3"),
  category: "wedding",
  accent: GOLD,
  code: "W005",
  tier: "FREE",
  description:
    "Phong bì kem chạm để mở ngay đầu thiệp: nắp lật, ảnh trượt lên, tim bay ra. Có chân dung hai người, dải phim đen, ảnh biển và lịch cưới.",
  publishedAt: "2026-12-26",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: WHITE,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
    intro: null,
  },
  elements,
};
