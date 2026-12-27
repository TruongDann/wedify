/**
 * Mẫu "Rồng phượng" — nền đỏ sẫm, rồng và phượng vẽ nét vàng hai bên tên, ảnh trong khung vòm viền vàng,
 * cành lá chìm chạy dọc thiệp, ngày cưới trong vòng tròn. Bố cục thiệp cưới truyền thống.
 *
 * Ảnh trong public/assets/images/templates/dragon-phoenix: cặp đôi là nhân vật tạo bằng AI; tên, ngày, địa chỉ
 * là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, type TextStyle, arch, createBuilder, round } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/dragon-phoenix/${name}.webp`;

// Bảng màu chung
const RED = "#680e0e";
const GOLD = "#d9bc86";
const PALE_GOLD = "#e9ce9e";
const BROWN = "#553f18";
const IVORY = "#fbf4e4";

// Font chung
const SCRIPT = "UNI Chu truyen thong";
const SERIF = "SFU BaskervilleBook";
const PLACE = "FTV VIP Beezle";
const HAND = "FTV VIP Brotherside Signature";

const WEDDING_DATE = "2027-12-19T09:00";
const VENUE = "Số 8 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh";
const { elements, text, photo, shape, widget } = createBuilder("drp", WEDDING_DATE);

const say = (content: string, box: Box, size: number, style: Partial<TextStyle> = {}, delay = 0.1) =>
  text(content, box, { font: SERIF, size, color: GOLD, lineHeight: 1.4, ...style }, "fadeIn", delay);
const name = (content: string, y: number, bind?: string) =>
  text(content, [12, y, 476, 70], { font: SCRIPT, size: 42, color: PALE_GOLD, lineHeight: 1.66, bind }, "fadeIn", 0.2);
const branch = (box: Box) => photo(asset("branch"), box, "fadeIn", 0, { alt: "Cành lá chìm", objectFit: "fill" });
const frame = { width: 3, color: PALE_GOLD, style: "solid" as const, position: "all" as const };
const rule = (box: Box) => shape("line", box, { fill: "transparent", stroke: GOLD, strokeWidth: 1.5 }, "fadeIn");

const WIDGET_STYLE = {
  color: BROWN,
  accentColor: RED,
  backgroundColor: IVORY,
  borderRadius: 20,
  fontFamily: SERIF,
};

// ===========================================================================
// 0. Cành lá chìm, đặt trước để nằm dưới cùng
// ===========================================================================
branch([-190, 760, 560, 723]);
branch([110, 1180, 560, 723, 180]);
branch([-220, 1860, 560, 723]);
branch([120, 2560, 560, 723, 180]);
branch([-200, 3260, 560, 723]);

// ===========================================================================
// 1. Rồng phượng hai bên tên, ảnh trong khung vòm
// ===========================================================================
photo(asset("dragon"), [6, 40, 124, 390, -3], "slideRight", 0.1, { alt: "Rồng vẽ nét", objectFit: "contain" });
photo(asset("phoenix"), [369, 40, 126, 390, 3], "slideLeft", 0.1, { alt: "Phượng vẽ nét", objectFit: "contain" });
name("Quốc Việt", 92, "{tên gọi chú rể}");
name("&", 188);
name("Thanh Trúc", 288, "{tên gọi cô dâu}");
photo(asset("photo-arch"), [56, 409, 388, 541], "zoom", 0, { borderRadius: arch(388), border: frame });
text("Save the date", [50, 900, 420, 110], { font: HAND, size: 66, color: PALE_GOLD, lineHeight: 1.6 }, "slideUp", 0.4);

// ===========================================================================
// 2. Hai bên gia đình và lời báo tin
// ===========================================================================
const family = (left: number, side: string, parents: string, bind: string, place: string) => {
  say(side, [left, 1062, 234, 26], 18, { bold: true });
  say("(Ông Bà)", [left, 1096, 234, 28], 19);
  say(parents, [left, 1136, 234, 58], 20, { bind });
  say(place, [left, 1212, 234, 24], 16);
};
family(10, "NHÀ TRAI", "Trần Văn Phúc\nLê Thị Hồng Nhung", "{bố chú rể}\n{mẹ chú rể}", "Thủ Đức, TP. Hồ Chí Minh");
family(256, "NHÀ GÁI", "Phạm Minh Đạt\nNgô Thị Bích Ngọc", "{bố cô dâu}\n{mẹ cô dâu}", "Mỹ Tho, Tiền Giang");
say("TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN\nCỦA CON CHÚNG TÔI", [20, 1310, 460, 54], 18, { bold: true });
name("Trần Quốc Việt", 1424, "{chú rể}");
say("Trưởng nam", [40, 1530, 180, 34], 22);
name("&", 1514);
say("Út nữ", [280, 1530, 180, 34], 22);
name("Phạm Thanh Trúc", 1616, "{cô dâu}");
photo(asset("photo-groom"), [36, 1728, 204, 262], "slideRight", 0.1, { borderRadius: arch(204), border: frame });
photo(asset("photo-bride"), [260, 1728, 204, 262], "slideLeft", 0.1, { borderRadius: arch(204), border: frame });

// ===========================================================================
// 3. Hôn lễ: giờ và ngày trong vòng tròn
// ===========================================================================
let y = 2060;
say("HÔN LỄ ĐƯỢC CỬ HÀNH TẠI", [42, y, 416, 26], 18);
say("TƯ GIA NHÀ TRAI", [42, y + 38, 416, 32], 22, { bold: true, bind: "{ĐỊA ĐIỂM LỄ 1}" });
say("VÀO LÚC", [42, y + 88, 416, 26], 18);
say("09:00", [42, y + 118, 416, 34], 24, { bold: true, bind: "{giờ lễ 1}" });
[42, 316].forEach((left) => {
  rule([left, y + 184, 142, 2]);
  rule([left, y + 248, 142, 2]);
});
say("CHỦ NHẬT", [42, y + 200, 142, 32], 21, { bold: true, bind: "{THỨ}" });
say("THÁNG 12", [316, y + 200, 142, 32], 21, { bold: true, bind: "THÁNG {THÁNG}" });
text("", [202, y + 168, 96, 96], { font: SERIF, size: 10, color: GOLD, radius: 48, outline: { width: 2, color: GOLD } }, "zoom", 0.1);
say("19", [202, y + 176, 96, 80], 54, { bold: true, bind: "{ngày}" });
say("2027", [42, y + 272, 416, 34], 24, { bold: true, bind: "{năm}" });
say("(Tức ngày 22 tháng 11 năm Đinh Mùi)", [30, y + 312, 440, 26], 17, { italic: true, bind: "({âm lịch})" });
widget("countdown", [70, y + 366, 360, 86], { ...WIDGET_STYLE, accentColor: PALE_GOLD, backgroundColor: "transparent", borderRadius: 8 });

// ===========================================================================
// 4. Tiệc cưới: tên nơi tổ chức trên dải vàng, bản đồ, lời mời theo tên khách
// ===========================================================================
y = 2590;
say("TIỆC CƯỚI SẼ TỔ CHỨC TẠI", [42, y, 416, 26], 18);
text("", [42, y + 46, 416, 64], { font: SERIF, size: 10, color: BROWN, bg: PALE_GOLD, radius: 32 }, "slideUp", 0);
text("Nhà hàng Sen Vàng", [52, y + 52, 396, 52], { font: PLACE, size: 32, color: BROWN, lineHeight: 1.6, bind: "{địa điểm lễ 2}" }, "fadeIn", 0.2);
say("17:30, Chủ Nhật, 19.12.2027", [30, y + 126, 440, 28], 19, { bind: "{giờ lễ 2}, {thứ lễ 2}, {ngày lễ 2}" });
widget("map", [68, y + 172, 364, 330], {
  ...WIDGET_STYLE,
  bindProfile: "ceremony:2",
  map: { address: VENUE, placeName: "Nhà hàng Sen Vàng", buttonText: "Chỉ đường" },
});
say("Trân trọng kính mời", [40, y + 546, 420, 28], 19);
text(GUEST_NAME_TOKEN, [40, y + 582, 420, 54], { font: SCRIPT, size: 32, color: PALE_GOLD, lineHeight: 1.6 }, "fadeIn", 0.2);
say("Sự hiện diện của quý khách\nlà niềm vinh hạnh của gia đình chúng tôi!", [40, y + 646, 420, 54], 18);

// ===========================================================================
// 5. Ảnh áo dài, xác nhận tham dự
// ===========================================================================
y = 3340;
photo(asset("photo-bench"), [30, y, 440, 292], "slideUp", 0, { border: frame, borderRadius: round(14) });
photo(asset("photo-tea"), [30, y + 308, 440, 292], "slideUp", 0.1, { border: frame, borderRadius: round(14) });
y += 660;
widget("rsvp", [40, y, 420, 0], {
  ...WIDGET_STYLE,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: RED, buttonTextColor: PALE_GOLD },
});
y += createWidgetElement("rsvp").size.height + 60;

// ===========================================================================
// 6. Hộp mừng cưới hai bên, lời cảm ơn
// ===========================================================================
say("HỘP MỪNG CƯỚI", [12, y, 476, 34], 24, { bold: true });
y += 60;
const gift = (left: number, side: "groom" | "bride", title: string, accountName: string, accountNumber: string) =>
  widget("giftQr", [left, y, 222, 304], {
    ...WIDGET_STYLE,
    bindProfile: `gift:${side}`,
    gift: { title, bankCode: "VCB", accountNumber, accountName, note: "Mung cuoi Thanh Truc Quoc Viet" },
  });
gift(20, "groom", "Chú rể", "NGUYEN VAN A", "0123456789");
gift(258, "bride", "Cô dâu", "NGUYEN THI B", "9876543210");
y += 354;
photo(asset("emblem"), [210, y, 80, 80], "zoom", 0.1, { alt: "Chữ song hỷ", objectFit: "contain" });
say("Cảm ơn cô bác, anh chị và bạn bè\nđã dành tình cảm cho hai con của chúng tôi!", [12, y + 96, 476, 54], 18, { italic: true });
y += 200;

export const dragonPhoenixTemplate: Template = {
  id: "dragon-phoenix",
  name: "Rồng phượng",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: RED,
  code: "W006",
  tier: "FREE",
  description:
    "Thiệp đỏ vàng truyền thống: rồng phượng vẽ nét hai bên tên, ảnh trong khung vòm viền vàng, ngày cưới trong vòng tròn và ảnh áo dài.",
  publishedAt: "2026-12-27",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: RED,
    backgroundImage: null,
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
  },
  elements,
};
