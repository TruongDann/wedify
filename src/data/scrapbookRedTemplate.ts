/**
 * Mẫu "Sổ dán ảnh đỏ" — ảnh cắt người viền giấy dán lên các mảng giấy đỏ, giấy nâu xé mép, băng dính, ghim, kẹp,
 * hoa ép; chữ nghiêng như viết tay trong sổ lưu niệm.
 *
 * Ảnh trong public/assets/images/templates/scrapbook-red: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, WHITE, arch, createBuilder } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/scrapbook-red/${name}.webp`;

// Bảng màu chung
const PAPER = "#e6dac8";
const RED = "#b23a40";
const DARK = "#8f2f30";
const KRAFT = "#c9a87c";
const CREAM = "#f7f1ec";

// Font chung
const TALL = "FTV VIP Signora";
const CUT = "SVN-Mightiest";
const SCRIPT = "FTV VIP Summerfun";
const SANS = "Quicksand";

const WEDDING_DATE = "2027-09-25T11:00";
const VENUE = "Số 60 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội";
const { elements, text, photo, shape, widget } = createBuilder("scr", WEDDING_DATE);

// Chữ đỏ trên nền giấy tô đậm vì font nét mảnh; chữ sáng trên giấy đỏ giữ nét thường
const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0) =>
  text(content, box, { font: TALL, size, color: DARK, lineHeight: 1.5, shadow: false, bold: !style.color && !style.font, ...style }, "fadeIn", delay);
const paper = (name: string, box: Box, delay = 0) => photo(asset(name), box, "fadeIn", delay, { alt: "Mảng giấy", objectFit: "fill" });
const item = (name: string, box: Box, alt: string, delay = 0.1) => photo(asset(name), box, "fadeIn", delay, { alt, objectFit: "contain" });
/** Ảnh dán có viền giấy */
const print = (name: string, box: Box, color = PAPER, width = 9, delay = 0) =>
  photo(asset(name), box, "zoom", delay, {
    border: { width, color, style: "solid", position: "all" },
    shadow: { enabled: true, x: 2, y: 5, blur: 12, color: "rgba(60,20,15,0.35)" },
  });
const block = (box: Box, fill: string) => shape("rectangle", box, { fill, stroke: "transparent", strokeWidth: 0 }, "fadeIn", 0);
/** Dòng chữ nghiêng có gạch chân, như viết tay trong sổ */
const note = (content: string, left: number, y: number, width: number, turn: number, delay = 0) => {
  text(content, [left, y, width, 46, turn], { font: TALL, size: 32, color: WHITE, align: "left", lineHeight: 1.4, shadow: false }, "slideRight", delay);
  shape("line", [left, y + 48, width, 2, turn], { fill: "transparent", stroke: "rgba(255,255,255,0.75)", strokeWidth: 1.2 }, "fadeIn", delay);
};
/** Tiêu đề chữ giấy cắt */
const cut = (content: string, box: Box, size: number, color = RED, delay = 0.1) =>
  text(content, box, { font: CUT, size, color, lineHeight: 1.3, spacing: 2, shadow: false }, "zoom", delay);

const WIDGET_STYLE = {
  color: DARK,
  accentColor: RED,
  backgroundColor: "transparent",
  borderRadius: 4,
  fontFamily: SANS,
};

// ===========================================================================
// 1. Bìa: giấy đỏ xé mép, giấy nâu, ảnh cắt hai người
// ===========================================================================
paper("paper-kraft", [0, 170, 500, 720]);
paper("paper-red-top", [0, 0, 500, 292]);
text("We're married", [6, 14, 300, 110, -10], { font: SCRIPT, size: 40, color: "#f5e6e6", lineHeight: 1.6, shadow: false }, "slideRight", 0.1);
say("Nhật Minh", [206, 74, 190, 66], 42, { color: PAPER, bind: "{tên gọi chú rể}" }, 0.2);
say("&", [278, 132, 56, 44], 28, { font: SANS, color: PAPER }, 0.2);
say("Thảo Chi", [300, 158, 190, 66], 42, { color: PAPER, bind: "{tên gọi cô dâu}" }, 0.3);
item("eucalyptus", [424, 250, 84, 140, 24], "Nhánh khuynh diệp");
photo(asset("couple-sticker"), [16, 176, 470, 746], "slideUp", 0.1, { alt: "Ảnh cắt cô dâu chú rể", objectFit: "contain" });
paper("paper-kraft", [0, 1570, 500, 1090]);
paper("paper-red", [0, 812, 500, 830]);
item("tape-red", [204, 778, 290, 62, -4], "Băng dính đỏ");
text("Mình về chung một nhà", [212, 784, 274, 48, -4], { font: TALL, size: 25, color: CREAM, lineHeight: 1.7, shadow: false }, "slideLeft", 0.3);

note("Khi bạn cầm trên tay tấm thiệp này", 22, 946, 362, -8);
note("thì đám cưới của tụi mình...", 146, 1044, 290, -4, 0.1);
note("sắp tới rồiiii!", 54, 1130, 168, -1, 0.2);
note("Nên phải mời bạn cho thật đàng hoàng", 34, 1206, 400, 0, 0.3);
say("Trân trọng mời", [20, 1322, 460, 32], 20, { color: CREAM });
say(GUEST_NAME_TOKEN, [20, 1352, 460, 52], 34, { color: WHITE });
say("đến dự lễ cưới của tụi mình.\nCó bạn ở đó, ngày vui mới đủ người.", [20, 1408, 460, 60], 20, { color: CREAM });
say("To our family and friends,\nthank you for celebrating our special day,\nsupporting us and sharing our love.", [40, 1488, 420, 72], 16, { font: SANS, color: PAPER, lineHeight: 1.4 });

// ===========================================================================
// 2. Cô dâu, chú rể trên giấy nâu
// ===========================================================================
item("tape-kraft", [-22, 1668, 318, 92, -4], "Băng dính giấy");
item("tape-kraft", [54, 1722, 292, 84, 4], "Băng dính giấy");
cut("ABOUT", [-2, 1676, 262, 70, -5], 50);
cut("US", [180, 1726, 140, 70, 3], 50, RED, 0.2);
item("daisy", [388, 1676, 84, 84, 12], "Hoa cúc trắng");
block([0, 2160, 500, 92], DARK);
photo(asset("bride-sticker"), [-2, 1846, 254, 379], "slideRight", 0, { alt: "Ảnh cắt cô dâu", objectFit: "contain" });
say("Thương em như ngọn gió dài,\ncuốn anh về một phía.\nQua bao nhiêu chuyến xe đêm,\nnơi nào có em\nthì nơi đó anh dừng lại.", [240, 1862, 246, 200], 21, { align: "right", lineHeight: 1.85 });
say("Cô dâu: Thảo Chi", [238, 2182, 252, 50], 30, { color: WHITE, bind: "Cô dâu: {tên gọi cô dâu}" });
photo(asset("groom-sticker"), [238, 2234, 258, 396], "slideLeft", 0.1, { alt: "Ảnh cắt chú rể", objectFit: "contain" });
say("Em là lá thư tình\ncủa những ngày đã qua,\nlà ráng chiều chưa tan,\nlà người anh thương thật lâu.", [14, 2310, 236, 164], 21, { align: "left", lineHeight: 1.85 });
say("Chú rể: Nhật Minh", [6, 2534, 246, 50], 30, { bind: "Chú rể: {tên gọi chú rể}" });
paper("paper-red-band", [-4, 2600, 508, 150]);

say("Mưa tan vào phố,\ntrăng sáng vì có em.\nAnh đi qua bao con đường,\nvẫn chỉ nhớ đường về bên em.", [50, 2780, 400, 132], 22, { lineHeight: 1.5 });
item("baby-breath", [372, 2880, 116, 116, 10], "Hoa baby khô");
print("photo-hands", [40, 2960, 420, 279], "#bbaf7d", 8);
item("tape-kraft", [326, 2934, 150, 60, 17], "Băng dính giấy");
item("pin", [424, 2918, 44, 97, 16], "Đinh ghim đỏ");

// ===========================================================================
// 3. Chữ giấy cắt và ảnh cắt trên vòm đỏ
// ===========================================================================
item("tape-kraft", [-20, 3290, 344, 92, -4], "Băng dính giấy");
item("tape-kraft", [176, 3370, 346, 84, 2], "Băng dính giấy");
cut("WELCOME", [2, 3300, 300, 66, -4], 44);
cut("TO OUR", [330, 3304, 160, 48, 0], 26, KRAFT, 0.15);
cut("WEDDING", [196, 3376, 300, 66, 1], 44, RED, 0.2);
say("Đời thì ngắn,\nthương thì dài.", [14, 3396, 158, 62], 20);
item("film", [-46, 3950, 168, 132, -24], "Cuộn phim");
text("", [96, 3520, 408, 640], { font: SANS, size: 10, color: WHITE, bg: RED, radius: 200 }, "fadeIn", 0);
block([96, 3830, 408, 330], RED);
photo(asset("couple-sticker"), [30, 3486, 460, 730], "slideUp", 0.1, { alt: "Ảnh cắt cô dâu chú rể", objectFit: "contain" });
block([0, 4160, 500, 70], PAPER);
text("We got married", [104, 4040, 390, 120, -2], { font: "FTV VIP The Hamstter", size: 62, color: RED, bold: true, lineHeight: 1.6, shadow: false }, "slideLeft", 0.3);
say("Nắng rơi xuống phố đông người,\nhòa vào tiếng cười của hai đứa.\nĐi qua bao nhiêu ngày thường,\nđể cùng em đủ bốn mùa.", [50, 4206, 400, 150], 24);

// ===========================================================================
// 4. Hai ảnh dán nghiêng, thông tin buổi tiệc
// ===========================================================================
print("photo-plane", [58, 4420, 436, 290, -5], CREAM, 6);
item("binder", [392, 4376, 62, 89, 4], "Kẹp giấy đen");
item("daisy", [8, 4660, 96, 96, -14], "Hoa cúc trắng");
print("photo-wow", [26, 4742, 372, 247, 3], CREAM, 9, 0.1);
item("film", [372, 4830, 160, 126, 4], "Cuộn phim");
item("tape-rose", [300, 4726, 118, 46, 20], "Băng dính hồng");
text("", [40, 5034, 420, 222], { font: SANS, size: 10, color: DARK, outline: { width: 1.5, color: WHITE } }, "fadeIn", 0);
say("Thời gian tổ chức", [30, 5054, 440, 28], 19, { font: SANS, bold: true });
say("11:00, Thứ Bảy, 25.09.2027", [30, 5084, 440, 28], 19, { font: SANS, bind: "{giờ}, {thứ}, {ngày cưới}" });
say("(ngày 25 tháng 8 năm Đinh Mùi)", [30, 5112, 440, 26], 17, { font: SANS, bind: "({âm lịch})" });
say("Địa chỉ tổ chức tiệc cưới", [30, 5150, 440, 28], 19, { font: SANS, bold: true });
say("Nhà hàng Hồng Phúc", [30, 5180, 440, 28], 19, { font: SANS, bind: "{địa điểm lễ 2}" });
say(VENUE, [50, 5208, 400, 40], 16, { font: SANS, lineHeight: 1.25, bind: "{địa chỉ lễ 2}" });
block([0, 5292, 416, 366], KRAFT);
text("", [16, 5308, 440, 336], { font: SANS, size: 10, color: WHITE, bg: DARK, radius: 6 }, "fadeIn", 0);
widget("map", [28, 5320, 416, 312], {
  ...WIDGET_STYLE,
  backgroundColor: CREAM,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Nhà hàng Hồng Phúc", buttonText: "Chỉ đường" },
});

// ===========================================================================
// 5. Tờ lịch trên giấy sổ, đếm ngược
// ===========================================================================
paper("paper-note", [66, 5720, 420, 400, 5]);
paper("paper-note", [36, 5706, 424, 404, -4]);
item("paperclip", [398, 5674, 30, 104, 14], "Kẹp giấy");
text("Tháng 9", [130, 5734, 236, 60, -4], { font: SCRIPT, size: 32, color: RED, lineHeight: 1.6, shadow: false, bind: "Tháng {tháng}" }, "fadeIn", 0.1);
widget("calendar", [90, 5790, 326, 290, -4], {
  ...WIDGET_STYLE,
  color: "#c31818",
  accentColor: "#d8201f",
  calendarHeader: false,
  dayMarker: "brush",
  fontFamily: "Arial",
});
item("pressed-flower", [14, 6050, 84, 80, -18], "Hoa ép hồng");
widget("countdown", [46, 6156, 408, 76], { ...WIDGET_STYLE, color: WHITE });

// ===========================================================================
// 6. Ảnh trên nền giấy đỏ, trang ghi chú, ảnh khung nâu
// ===========================================================================
say("Có người nói,\nnơi lòng mình yên chính là quê nhà.\nTừ giây phút ấy,\nanh chỉ muốn cùng em dựng một mái ấm.", [20, 6276, 460, 150], 24);
paper("paper-red-band", [0, 6720, 500, 380]);
print("photo-heart", [66, 6460, 368, 491], DARK, 2);
say("Với anh,\nem là ánh sáng rực rỡ,\ncũng là cơn gió nhẹ giữa trưa hè.", [28, 7112, 320, 100], 21, { align: "left" });
paper("paper-note", [178, 7256, 330, 300, 8], 0.1);
item("paperclip", [196, 7232, 30, 104, -12], "Kẹp giấy");
say("Anh chỉ muốn ở bên em,\ndù thu hay đông,\ndù gió lạnh hay nắng ấm.\nChỉ cần có em,\nmùa nào cũng hóa mùa xuân.", [250, 7306, 226, 190, 8], 20, { align: "right", lineHeight: 1.75 });
text("", [12, 7380, 236, 236], { font: SANS, size: 10, color: DARK, bg: KRAFT }, "fadeIn", 0);
photo(asset("photo-lean"), [26, 7394, 208, 184], "slideRight", 0.1);
item("tulip", [416, 7520, 72, 113, 18], "Bông tulip cam");
item("tape-red", [120, 7590, 230, 48, 2], "Băng dính đỏ");
say("Phố lên đèn,\nhoàng hôn dịu lại.\nGiữa bao nhiêu điều đẹp đẽ,\ntên em\nlà bài thơ ngắn nhất anh từng đọc.", [28, 7672, 444, 190], 24);

// ===========================================================================
// 7. Xác nhận tham dự, mừng cưới, lời cảm ơn
// ===========================================================================
print("photo-hands", [66, 7900, 390, 259, -7], KRAFT, 10);
item("pin", [44, 7884, 44, 97, -14], "Đinh ghim đỏ");
print("photo-plane", [44, 8130, 396, 264, 2], KRAFT, 10, 0.1);
item("tape-rose", [340, 8112, 126, 48, 12], "Băng dính hồng");
const formHeight = createWidgetElement("rsvp").size.height;
paper("paper-note", [4, 8420, 492, formHeight + 130, -2]);
widget("rsvp", [56, 8480, 388, 0], {
  ...WIDGET_STYLE,
  backgroundColor: WHITE,
  borderRadius: 6,
  shadow: true,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: DARK, buttonTextColor: WHITE },
});
let y = 8480 + formHeight + 120;
widget("giftQr", [115, y, 270, 340, 2], {
  ...WIDGET_STYLE,
  backgroundColor: CREAM,
  borderWidth: 8,
  borderColor: RED,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Thao Chi Nhat Minh" },
});
item("tape-kraft", [190, y - 28, 130, 50, -3], "Băng dính giấy");
y += 390;
say("Rất hân hạnh được đón tiếp!", [10, y, 480, 48], 30, { color: RED });
photo(asset("photo-lean"), [140, y + 74, 220, 270], "zoom", 0.1, { borderRadius: arch(220), border: { width: 5, color: RED, style: "solid", position: "all" } });
item("tulip", [92, y + 230, 76, 119, -14], "Bông tulip cam", 0.2);
item("daisy", [326, y + 270, 78, 78, 10], "Hoa cúc trắng", 0.2);
y += 410;

export const scrapbookRedTemplate: Template = {
  id: "scrapbook-red",
  name: "Sổ dán ảnh đỏ",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: RED,
  code: "W011",
  tier: "FREE",
  description:
    "Thiệp như cuốn sổ dán ảnh: giấy đỏ và giấy nâu xé mép, ảnh cắt người viền giấy, băng dính, đinh ghim, hoa ép và tờ lịch trên giấy sổ.",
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
