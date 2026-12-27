/**
 * Mẫu "Biển xanh" — ảnh biển tràn khổ có tựa viết tay trắng, dải phim đen với ba khung ảnh, ảnh cắt người
 * viền trắng chồng lên ảnh lớn, lịch cưới nằm trong khung ảnh đen.
 *
 * Ảnh trong public/assets/images/templates/blue-sea: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/blue-sea/${name}.webp`;
const FADE = "/assets/images/decor/fade-white.svg";

// Bảng màu chung
const INK = "#1c1c1c";
const GOLD = "#b39a78";
const BLACK = "#0b0b0b";

// Font chung
const STRIP = "iCiel Showcase";
const SERIF = "Playfair Display";
const SANS = "Quicksand";
const NAME = "Mallong";
const TITLE = "PCMP Camiro";
const CONDENSED = "FTV VIP Signora";
const HAND = "FTV VIP BethanWhite";

const WEDDING_DATE = "2027-04-17T17:30";
const VENUE = "Đường Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa";
const { elements, text, photo, decor, shape, widget } = createBuilder("sea", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: INK, lineHeight: 1.5, ...style }, "fadeIn", delay);
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Dải ba chữ: trái, giữa, phải */
const strip = (y: number, words: [string, string, string], size: number, color = INK, font = STRIP) =>
  words.forEach((word, i) => say(word, [16 + i * 156, y, 156, size * 1.5], size, { font, color, align: (["left", "center", "right"] as const)[i] }));
/** Tim nhỏ và tiêu đề vàng đồng mở đầu mỗi phần */
const title = (content: string, y: number) => {
  decor("heart-bronze", [238, y, 24, 22], "zoom", 0);
  text(content, [10, y + 58, 480, 80], { font: TITLE, size: 46, color: GOLD, lineHeight: 1.5 }, "slideUp", 0.1);
};
/** Chữ xoay dọc, tâm ở (cx, cy) */
const vertical = (content: string, cx: number, cy: number, length: number, size: number, color: string, turn: 90 | -90 = 90, font = STRIP) =>
  say(content, [cx - length / 2, cy - size * 0.75, length, size * 1.5, turn], size, { font, color });

const WIDGET_STYLE = {
  color: INK,
  accentColor: BLACK,
  backgroundColor: "transparent",
  borderRadius: 0,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Bìa: ảnh biển tan vào nền trắng, tựa viết tay
// ===========================================================================
photo(asset("photo-hero"), [0, 0, 500, 794], "fadeIn", 0);
photo(FADE, [0, 610, 500, 186], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
strip(8, ["YOU ARE", "THE LOVE OF", "MY LIFE"], 18, WHITE);
text("Mình cưới", [44, 62, 330, 120, -8], { font: HAND, size: 82, color: WHITE, bold: true, lineHeight: 1.4 }, "slideRight", 0.2);
text("nhau nhé", [186, 146, 290, 110, -8], { font: HAND, size: 70, color: WHITE, bold: true, lineHeight: 1.4 }, "slideLeft", 0.4);
say("Lâu rồi chưa gặp, hẹn bạn ở đám cưới!", [10, 268, 480, 28], 18, { color: WHITE });
say("2027.04.17", [130, 298, 240, 30], 19, { font: "Montserrat", color: WHITE, bind: "{năm}.{tháng}.{ngày}" });
say("CHÚ RỂ", [40, 726, 205, 38], 25, { font: CONDENSED, align: "right" });
say("CÔ DÂU", [282, 726, 205, 38], 25, { font: CONDENSED, align: "left" });
say("Hải Đăng", [20, 764, 225, 40], 24, { font: NAME, align: "right", bind: "{tên gọi chú rể}" });
say("Ngọc Lam", [282, 764, 205, 40], 24, { font: NAME, align: "left", bind: "{tên gọi cô dâu}" });

// ===========================================================================
// 2. Lời mời
// ===========================================================================
title("WEDDING", 876);
say("THIỆP MỜI CƯỚI CỦA CHÚNG MÌNH", [10, 1050, 480, 44], 26, { font: "FTV VIP Belinda Avenue" });
strip(1166, ["FALL IN", "LOVE", "WEDDING"], 24);
photo(asset("photo-laugh"), [0, 1222, 500, 249], "fadeIn", 0);
block([0, 1471, 500, 36], BLACK);
say("Mây tan rồi, cả biển đều biết anh thương em", [10, 1476, 480, 26], 15, { font: SANS, color: WHITE });
say("Thân gửi", [10, 1552, 480, 28], 18, { italic: true });
say(GUEST_NAME_TOKEN, [10, 1582, 480, 44], 27, { color: GOLD });
say(
  "Người nhận được tấm thiệp này\nđều là người chúng mình muốn gặp nhất trong ngày hôm ấy.\nMong bạn và gia đình đến chung vui,\nnghe tiếng sóng và chứng kiến hai đứa về một nhà.\nCảm ơn bạn vì đã luôn ở bên chúng mình.",
  [10, 1636, 480, 128],
  16,
);
say("To our family and friends,\nthank you for celebrating our special day,\nsupporting us and sharing our love.", [10, 1808, 480, 82], 18, { font: SANS, lineHeight: 1.45 });
title("MY LOVER", 1960);
photo(asset("photo-groom"), [53, 2134, 180, 258], "slideRight", 0);
photo(asset("photo-bride"), [270, 2134, 180, 258], "slideLeft", 0.1);
[143, 360].forEach((x) => shape("line", [x - 16, 2426, 32, 2, 90], { fill: "transparent", stroke: "#cfcfcf", strokeWidth: 1 }, "fadeIn", 0));
say("Hải Đăng", [38, 2446, 210, 44], 26, { font: NAME, bind: "{tên gọi chú rể}" });
say("Ngọc Lam", [255, 2446, 210, 44], 26, { font: NAME, bind: "{tên gọi cô dâu}" });
say("Trái tim em như cánh chim nhỏ,\nbay qua bao nhiêu mùa gió biển,\ncuối cùng cũng tìm thấy bầu trời của mình\ntrong mắt anh.", [30, 2560, 440, 106], 18, { color: "#252525", lineHeight: 1.45 });
say("My heart, a small bird of the sea,\nhas found its sky in your eyes.", [40, 2708, 420, 54], 18, { font: SANS, lineHeight: 1.45 });

// ===========================================================================
// 3. Dải phim ba khung và đếm ngược trên nền đen
// ===========================================================================
strip(2836, ["WELCOME", "TO", "WEDDING"], 24);
block([0, 2885, 500, 1062], BLACK);
const film = (name: string, y: number, caption: string) => {
  photo(asset(name), [47, y, 406, 278], "fadeIn", 0);
  say(caption, [60, y + 242, 380, 26], 16, { font: SANS, color: WHITE });
};
film("photo-apart", 2913, "Đời này em thích ba thứ.");
film("photo-dip", 3197, "Mặt trời, mặt trăng và anh.");
film("photo-back", 3481, "Nắng cho ngày, trăng cho đêm, anh cho mãi mãi.");
const MARKS: [string, number, number, 90 | -90][] = [
  ["FILM 400", 24, 2990, -90],
  ["42", 24, 3110, -90],
  ["SAFETY FILM", 24, 3340, -90],
  ["43", 24, 3560, -90],
  ["WEDDING DAY", 476, 3080, 90],
  ["11A", 476, 3300, 90],
  ["17.04.27", 476, 3480, 90],
  ["12", 476, 3650, 90],
];
MARKS.forEach(([word, cx, cy, turn]) => vertical(word, cx, cy, 130, 11, "#e8e4da", turn, "Montserrat"));
widget("countdown", [34, 3808, 432, 100], { ...WIDGET_STYLE, color: WHITE, accentColor: WHITE, fontFamily: "FTV VIP Scarlet Bradley", countdownStyle: "plain" });

// ===========================================================================
// 4. Ảnh lớn chồng ảnh cắt người viền trắng
// ===========================================================================
say("Thế gian này có biết bao điều đẹp,\nnhưng trong lòng em, đẹp nhất vẫn là anh.", [10, 4012, 480, 62], 20, { font: CONDENSED });
vertical("MY LOVE", 78, 4236, 150, 21, "#bea12e");
vertical("FOREVER", 78, 4400, 150, 21, "#bea12e");
photo(asset("photo-embrace"), [99, 4159, 368, 491], "slideUp", 0);
photo(asset("couple-cutout"), [16, 4446, 257, 465], "slideRight", 0.2, { alt: "Ảnh cắt cô dâu chú rể", objectFit: "contain" });
text("I LOVE YOU", [250, 4692, 236, 66], { font: TITLE, size: 36, color: GOLD, align: "right", lineHeight: 1.5 }, "slideLeft", 0.2);
say("Mong gió xuân dịu dàng với em hơn,\nthổi hết muộn phiền,\nchỉ để lại một ngày êm.", [236, 4790, 250, 90], 16, { font: NAME, align: "right", lineHeight: 1.75 });
photo(asset("photo-lean"), [0, 4910, 500, 261], "fadeIn", 0);
strip(5173, ["Fall in", "love", "Wedding"], 20);
photo(asset("photo-rocks"), [0, 5206, 500, 261], "fadeIn", 0);

// ===========================================================================
// 5. Lịch cưới trong khung ảnh đen
// ===========================================================================
title("SAVE THE DATE", 5530);
say("Đi một vòng thật lớn rồi vẫn gặp lại anh,\ntừ đó thế gian bỗng hiền hòa.", [40, 5702, 420, 54], 18, { font: SANS, lineHeight: 1.4 });
block([32, 5818, 436, 697], "#161616");
photo(asset("photo-dusk"), [58, 5849, 384, 548], "fadeIn", 0);
widget("calendar", [92, 6090, 316, 290], {
  ...WIDGET_STYLE,
  color: WHITE,
  accentColor: "#d8201f",
  fontFamily: "Arial",
  calendarHeader: false,
  dayMarker: "brush",
});
say("Thứ Bảy, 17/04/2027", [50, 6412, 400, 42], 25, { font: "FTV VIP Madam Ghea", color: WHITE, bind: "{thứ}, {ngày}/{tháng}/{năm}" });
say("Âm lịch 11/3 | 17:30", [50, 6452, 400, 42], 25, { font: "FTV VIP Madam Ghea", color: WHITE, bind: "{âm lịch} | {giờ}" });
say("Hạnh phúc là được nắm tay anh,\ncùng nhau đi hết một đời bình yên.", [20, 6562, 460, 66], 18, { font: NAME, lineHeight: 1.75 });
photo(asset("photo-close"), [0, 6671, 500, 846], "fadeIn", 0);
photo(FADE, [0, 7180, 500, 338], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
strip(6686, ["SWEET", "WEDDING", "INVITATION"], 18, WHITE, "FTV VIP Belinda Avenue");
say("“Kể đi kể lại chuyện hai đứa cho cả thế gian nghe,\nvì lần nào nhìn em anh cũng thấy tự hào.”", [6, 7448, 488, 62], 17, { font: NAME, bold: true, lineHeight: 1.75 });

// ===========================================================================
// 6. Địa chỉ, xác nhận tham dự, mừng cưới, lời cảm ơn
// ===========================================================================
title("ĐỊA CHỈ", 7590);
widget("map", [60, 7760, 380, 320], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Nhà hàng Biển Xanh", buttonText: "Chỉ đường" },
});
say("Nhà hàng Biển Xanh, Nha Trang", [30, 8100, 440, 38], 20, { font: NAME, lineHeight: 1.7, bind: "{địa điểm lễ 2}" });
let y = 8196;
widget("rsvp", [50, y, 400, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderWidth: 1,
  borderColor: "#dcd6cc",
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: BLACK, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 50;
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderWidth: 1,
  borderColor: "#dcd6cc",
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Ngoc Lam Hai Dang" },
});
y += 386;
text("Thank you", [10, y, 480, 84], { font: TITLE, size: 48, color: GOLD, lineHeight: 1.5 }, "fadeIn", 0.1);
y += 130;

export const blueSeaTemplate: Template = {
  id: "blue-sea",
  name: "Biển xanh",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: "#5f7fa3",
  code: "W008",
  tier: "FREE",
  description:
    "Thiệp ảnh biển xanh mát: ảnh bìa tràn khổ có tựa viết tay, dải phim đen ba khung, ảnh cắt người viền trắng và lịch cưới trong khung ảnh đen.",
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
