/**
 * Mẫu "Đồng cỏ xanh" — thiệp kiểu tạp chí ảnh: ảnh cưới tràn khổ trên đồng cỏ, dải chữ ba cột, ảnh chồng ảnh,
 * chữ viết tay đỏ đè lên góc ảnh. Màn mở là phong thư kèm hoa hồng, chạm để mở (xem LetterIntro).
 *
 * Ảnh trong public/assets/images/templates/green-meadow: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { COUPLE_TITLE } from "@/features/card/utils/letterCover";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/green-meadow/${name}.webp`;

// Bảng màu chung
const INK = "#1b1a18";
const RED = "#b3100f";
const GREY = "#5a5a57";
const PALE = "#eaeee6";

// Font chung
const DISPLAY = "Mallong";
const CONDENSED = "FTV VIP Signora";
const STRIP = "FTV VIP Belinda Avenue";
const SERIF = "Playfair Display";
const SANS = "Quicksand";
const VERSE = "FTV VIP Soul Note Display";
const HAND = "FTV VIP BethanWhite";
const TIMES = "Times New Roman";

const PHOTO = {
  lift: asset("photo-lift"),
  liftSky: asset("photo-lift-sky"),
  reach: asset("photo-reach"),
  side: asset("photo-side"),
  walk: asset("photo-walk"),
  hug: asset("photo-hug"),
  close: asset("photo-close"),
  laugh: asset("photo-laugh"),
  embrace: asset("photo-embrace"),
};

const WEDDING_DATE = "2027-05-22T17:30";
const { elements, text, photo, decor, shape, widget } = createBuilder("mdw", WEDDING_DATE);

const say = (content: string, box: Box, style: TextStyle, delay = 0) => text(content, box, { color: INK, ...style }, "fadeIn", delay);
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Dải ba chữ: trái, giữa, phải */
const strip = (y: number, words: [string, string, string], style: TextStyle, inset = 28, binds: (string | undefined)[] = []) =>
  words.forEach((word, i) =>
    say(word, [inset + i * ((500 - inset * 2) / 3), y, (500 - inset * 2) / 3, style.size * 1.5], {
      align: (["left", "center", "right"] as const)[i],
      lineHeight: 1.5,
      bind: binds[i],
      ...style,
    }),
  );
/** Dòng chữ xoay dọc, tâm ở (cx, cy), dài `length` */
const vertical = (content: string, cx: number, cy: number, length: number, style: TextStyle) =>
  say(content, [cx - length / 2, cy - style.size * 0.75, length, style.size * 1.5, 90], { lineHeight: 1.5, ...style });
/** Hai nhánh nguyệt quế ôm dòng chữ */
const wreath = (y: number, color: string, size: number, light = false) => {
  const h = size * 2.7;
  const w = h * 0.427;
  photo(asset(light ? "laurel-fine-light" : "laurel-fine"), [250 - size * 4.1, y - size * 0.1, w, h], "fadeIn", 0, { alt: "Nhánh nguyệt quế", objectFit: "contain" });
  photo(asset(light ? "laurel-fine-light-r" : "laurel-fine-r"), [250 + size * 4.1 - w, y - size * 0.1, w, h], "fadeIn", 0, { alt: "Nhánh nguyệt quế", objectFit: "contain" });
  say("WEDDING\nINVITATION", [175, y, 150, size * 2.5], { font: light ? SANS : DISPLAY, size, color, lineHeight: 1.22, shadow: false });
};
const songHy = (name: "song-hy-cut" | "song-hy-brush", box: Box) => photo(asset(name), box, "zoom", 0.1, { alt: "Chữ song hỷ", objectFit: "contain" });

const WIDGET_STYLE = {
  color: INK,
  accentColor: RED,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: ảnh tràn khổ, tên hai bên, ngày cưới ở chân
// ===========================================================================
photo(PHOTO.lift, [0, -4, 500, 850], "fadeIn", 0);
say("Trân trọng mời", [10, 14, 480, 24], { font: SANS, size: 16, color: WHITE });
say(GUEST_NAME_TOKEN, [10, 40, 480, 34], { font: SANS, size: 22, color: WHITE, bold: true }, 0.2);
say("Đến dự lễ cưới của chúng mình", [40, 108, 420, 42], { font: DISPLAY, size: 26, color: WHITE, bold: true, lineHeight: 1.5 }, 0.3);
text("We got married", [6, 166, 172, 56, 17], { font: "FTV VIP Katty Diona", size: 36, color: WHITE, lineHeight: 1.5 }, "slideRight", 0.4);
say("Mai Phương", [2, 666, 246, 44], { font: DISPLAY, size: 23, color: WHITE, lineHeight: 1.5, bind: "{cô dâu}" }, 0.4);
say("CÔ DÂU", [2, 710, 246, 34], { font: CONDENSED, size: 24, color: WHITE });
say("Hoàng Nam", [252, 666, 246, 44], { font: DISPLAY, size: 23, color: WHITE, lineHeight: 1.5, bind: "{chú rể}" }, 0.4);
say("CHÚ RỂ", [252, 710, 246, 34], { font: CONDENSED, size: 24, color: WHITE });
say("22.05.2027", [130, 796, 240, 36], { font: CONDENSED, size: 26, color: WHITE, bind: "{ngày cưới}" }, 0.5);
strip(856, ["WEDDING", "INVITATION", "2027"], { font: STRIP, size: 20 }, 40, [undefined, undefined, "{năm}"]);
photo(PHOTO.reach, [0, 884, 500, 284], "fadeIn", 0);
say("Đúng người | Đúng lúc | Đúng nơi", [10, 1068, 480, 32], { font: CONDENSED, size: 23, color: WHITE });
say("Cảm ơn gia đình và bạn bè đã đi cùng chúng mình\ntới tận ngày hôm nay.", [21, 1112, 458, 42], { font: SANS, size: 14.5, color: WHITE, lineHeight: 1.35 });

// ===========================================================================
// 2. Chuyện chúng mình: ảnh ngang, chữ đỏ đè góc, lời ngỏ
// ===========================================================================
say("OUR LOVE STORY", [10, 1202, 480, 50], { font: DISPLAY, size: 30, bold: true, lineHeight: 1.5 });
say("Chuyện chúng mình", [200, 1250, 172, 24], { font: SANS, size: 16, align: "right" });
photo(PHOTO.side, [59, 1313, 382, 248], "slideUp", 0);
text("Sweet", [290, 1488, 200, 128, -20], { font: "FTV VIP Gillastone", size: 88, color: RED, shadow: false }, "slideLeft", 0.4);
wreath(1647, INK, 19);
say(
  "Ngày trước chúng mình nghĩ đám cưới là một buổi tiệc.\nLàm rồi mới biết đó là dịp hiếm hoi\nđể người ở xa về, người bận gác việc lại,\nvà mọi người mình thương ngồi chung một chỗ.\nCảm ơn bạn đã luôn ở đó.\nLâu rồi không gặp, chúng mình nhớ bạn lắm!",
  [10, 1726, 480, 186],
  { font: STRIP, size: 17, lineHeight: 1.8 },
);
say("22.05.2027", [120, 1938, 260, 34], { font: CONDENSED, size: 25, bind: "{ngày cưới}" });
say("Hẹn gặp bạn trong ngày cưới nhé!", [30, 2002, 440, 38], { font: DISPLAY, size: 21, lineHeight: 1.6 });

// ===========================================================================
// 3. Ảnh chồng ảnh trên khối xanh nhạt
// ===========================================================================
block([57, 2138, 282, 281], PALE);
photo(PHOTO.walk, [91, 2169, 385, 544], "slideUp", 0);
text("OUR\nLOVE STORY", [170, 2086, 304, 116], { font: "KD Moon Light", size: 38, color: RED, align: "right", lineHeight: 1.45, shadow: false }, "slideLeft", 0.2);
vertical("Đi qua bao mùa gió, vẫn chọn nắm tay nhau", 54, 2320, 440, { font: HAND, size: 30 });
block([10, 2624, 392, 219], WHITE);
photo(PHOTO.reach, [18, 2632, 376, 203], "slideRight", 0.2);
vertical("22.05", 441, 2768, 110, { font: "FTV VIP Madam Ghea", size: 26, spacing: 3, bind: "{ngày}.{tháng}" });
songHy("song-hy-cut", [20, 2888, 84, 82]);
say("FALL\nIN LOVE", [121, 2890, 240, 78], { font: SERIF, size: 28, color: GREY, align: "left", lineHeight: 1.33 });
say("Mong rằng khi quay đầu nhìn lại, ta vẫn có nhau,\nvẫn tay trong tay đi đến ngày tóc bạc.", [36, 2996, 430, 46], { font: VERSE, size: 19.5, color: "#000000", italic: true, align: "left", lineHeight: 1.2 });
strip(3101, ["YOU ARE", "MY DEAREST", "LOVE"], { font: SERIF, size: 20, color: GREY }, 38);
photo(PHOTO.hug, [37, 3137, 425, 565], "slideUp", 0);
text("Bình yên là khi\nở cạnh em", [62, 3622, 428, 150], { font: HAND, size: 60, color: "#d5211d", bold: true, align: "right", lineHeight: 1.2, shadow: false }, "slideLeft", 0.3);
say("Đồi xa vọng lại tiếng cười của hai đứa,\ngiữa muôn người, mình nhận ra nhau từ nhịp bước.\nTình yêu đến nhẹ như gió đầu mùa,\nrồi ở lại đến hết một đời.", [18, 3828, 464, 90], { font: VERSE, size: 19.5, color: "#000000", lineHeight: 1.2 });

// ===========================================================================
// 4. Thông tin: hai ảnh đứng và ảnh lớn có lịch
// ===========================================================================
shape("line", [0, 3985, 500, 2], { fill: "transparent", stroke: GREY, strokeWidth: 1 }, "fadeIn", 0);
say("LOVE", [27, 3992, 120, 30], { font: SERIF, size: 20, color: "#8c8c88", align: "left", lineHeight: 1.5 });
say("WEDDING", [152, 3992, 150, 30], { font: SERIF, size: 20, color: "#8c8c88", lineHeight: 1.5 });
say("INFORMATION", [303, 3992, 170, 30], { font: SERIF, size: 20, color: "#8c8c88", align: "right", lineHeight: 1.5 });
shape("line", [0, 4030, 500, 2], { fill: "transparent", stroke: GREY, strokeWidth: 1 }, "fadeIn", 0);
photo(PHOTO.lift, [29, 4057, 208, 293], "slideRight", 0);
photo(PHOTO.laugh, [262, 4057, 208, 293], "slideLeft", 0.1);
say("Mặt trời cho buổi sáng, mặt trăng cho ban đêm,\ncòn em cho tất cả những ngày còn lại.", [30, 4378, 440, 52], { font: SANS, size: 17, color: GREY, lineHeight: 1.45 });
songHy("song-hy-brush", [16, 4467, 97, 88]);
say("YOU\nARE PERFECT", [121, 4472, 300, 78], { font: SERIF, size: 26, align: "left", lineHeight: 1.42 });
say("Thương một người, dành trọn một đời", [117, 4562, 373, 30], { font: VERSE, size: 20, color: "#000000", italic: true, align: "left" });
photo(PHOTO.close, [0, 4647, 500, 751], "fadeIn", 0);
strip(4652, ["22.05", "FALL IN", "LOVE"], { font: SANS, size: 17, color: WHITE, shadow: false }, 14, ["{ngày}.{tháng}"]);
wreath(4694, WHITE, 14, true);
widget("calendar", [82, 5046, 336, 330], {
  ...WIDGET_STYLE,
  color: WHITE,
  accentColor: "#d8201f",
  backgroundColor: "rgba(58,58,54,0.42)",
  borderRadius: 0,
  fontFamily: "Arial",
  calendarHeader: false,
  dayMarker: "brush",
});
say("Thứ Bảy, 22.05.2027 | 17:30", [10, 5440, 480, 26], { font: TIMES, size: 19, italic: true, bind: "{thứ}, {ngày cưới} | {giờ}" });
say("Tức ngày 17 tháng 4 năm Đinh Mùi", [10, 5466, 480, 26], { font: TIMES, size: 19, italic: true, bind: "{âm lịch}" });
widget("countdown", [109, 5543, 282, 70], { ...WIDGET_STYLE, color: WHITE, accentColor: "#940000", borderRadius: 5, fontFamily: TIMES, countdownStyle: "small" });
say("Nắng vừa lên, rơi xuống một góc đồi,\nmình đi qua ngàn sông núi\nchỉ để cùng em\nqua bốn mùa, ăn chung ba bữa.", [26, 5696, 435, 86], { font: VERSE, size: 18.5, color: "#000000", align: "left", lineHeight: 1.2 });

// ===========================================================================
// 5. Hai ảnh nhỏ, một ảnh khung trắng trên khối xanh nhạt
// ===========================================================================
block([2, 5942, 498, 349], PALE);
photo(PHOTO.laugh, [105, 5843, 181, 241], "slideUp", 0);
photo(PHOTO.side, [304, 5843, 181, 241], "slideUp", 0.1);
say("Khi mây mù tan hết\nai cũng biết mình thương nhau", [46, 6094, 420, 90], { font: "FTV VIP Faugllin Balseyn", size: 26, color: "#383838", align: "left", lineHeight: 1.7 });
block([37, 6192, 358, 358], WHITE);
photo(PHOTO.embrace, [48, 6203, 336, 336], "slideUp", 0.1);
vertical("FOREVER", 426, 6342, 116, { font: STRIP, size: 19 });
vertical("AND", 426, 6429, 74, { font: STRIP, size: 19 });
vertical("EVER", 426, 6503, 77, { font: STRIP, size: 19 });
say("Em tựa vào núi, băng qua rừng xanh,\nthoáng như cánh chim, bừng như hoa nở.\nGiữa cỏ cây nhiều đến vô tận,\nanh chỉ thấy em là ngọn đồi dịu dàng.", [20, 6618, 460, 86], { font: VERSE, size: 18.5, color: "#000000", lineHeight: 1.2 });
widget("map", [90, 6748, 320, 310], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:2",
  map: { address: "Đường Trần Phú, Phường 3, Đà Lạt", placeName: "Nhà vườn Đồi Cỏ", buttonText: "Chỉ đường" },
});
decor("divider-flourish", [90, 7086, 320, 40], "fadeIn", 0.1);

// ===========================================================================
// 6. Hai ảnh kết, xác nhận tham dự, mừng cưới, lời cảm ơn
// ===========================================================================
photo(PHOTO.reach, [0, 7150, 500, 227], "fadeIn", 0);
strip(7392, ["LOVE YOU", "FOREVER", "AND EVER"], { font: STRIP, size: 21 }, 24);
photo(PHOTO.liftSky, [0, 7428, 500, 669], "fadeIn", 0);
text("You are my\nsunshine", [60, 7440, 380, 156], { font: "FTV VIP Perfect Beloved", size: 58, color: WHITE, lineHeight: 1.3 }, "slideUp", 0.3);
let y = 8160;
widget("rsvp", [68, y, 364, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 6,
  borderWidth: 1,
  borderColor: "#dddcd6",
  shadow: true,
  fontFamily: SANS,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: INK, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 56;
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  backgroundColor: PALE,
  borderRadius: 6,
  fontFamily: SANS,
  gift: {
    title: "Hộp mừng cưới",
    bankCode: "VCB",
    accountNumber: "0123456789",
    accountName: "NGUYEN VAN A",
    note: "Mung cuoi Mai Phuong Hoang Nam",
  },
});
y += 392;
photo(asset("couple-wave"), [205, y - 4, 90, 156], "fadeIn", 0, { alt: "Tranh vẽ cô dâu chú rể", objectFit: "contain" });
y += 166;
say("Thank you", [10, y, 480, 96], { font: "FTV VIP The Hamstter", size: 62, lineHeight: 1.4 }, 0.2);
y += 134;

export const greenMeadowTemplate: Template = {
  id: "green-meadow",
  name: "Đồng cỏ xanh",
  thumbnail: asset("cover-3"),
  category: "wedding",
  accent: RED,
  code: "W003",
  tier: "FREE",
  description:
    "Thiệp kiểu tạp chí ảnh: ảnh cưới tràn khổ, ảnh chồng ảnh trên khối xanh nhạt, chữ viết tay đỏ đè lên góc ảnh. Mở đầu bằng phong thư chạm để mở.",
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
    intro: {
      style: "letter-rose",
      title: COUPLE_TITLE,
      subtitle: "Thiệp mời",
      buttonText: "Nhấp để mở",
      color: "#ffffff",
      textColor: INK,
    },
  },
  elements,
};
