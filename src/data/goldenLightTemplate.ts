/**
 * Mẫu "Nắng ấm" — ảnh bìa ngược nắng với hàng chữ vàng cỡ lớn đè lên ảnh, nền kem, tiêu đề nâu cam,
 * album lưới bo góc và lịch có dải thứ màu vàng. Bố cục kiểu tạp chí.
 *
 * Ảnh trong public/assets/images/templates/golden-light: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, createBuilder, round } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/golden-light/${name}.webp`;
const decorAsset = (name: string) => `/assets/images/decor/${name}.svg`;

// Bảng màu chung
const CREAM = "#f8f1ed";
const BROWN = "#9c5a1a";
const GOLD = "#e8d29b";
const INK = "#3b3232";

// Font chung
const DISPLAY = "FTV VIP Moving";
const SERIF = "Playfair Display";
const BODY = "FTV VIP Brikey Moura";
const HEADING = "FTV VIP Chetta Vissto";
const SCRIPT = "UVN Hoa Tay-1";
const DATE = "FTV VIP Scarlet Bradley";

const WEDDING_DATE = "2027-10-16T10:30";
const VENUE = "Số 15 Trung Hòa, Cầu Giấy, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("gld", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: SERIF, size, color: INK, lineHeight: 1.35, ...style }, "fadeIn", delay);
const heading = (content: string, y: number) => say(content, [10, y, 480, 38], 26, { font: HEADING, color: BROWN });
/** Ảnh album: bo góc nhẹ, bóng mềm */
const tile = (name: string, box: Box, delay = 0) => photo(asset(name), box, "slideUp", delay, { borderRadius: round(6), shadow: { enabled: true, x: 0, y: 2, blur: 8, color: "rgba(60,40,20,0.35)" } });

const WIDGET_STYLE = {
  color: INK,
  accentColor: GOLD,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: ảnh ngược nắng, chữ vàng cỡ lớn, ngày cưới ở chân ảnh
// ===========================================================================
photo(asset("photo-hero"), [0, 0, 500, 783], "fadeIn", 0);
photo(decorAsset("fade-cocoa"), [0, 383, 500, 400], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
text("Chung", [8, 408, 230, 150], { font: "SFU Edwardian Script", size: 92, color: GOLD, lineHeight: 1.5, shadow: false }, "slideRight", 0.2);
text("Một", [150, 440, 338, 170], { font: DISPLAY, size: 122, color: GOLD, align: "right", lineHeight: 1.35, shadow: false }, "slideLeft", 0.35);
text("Nhà", [6, 556, 482, 170], { font: DISPLAY, size: 122, color: GOLD, align: "right", lineHeight: 1.35, shadow: false }, "slideUp", 0.5);
say("16 . 10", [14, 732, 172, 40], 25, { font: "FTV VIP Belinda Avenue", color: GOLD, lineHeight: 1.5, bind: "{ngày} . {tháng}" });
say("2027", [316, 732, 172, 40], 25, { font: "FTV VIP Belinda Avenue", color: GOLD, lineHeight: 1.5, bind: "{năm}" });

// ===========================================================================
// 2. Lời mời và hai bên gia đình
// ===========================================================================
say("THIỆP CƯỚI", [10, 836, 480, 26], 18, { color: BROWN });
say("TRÂN TRỌNG KÍNH MỜI", [10, 872, 480, 26], 18, { color: BROWN });
say(GUEST_NAME_TOKEN, [10, 906, 480, 40], 26, { color: BROWN, italic: true, lineHeight: 1.45 });
say(
  "Có một ngày chúng mình đã chờ rất lâu,\nngày hai đứa đứng cạnh nhau trước mọi người\nvà nói lời hứa cho cả đời.\nMong bạn sắp xếp chút thời gian,\nđến ngồi cùng bàn, ăn với chúng mình một bữa cơm vui.",
  [15, 962, 470, 156],
  20,
  { font: BODY, color: "#000000", lineHeight: 1.5 },
);
photo(decorAsset("thread-heart"), [80, 1140, 340, 130], "fadeIn", 0.2, { alt: "Nét vẽ sợi chỉ", objectFit: "contain" });
const family = (left: number, side: string, parents: string, bind: string, place: string) => {
  say(side, [left, 1312, 230, 28], 18, { color: "#000000", bold: true });
  say(parents, [left, 1352, 230, 50], 15, { color: "#000000", bold: true, lineHeight: 1.6, bind });
  say(place, [left, 1410, 230, 26], 16, { color: "#000000" });
};
family(12, "NHÀ TRAI", "ÔNG VŨ ĐÌNH LÂM\nBÀ TRẦN THỊ HOA", "ÔNG {BỐ CHÚ RỂ}\nBÀ {MẸ CHÚ RỂ}", "Đống Đa, Hà Nội");
family(258, "NHÀ GÁI", "ÔNG ĐỖ QUANG MINH\nBÀ LÊ THỊ THU", "ÔNG {BỐ CÔ DÂU}\nBÀ {MẸ CÔ DÂU}", "Hồng Bàng, Hải Phòng");
tile("photo-groom", [29, 1481, 208, 310]);
tile("photo-bride", [262, 1481, 208, 310], 0.1);
say("Gia Huy", [16, 1812, 220, 74], 44, { font: "FTV VIP Katty Diona", color: BROWN, bold: true, lineHeight: 1.5, bind: "{tên gọi chú rể}" });
say("&", [230, 1816, 40, 66], 34, { font: "SFU Edwardian Script", color: BROWN, lineHeight: 1.6 });
say("Khánh An", [264, 1812, 220, 74], 44, { font: "FTV VIP Katty Diona", color: BROWN, bold: true, lineHeight: 1.5, bind: "{tên gọi cô dâu}" });

// ===========================================================================
// 3. Chuyện hai đứa và album
// ===========================================================================
text("Chuyện hai đứa", [10, 1896, 480, 96], { font: SCRIPT, size: 58, color: BROWN, lineHeight: 1.5 }, "slideUp", 0.1);
say("Từ người lạ thành người nhà", [10, 1988, 480, 26], 17, { color: BROWN });
say("Quen nhau vì đi nhờ xe trong một chiều mưa,\nthương nhau vì chuyến nào về cũng có người đợi.\nGiờ thì về chung một lối.", [18, 2022, 464, 76], 18, { color: "#000000" });
photo(asset("photo-lawn"), [48, 2124, 405, 507], "slideUp", 0);
heading("ALBUM CƯỚI", 2662);
tile("photo-wall", [13, 2716, 474, 263]);
const row = (y: number, names: [string, string, string]) => names.forEach((name, i) => tile(name, [13 + i * 163, y, 148, 214], i * 0.1));
row(2991, ["photo-stand", "photo-veil", "photo-bride"]);
row(3217, ["photo-near", "photo-hero", "photo-lawn"]);
tile("photo-lake", [13, 3443, 474, 312]);

// ===========================================================================
// 4. Ngày cưới: chữ viết tay, ngày lớn, lịch có dải thứ màu vàng
// ===========================================================================
text("Save", [40, 3776, 220, 124], { font: SCRIPT, size: 74, color: BROWN, lineHeight: 1.6 }, "slideRight", 0.1);
text("the", [196, 3842, 96, 58], { font: SCRIPT, size: 34, color: "#000000", lineHeight: 1.6 }, "fadeIn", 0.2);
text("Date", [236, 3814, 220, 124], { font: SCRIPT, size: 74, color: BROWN, lineHeight: 1.6 }, "slideLeft", 0.3);
say("10:30, THỨ BẢY", [10, 3942, 480, 40], 25, { font: DATE, lineHeight: 1.5, bind: "{giờ}, {THỨ}" });
say("16.10.2027", [10, 3978, 480, 70], 46, { font: DATE, color: BROWN, bold: true, lineHeight: 1.5, bind: "{ngày}.{tháng}.{năm}" });
say("(Tức ngày 17 tháng 9 năm Đinh Mùi)", [10, 4048, 480, 30], 20, { font: BODY, lineHeight: 1.4, bind: "({âm lịch})" });
text("", [10, 4091, 480, 352], { font: SERIF, size: 10, color: INK, outline: { width: 1, color: BROWN } }, "fadeIn", 0);
shape("rectangle", [11, 4098, 478, 30], { fill: GOLD, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((day, i) => say(day, [27 + i * 63.8, 4099, 64, 28], 19, { font: BODY, lineHeight: 1.45 }));
widget("calendar", [10, 4134, 480, 304], {
  ...WIDGET_STYLE,
  accentColor: "#d8201f",
  borderRadius: 0,
  calendarHeader: false,
  dayMarker: "brush",
});

// ===========================================================================
// 5. Địa điểm, đếm ngược
// ===========================================================================
heading("ĐỊA ĐIỂM", 4472);
say("TRUNG TÂM TIỆC CƯỚI", [10, 4512, 480, 34], 18, { font: DATE, lineHeight: 1.6 });
text("Hoa Nắng", [10, 4536, 480, 130], { font: "FTV VIP Brotherside Signature", size: 72, color: BROWN, lineHeight: 1.6, bind: "{địa điểm lễ 2}" }, "fadeIn", 0.1);
say(VENUE, [10, 4664, 480, 32], 20, { font: BODY, lineHeight: 1.5, bind: "{địa chỉ lễ 2}" });
widget("map", [0, 4716, 500, 310], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 0,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Trung tâm tiệc cưới Hoa Nắng", buttonText: "Chỉ đường" },
});
widget("countdown", [50, 5066, 400, 74], { ...WIDGET_STYLE, color: "#000000", fontFamily: BODY });

// ===========================================================================
// 6. Xác nhận tham dự, mừng cưới, ảnh kết
// ===========================================================================
let y = 5196;
heading("XÁC NHẬN THAM DỰ", y);
y += 58;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  accentColor: BROWN,
  backgroundColor: WHITE,
  borderWidth: 1,
  borderColor: GOLD,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: BROWN, buttonTextColor: WHITE },
});
y += createWidgetElement("rsvp").size.height + 56;
widget("giftQr", [115, y, 270, 340], {
  ...WIDGET_STYLE,
  accentColor: BROWN,
  backgroundColor: WHITE,
  borderWidth: 1,
  borderColor: GOLD,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Khanh An Gia Huy" },
});
y += 396;
photo(asset("photo-studio"), [0, y, 500, 356], "fadeIn", 0);
photo(decorAsset("fade-cream"), [0, y - 1, 500, 90, 180], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
photo(decorAsset("fade-cream"), [0, y + 268, 500, 90], "fadeIn", 0, { alt: "Lớp mờ", objectFit: "fill" });
say("Hẹn gặp bạn\ntrong ngày vui của chúng mình.\nCó bạn ngồi đó,\nbữa tiệc mới thật trọn.", [8, y + 124, 236, 110], 17, { font: BODY, color: WHITE, lineHeight: 1.45 });
y += 386;

export const goldenLightTemplate: Template = {
  id: "golden-light",
  name: "Nắng ấm",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: BROWN,
  code: "W007",
  tier: "FREE",
  description:
    "Thiệp kiểu tạp chí tông kem và vàng nâu: ảnh bìa ngược nắng có chữ vàng cỡ lớn, album lưới bo góc, lịch cưới có dải thứ màu vàng.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: CREAM,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
