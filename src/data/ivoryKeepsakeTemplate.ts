/**
 * Mẫu "Kỷ vật ngà" — thiệp cưới cuộn dài phong cách bàn kỷ vật vintage:
 * nền vải lanh ngà, hoa dập nổi trắng, giấy dập nổi, khung baroque trắng / bạc, ảnh đen trắng,
 * điểm nhấn nâu socola (trái tim, nút, ô đếm ngược). Mọi phần dùng chung bảng màu, font
 * (Cinzel cho chữ Latin in hoa, Pinyon Script cho tiêu đề viết tay, Cormorant Garamond cho nội dung)
 * và cùng một kiểu tiêu đề phần.
 *
 * Họa tiết trong public/assets/images/templates/villa-balbiano (đã tách nền), ảnh cưới từ Unsplash
 * (giấy phép Unsplash); tên, ngày, địa chỉ là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, createBuilder, unsplash } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/villa-balbiano/${name}.webp`;

// Bảng màu chung
const INK = "#4a4036";
const MUTED = "#6f6253";
const ACCENT = "#7a5a48";
const PAPER = "#fbf8f2";
const RULE = "#b8aa96";
const CREAM_TEXT = "#f4ece0";

const SHADOW = { enabled: true, x: 0, y: 4, blur: 10, color: "rgba(60,45,30,0.28)" };
const SOFT_SHADOW = { enabled: true, x: 0, y: 2, blur: 6, color: "rgba(60,45,30,0.18)" };
const GRAYSCALE = { brightness: 100, contrast: 105, saturation: 100, blur: 0, grayscale: 100 };
const SOFT_COLOR = { brightness: 102, contrast: 96, saturation: 80, blur: 0, grayscale: 0 };
const round = (r: number) => ({ topLeft: r, topRight: r, bottomLeft: r, bottomRight: r });

// Font chung
const LATIN_CAPS = "Cinzel"; // chỉ dùng cho chữ không dấu
const SCRIPT = "Pinyon Script";
const SERIF = "Cormorant Garamond";

const PHOTO = {
  strip1: unsplash("1550005809-91ad75fb315f", 400),
  strip2: unsplash("1511285560929-80b456fea0bc", 400),
  strip3: unsplash("1520854221256-17451cc331bf", 400),
  walk: unsplash("1532712938310-34cb3982ef74", 600),
  record: unsplash("1606800052052-a08af7148866", 300),
  firstMeet: unsplash("1460978812857-470ed1c77af0", 500),
  proposal: unsplash("1516589178581-6cd7833ae3b2", 500),
  bride: unsplash("1583939003579-730e3918a45a", 500),
  groom: unsplash("1519741497674-611481863552", 500),
};

const WEDDING_DATE = "2027-10-20T11:00";
const { elements, text, photo, shape, widget } = createBuilder("ivk", WEDDING_DATE);

/** Ảnh họa tiết (WebP nền trong suốt) — giữ nguyên tỉ lệ. */
const ornament = (name: string, box: Box, extra: Parameters<typeof photo>[4] = {}, delay = 0.2) =>
  photo(asset(name), box, "fadeIn", delay, { alt: "Họa tiết", objectFit: "contain", ...extra });

/** Đặt phần tử con trong một nhóm bị xoay: `rel` tính theo góc trên-trái của nhóm khi chưa xoay. */
const tilt = (group: Box, angle: number, rel: Box): Box => {
  const [gx, gy, gw, gh] = group;
  const [rx, ry, rw, rh] = rel;
  const cx = gx + gw / 2;
  const cy = gy + gh / 2;
  const dx = gx + rx + rw / 2 - cx;
  const dy = gy + ry + rh / 2 - cy;
  const r = (angle * Math.PI) / 180;
  const nx = cx + dx * Math.cos(r) - dy * Math.sin(r);
  const ny = cy + dx * Math.sin(r) + dy * Math.cos(r);
  return [nx - rw / 2, ny - rh / 2, rw, rh, angle];
};

/** Gom các phần tử vừa thêm (từ vị trí `from`) thành một nhóm để kéo cùng nhau trong editor. */
const groupFrom = (from: number, groupId: string) => {
  elements.slice(from).forEach((el) => {
    el.groupId = groupId;
  });
};

/** Đường kẻ mảnh màu be — dùng chung cho mọi tiêu đề phần. */
const rule = (box: Box) => shape("line", box, { fill: "transparent", stroke: RULE, strokeWidth: 1 }, "fadeIn");

/** Tiêu đề phần: dòng Latin in hoa + dòng viết tay tiếng Việt + đường kẻ. Trả về toạ độ y nội dung tiếp theo. */
const heading = (y: number, latin: string, title: string) => {
  text(latin, [0, y, 500, 22], { font: LATIN_CAPS, size: 14, color: MUTED, spacing: 3 }, "fadeIn");
  text(title, [0, y + 22, 500, 56], { font: SCRIPT, size: 38, color: INK });
  rule([215, y + 86, 70, 2]);
  return y + 104;
};

/** Ảnh in kiểu polaroid: khung giấy trắng, ảnh đen trắng, chú thích viết tay. */
const polaroid = (group: Box, angle: number, src: string, caption: string, id: string) => {
  const from = elements.length;
  const [, , w, h] = group;
  shape("rectangle", tilt(group, angle, [0, 0, w, h]), { fill: PAPER, stroke: "#e7e1d6", strokeWidth: 1, shadow: SHADOW });
  photo(src, tilt(group, angle, [10, 10, w - 20, h - 56]), "fadeIn", 0.3, { filters: GRAYSCALE });
  text(caption, tilt(group, angle, [0, h - 42, w, 32]), { font: SCRIPT, size: 22, color: INK }, "fadeIn", 0.4);
  groupFrom(from, id);
};

/** Khung oval trắng ôm ảnh — ảnh nằm dưới, bo tròn để thay ảnh vẫn giữ dáng oval. */
const ovalPortrait = (frame: Box, src: string, id: string) => {
  const from = elements.length;
  const [x, y, w, h] = frame;
  // Lòng khung oval-frame-b: x 22,4%–76,8%, y 24,4%–79,9%
  const px = x + w * 0.224 - 2;
  const py = y + h * 0.244 - 2;
  const pw = w * 0.544 + 4;
  const ph = h * 0.555 + 4;
  photo(src, [px, py, pw, ph], "fadeIn", 0.3, { filters: SOFT_COLOR, borderRadius: round(pw / 2) });
  ornament("oval-frame-b", frame, { shadow: SHADOW }, 0.3);
  groupFrom(from, id);
};

/** Thẻ sự kiện trên giấy dập nổi. */
const eventCard = (group: Box, angle: number, title: string, time: string, place: string, id: string, n: number) => {
  const from = elements.length;
  const [, , w, h] = group;
  photo(asset("card-paper-tulip"), tilt(group, angle, [0, 0, w, h]), "slideUp", 0.2, { alt: "Giấy dập nổi", shadow: SHADOW });
  text(title, tilt(group, angle, [0, 40, w, 24]), { font: SERIF, size: 17, color: INK, bold: true, spacing: 2, bind: `{TÊN LỄ ${n}}` }, "fadeIn", 0.3);
  shape("line", tilt(group, angle, [w / 2 - 30, 72, 60, 2]), { fill: "transparent", stroke: RULE, strokeWidth: 1 }, "fadeIn", 0.3);
  text(time, tilt(group, angle, [0, 84, w, 22]), { font: SERIF, size: 15, color: MUTED, spacing: 1, bind: `{giờ lễ ${n}} · {THỨ LỄ ${n}}` }, "fadeIn", 0.4);
  text("20.10.2027", tilt(group, angle, [0, 108, w, 40]), { font: SERIF, size: 28, color: INK, bind: `{ngày lễ ${n}}` }, "fadeIn", 0.4);
  text(place, tilt(group, angle, [12, 160, w - 24, 64]), { font: SERIF, size: 15, color: MUTED, italic: true, lineHeight: 1.4, bind: `{địa điểm lễ ${n}}\n{địa chỉ lễ ${n}}` }, "fadeIn", 0.5);
  groupFrom(from, id);
};

const WIDGET_STYLE = {
  color: INK,
  accentColor: ACCENT,
  backgroundColor: PAPER,
  borderRadius: 10,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: bàn kỷ vật
// ===========================================================================
ornament("emboss-lace", [-70, -6, 180, 141, -24], { opacity: 0.95 });
ornament("emboss-peony", [404, -24, 140, 148], { opacity: 0.75 });
ornament("emboss-peony", [-62, 286, 120, 127, 160], { opacity: 0.7 });
ornament("emboss-lace", [428, 318, 150, 117, 96], { opacity: 0.9 });
ornament("emboss-lace", [-58, 654, 170, 133, 200], { opacity: 0.95 });
ornament("emboss-peony", [408, 700, 150, 159, -150], { opacity: 0.75 });

text("PLEASE JOIN US", [0, 62, 500, 24], { font: LATIN_CAPS, size: 16, color: MUTED, spacing: 3 }, "fadeIn");

ornament("silver-frame", [170, 138, 190, 242], { shadow: SOFT_SHADOW });

const STRIP: Box = [88, 158, 108, 262];
const STRIP_ANGLE = -4;
let from = elements.length;
shape("rectangle", tilt(STRIP, STRIP_ANGLE, [0, 0, 108, 262]), { fill: PAPER, stroke: "#e7e1d6", strokeWidth: 1, shadow: SHADOW });
[PHOTO.strip1, PHOTO.strip2, PHOTO.strip3].forEach((src, i) =>
  photo(src, tilt(STRIP, STRIP_ANGLE, [8, 8 + i * 84, 92, 76]), "fadeIn", 0.3 + i * 0.1, { filters: GRAYSCALE }),
);
groupFrom(from, "ivk-strip");

const CARD: Box = [214, 170, 205, 262];
const CARD_ANGLE = 3;
from = elements.length;
photo(asset("card-paper"), tilt(CARD, CARD_ANGLE, [0, 0, 205, 262]), "slideUp", 0.2, { alt: "Thiệp save the date", shadow: SHADOW });
shape("circle", tilt(CARD, CARD_ANGLE, [87, 34, 32, 32]), { fill: "transparent", stroke: "#8a7a66", strokeWidth: 1 });
text("M&N", tilt(CARD, CARD_ANGLE, [87, 41, 32, 18]), { font: SCRIPT, size: 13, color: INK }, "fadeIn", 0.4);
text("SAVE THE DATE", tilt(CARD, CARD_ANGLE, [0, 80, 205, 18]), { font: LATIN_CAPS, size: 11, color: INK, spacing: 1.5 }, "fadeIn", 0.4);
text("Minh Anh", tilt(CARD, CARD_ANGLE, [0, 102, 205, 42]), { font: SCRIPT, size: 30, color: INK, bind: "{cô dâu}" }, "fadeIn", 0.5);
text("Hoàng Nam", tilt(CARD, CARD_ANGLE, [0, 146, 205, 42]), { font: SCRIPT, size: 30, color: INK, bind: "{chú rể}" }, "fadeIn", 0.6);
groupFrom(from, "ivk-card");

from = elements.length;
ornament("heart-scalloped", [292, 346, 138, 128], { shadow: SHADOW }, 0.4);
text("20.10.27", [292, 392, 138, 26], { font: LATIN_CAPS, size: 18, color: CREAM_TEXT, spacing: 2, shadow: false }, "fadeIn", 0.5);
groupFrom(from, "ivk-heart");

from = elements.length;
ornament("vinyl", [236, 420, 160, 160], { shadow: SHADOW }, 0.4);
photo(PHOTO.record, [289.5, 473.5, 53, 53], "fadeIn", 0.5, { filters: GRAYSCALE, borderRadius: round(26.5) });
groupFrom(from, "ivk-vinyl");

from = elements.length;
photo(PHOTO.walk, [94, 435, 110, 143], "fadeIn", 0.3, { borderRadius: round(55) });
ornament("oval-frame", [52, 372, 196, 271], { shadow: SHADOW }, 0.3);
ornament("emboss-peony", [28, 508, 82, 87], { shadow: SOFT_SHADOW }, 0.4);
groupFrom(from, "ivk-oval");

ornament("calla-bouquet", [318, 440, 100, 235], { shadow: SHADOW }, 0.5);

text("THỨ TƯ · 20 THÁNG 10 · 2027", [0, 690, 500, 24], { font: SERIF, size: 17, color: MUTED, spacing: 2, bind: "{THỨ} · {ngày} THÁNG {tháng} · {năm}" });
text("Vườn Hoa Sen", [0, 716, 500, 62], { font: SCRIPT, size: 46, color: INK, bind: "{địa điểm lễ 2}" });
text("SỐ 5 ĐƯỜNG HỒ GƯƠM, HOÀN KIẾM\nHÀ NỘI, VIỆT NAM", [40, 782, 420, 40], { font: SERIF, size: 14, color: MUTED, spacing: 1, lineHeight: 1.35, bind: "{ĐỊA CHỈ LỄ 2}" });
text("11 GIỜ TRƯA", [0, 830, 500, 20], { font: SERIF, size: 14, color: MUTED, spacing: 1.5 });

// ===========================================================================
// 2. Lời mời theo tên khách + đếm ngược
// ===========================================================================
ornament("emboss-lace", [404, 968, 160, 125, -30], { opacity: 0.9 });
ornament("emboss-peony", [-56, 960, 120, 127, 30], { opacity: 0.7 });
rule([190, 878, 120, 2]);
text(`Trân trọng kính mời\n${GUEST_NAME_TOKEN}`, [40, 896, 420, 64], { font: SERIF, size: 19, color: INK, italic: true, lineHeight: 1.45 });
widget("countdown", [90, 972, 320, 76], { ...WIDGET_STYLE, color: CREAM_TEXT, backgroundColor: "transparent", borderRadius: 8 });

// ===========================================================================
// 3. Chuyện của chúng mình
// ===========================================================================
let y = 1100;
ornament("lace-corner", [-24, y - 20, 130, 161], { opacity: 0.85 });
y = heading(y, "OUR LOVE STORY", "Chuyện của chúng mình");
text(
  "Chúng mình gặp nhau vào một chiều thu Hà Nội,\nkhi lá vàng còn vương trên phố cũ.\nTừ những lá thư tay đến những chuyến đi xa,\nmỗi kỷ niệm đều được cất giữ cẩn thận —\nvà hôm nay, chúng mình muốn viết tiếp\ntrang đẹp nhất cùng bạn.",
  [40, y, 420, 160],
  { font: SERIF, size: 17, color: INK, italic: true, lineHeight: 1.55 },
);
y += 180;
polaroid([62, y + 6, 172, 214], -5, PHOTO.firstMeet, "Lần đầu gặp", "ivk-polaroid-1");
polaroid([266, y, 172, 214], 4, PHOTO.proposal, "Ngày cầu hôn", "ivk-polaroid-2");
ornament("butterfly", [218, y - 22, 54, 69, -14], { shadow: SOFT_SHADOW }, 0.5);
y += 250;

// ===========================================================================
// 4. Cô dâu & chú rể
// ===========================================================================
ornament("emboss-peony", [410, y - 10, 120, 127], { opacity: 0.7 });
y = heading(y, "THE BRIDE & GROOM", "Cô dâu & Chú rể");
ovalPortrait([40, y, 190, 262], PHOTO.bride, "ivk-bride");
ovalPortrait([270, y, 190, 262], PHOTO.groom, "ivk-groom");
ornament("white-dove", [206, y - 6, 88, 87], { shadow: SOFT_SHADOW }, 0.5);
y += 270;
text("THE BRIDE", [40, y, 190, 18], { font: LATIN_CAPS, size: 11, color: MUTED, spacing: 2 }, "fadeIn");
text("THE GROOM", [270, y, 190, 18], { font: LATIN_CAPS, size: 11, color: MUTED, spacing: 2 }, "fadeIn");
text("Minh Anh", [40, y + 18, 190, 46], { font: SCRIPT, size: 34, color: INK, bind: "{cô dâu}" });
text("Hoàng Nam", [270, y + 18, 190, 46], { font: SCRIPT, size: 34, color: INK, bind: "{chú rể}" });
text("Con gái ông Nguyễn Văn An\nvà bà Trần Thị Bình", [30, y + 68, 210, 42], { font: SERIF, size: 15, color: MUTED, lineHeight: 1.4, bind: "Con gái ông {bố cô dâu}\nvà bà {mẹ cô dâu}" });
text("Con trai ông Lê Văn Cường\nvà bà Phạm Thị Dung", [260, y + 68, 210, 42], { font: SERIF, size: 15, color: MUTED, lineHeight: 1.4, bind: "Con trai ông {bố chú rể}\nvà bà {mẹ chú rể}" });
y += 140;

// ===========================================================================
// 5. Lịch trình ngày vui
// ===========================================================================
ornament("emboss-lace", [-64, y - 6, 150, 117, -24], { opacity: 0.9 });
y = heading(y, "SAVE THE DATE", "Lịch trình ngày vui");
eventCard([40, y, 200, 268], -2, "LỄ VU QUY", "08:00 · THỨ TƯ", "Tư gia nhà gái\nSố 12 Lý Thái Tổ, Hà Nội", "ivk-event-1", 1);
eventCard([260, y, 200, 268], 2, "TIỆC CƯỚI", "11:00 · THỨ TƯ", "Vườn Hoa Sen\nSố 5 Hồ Gươm, Hà Nội", "ivk-event-2", 2);
from = elements.length;
ornament("heart-scalloped", [206, y + 228, 88, 82], { shadow: SHADOW }, 0.5);
text("20.10", [206, y + 256, 88, 22], { font: LATIN_CAPS, size: 14, color: CREAM_TEXT, spacing: 1, shadow: false, bind: "{ngày}.{tháng}" }, "fadeIn", 0.6);
groupFrom(from, "ivk-event-heart");
y += 330;
widget("calendar", [82, y, 336, 314], { ...WIDGET_STYLE, backgroundColor: "#fbf8f2dd", borderRadius: 12 });
ornament("lily-branch", [404, y + 150, 112, 156, 12], { shadow: SOFT_SHADOW }, 0.5);
y += 344;

// ===========================================================================
// 6. Album ảnh
// ===========================================================================
ornament("lace-corner", [394, y - 20, 130, 161], { opacity: 0.85, flipX: true });
y = heading(y, "OUR MOMENTS", "Album ảnh cưới");
widget("album", [20, y, 460, 306], { animation: { enabled: true, continuous: false, type: "fadeIn", duration: 1.3, delay: 0.2 } });
y += 340;

// ===========================================================================
// 7. Địa điểm
// ===========================================================================
ornament("emboss-peony", [-50, y + 180, 120, 127, 20], { opacity: 0.7 });
y = heading(y, "THE VENUE", "Đường đến tiệc cưới");
// Bản đồ nằm trong lòng khung bạc (x 22,5%–77,2%, y 19,2%–81,1%)
from = elements.length;
widget("map", [147, y + 84, 205, 292], {
  ...WIDGET_STYLE,
  bindProfile: "ceremony:2",
  map: { address: "Hồ Gươm, Hoàn Kiếm, Hà Nội", placeName: "Vườn Hoa Sen", buttonText: "Chỉ đường" },
});
ornament("silver-frame", [70, y, 360, 459], { shadow: SHADOW }, 0.3);
groupFrom(from, "ivk-map");
y += 474;
text("Vườn Hoa Sen · Sảnh Ngà\nSố 5 đường Hồ Gươm, Hoàn Kiếm, Hà Nội", [30, y, 440, 52], { font: SERIF, size: 16, color: INK, lineHeight: 1.45, bind: "{địa điểm lễ 2}\n{địa chỉ lễ 2}" });
y += 90;

// ===========================================================================
// 8. Xác nhận tham dự + mừng cưới
// ===========================================================================
ornament("emboss-lace", [414, y - 6, 150, 117, 30], { opacity: 0.9 });
y = heading(y, "R.S.V.P", "Xác nhận tham dự");
widget("rsvp", [70, y, 360, 0], {
  ...WIDGET_STYLE,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: ACCENT, buttonTextColor: CREAM_TEXT },
});
y += createWidgetElement("rsvp").size.height + 50;

ornament("emboss-peony", [-56, y - 10, 120, 127, -20], { opacity: 0.7 });
y = heading(y, "WEDDING GIFT", "Hộp mừng cưới");
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  gift: { title: "Hộp mừng cưới", bankCode: "VCB", accountNumber: "0123456789", accountName: "NGUYEN VAN A", note: "Mung cuoi Minh Anh Hoang Nam" },
});
y += 380;

// ===========================================================================
// 9. Lời cảm ơn
// ===========================================================================
ornament("calla-bouquet", [200, y, 100, 235], { shadow: SHADOW }, 0.3);
ornament("lace-corner", [-24, y + 150, 130, 161], { opacity: 0.85, flipY: true });
ornament("emboss-peony", [408, y + 180, 120, 127, -150], { opacity: 0.75 });
y += 245;
text("Thank you", [0, y, 500, 72], { font: SCRIPT, size: 58, color: INK });
text("Cảm ơn bạn đã dành thời gian\nđến chung vui cùng gia đình chúng mình.", [40, y + 78, 420, 52], {
  font: SERIF,
  size: 17,
  color: MUTED,
  italic: true,
  lineHeight: 1.45,
});
widget("reminder", [130, y + 148, 240, 46], {
  ...WIDGET_STYLE,
  color: CREAM_TEXT,
  borderRadius: 23,
  button: { label: "Thêm vào lịch", phone: "", eventTitle: "Đám cưới Minh Anh & Hoàng Nam" },
  map: { address: "Hồ Gươm, Hoàn Kiếm, Hà Nội", placeName: "Vườn Hoa Sen", buttonText: "Chỉ đường" },
});
rule([215, y + 218, 70, 2]);
text("MINH ANH & HOÀNG NAM", [0, y + 232, 500, 22], { font: SERIF, size: 15, color: MUTED, spacing: 3, bind: "{CÔ DÂU} & {CHÚ RỂ}" });
y += 290;

export const ivoryKeepsakeTemplate: Template = {
  id: "ivory-keepsake",
  name: "Kỷ vật ngà",
  thumbnail: asset("thumbnail"),
  category: "wedding",
  code: "W001",
  tier: "FREE",
  description:
    "Bàn kỷ vật vintage trên nền vải lanh ngà: hoa dập nổi, khung baroque, ảnh đen trắng và điểm nhấn nâu socola.",
  publishedAt: "2026-12-01",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: "#efe9de",
    backgroundImage: asset("bg-linen"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
    intro: {
      style: "envelope",
      title: "Minh Anh & Hoàng Nam",
      subtitle: "Trân trọng kính mời",
      buttonText: "Mở thiệp",
      color: "#efe9de",
      textColor: INK,
    },
  },
  elements,
};
