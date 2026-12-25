/**
 * Mẫu "Vườn ô liu" — thiệp cưới cuộn dài tối giản trên giấy cotton kem: nhành ô liu thật, vòng nguyệt quế
 * ôm ảnh cưới, thẻ nỉ xanh ô liu chữ kem và con dấu sáp ngà (cùng tông với màn mở thiệp "Cổng ô liu").
 * Mọi phần dùng chung bảng màu, font (Great Vibes cho chữ viết tay, Playfair Display cho nội dung,
 * Montserrat giãn chữ cho nhãn) và cùng một kiểu tiêu đề phần.
 *
 * Họa tiết trong public/assets/images/templates/olive-grove (nhành, vòng lá, con dấu tạo bằng ảnh AI rồi tách nền;
 * giấy kem và nỉ ô liu sinh bằng script), ảnh cưới mẫu là nhân vật tạo bằng AI (templates/couple);
 * tên, ngày, địa chỉ là nội dung mẫu để người dùng thay.
 */

import type { Template } from "@/types/editor";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestNameToken";
import { DEFAULT_MEDIA } from "@/features/card/utils/widgetModel";
import { DEFAULT_RSVP_SETTINGS, createWidgetElement } from "@/features/editor/store/helpers/elementHelpers";
import { type Box, COUPLE_ALBUM, couplePhoto, createBuilder } from "./templateBuilder";

const asset = (name: string) => `/assets/images/templates/olive-grove/${name}.webp`;

// Bảng màu chung
const INK = "#3b3a2e";
const MUTED = "#6e6b57";
const OLIVE = "#56613a";
const SAGE = "#a3ad85";
const CREAM = "#f5efe2";
const PAPER = "#f4efe4";

const SHADOW = { enabled: true, x: 0, y: 6, blur: 14, color: "rgba(52,58,30,0.28)" };
const SOFT_SHADOW = { enabled: true, x: 0, y: 2, blur: 6, color: "rgba(52,58,30,0.2)" };
const WARM = { brightness: 102, contrast: 98, saturation: 100, blur: 0, grayscale: 0 };
const round = (r: number) => ({ topLeft: r, topRight: r, bottomLeft: r, bottomRight: r });
/** Vòm: bo tròn hai góc trên. */
const arch = (w: number) => ({ topLeft: w / 2, topRight: w / 2, bottomLeft: 6, bottomRight: 6 });

// Font chung
const SCRIPT = "Great Vibes";
const SERIF = "Playfair Display";
const LABEL = "Montserrat";

const PHOTO = {
  cover: couplePhoto("cover"),
  firstMeet: couplePhoto("walk"),
  proposal: couplePhoto("lake"),
  bride: couplePhoto("bride"),
  groom: couplePhoto("groom"),
};

const WEDDING_DATE = "2027-12-18T17:30";
const { elements, text, photo, shape, widget } = createBuilder("olv", WEDDING_DATE);

/** Họa tiết (WebP nền trong suốt) — giữ nguyên tỉ lệ. */
const ornament = (name: string, box: Box, extra: Parameters<typeof photo>[4] = {}, delay = 0.2) =>
  photo(asset(name), box, "fadeIn", delay, { alt: "Họa tiết", objectFit: "contain", ...extra });

// Tỉ lệ cao / rộng của các họa tiết
const BRANCH = 0.336;
const WREATH = 0.886;

/** Nhành ô liu rộng `w`, đặt theo góc trên-trái. */
const branch = (x: number, y: number, w: number, angle = 0, extra: Parameters<typeof photo>[4] = {}, delay = 0.2) =>
  ornament("olive-branch", [x, y, w, Math.round(w * BRANCH), angle], { shadow: SOFT_SHADOW, ...extra }, delay);

/** Gom các phần tử vừa thêm (từ vị trí `from`) thành một nhóm để kéo cùng nhau trong editor. */
const groupFrom = (from: number, groupId: string) => {
  elements.slice(from).forEach((el) => {
    el.groupId = groupId;
  });
};

/** Đường kẻ mảnh màu xô thơm. */
const rule = (box: Box, color = SAGE) => shape("line", box, { fill: "transparent", stroke: color, strokeWidth: 1 }, "fadeIn");

/** Tiêu đề phần: nhãn in hoa giãn chữ + dòng viết tay + nhành ô liu nhỏ. Trả về toạ độ y nội dung tiếp theo. */
const heading = (y: number, label: string, title: string) => {
  text(label, [0, y, 500, 20], { font: LABEL, size: 11, color: OLIVE, spacing: 4 }, "fadeIn");
  text(title, [0, y + 22, 500, 60], { font: SCRIPT, size: 44, color: INK });
  branch(205, y + 86, 90, 0, { shadow: { ...SOFT_SHADOW, enabled: false } }, 0.3);
  return y + 128;
};

/** Ảnh vòm có viền kem và chú thích bên dưới. */
const archPhoto = (box: Box, src: string, caption: string, id: string) => {
  const from = elements.length;
  const [x, y, w, h] = box;
  photo(asset("bg-paper"), [x - 8, y - 8, w + 16, h + 16], "fadeIn", 0.2, {
    alt: "Viền giấy",
    borderRadius: arch(w + 16),
    shadow: SHADOW,
  });
  photo(src, [x, y, w, h], "fadeIn", 0.3, { filters: WARM, borderRadius: arch(w) });
  if (caption) text(caption, [x - 20, y + h + 16, w + 40, 36], { font: SCRIPT, size: 28, color: INK }, "fadeIn", 0.4);
  groupFrom(from, id);
};

/** Thẻ nỉ ô liu chữ kem cho từng lễ, con dấu sáp ở mép trên. */
const eventCard = (x: number, y: number, title: string, time: string, date: string, place: string, id: string, n: number) => {
  const from = elements.length;
  const w = 206;
  const h = 280;
  photo(asset("olive-felt"), [x, y, w, h], "slideUp", 0.2, { alt: "Giấy nỉ ô liu", borderRadius: round(14), shadow: SHADOW });
  shape("rectangle", [x + 10, y + 10, w - 20, h - 20], { fill: "transparent", stroke: "rgba(245,239,226,0.45)", strokeWidth: 1 }, "fadeIn", 0.3);
  ornament("wax-seal", [x + w / 2 - 28, y - 26, 56, 56], { shadow: SOFT_SHADOW }, 0.4);
  text(title, [x, y + 52, w, 22], { font: LABEL, size: 13, color: CREAM, spacing: 3, bold: true, shadow: false, bind: `{TÊN LỄ ${n}}` }, "fadeIn", 0.3);
  rule([x + w / 2 - 24, y + 84, 48, 2], "rgba(245,239,226,0.6)");
  text(time, [x, y + 98, w, 40], { font: SERIF, size: 30, color: CREAM, shadow: false, bind: `{giờ lễ ${n}}` }, "fadeIn", 0.4);
  text(date, [x, y + 140, w, 20], { font: LABEL, size: 11, color: CREAM, spacing: 1.5, shadow: false, bind: `{THỨ LỄ ${n}} · {ngày lễ ${n}}` }, "fadeIn", 0.4);
  text(place, [x + 14, y + 178, w - 28, 72], { font: SERIF, size: 14, color: CREAM, italic: true, lineHeight: 1.45, shadow: false, bind: `{địa điểm lễ ${n}}\n{địa chỉ lễ ${n}}` }, "fadeIn", 0.5);
  groupFrom(from, id);
};

const WIDGET_STYLE = {
  color: INK,
  accentColor: OLIVE,
  backgroundColor: "#fbf8f1",
  borderRadius: 12,
  fontFamily: SERIF,
};

// ===========================================================================
// 1. Bìa: vòng ô liu ôm ảnh cưới
// ===========================================================================
branch(-70, 18, 260, -24, { opacity: 0.95 });
branch(310, 18, 260, 24, { opacity: 0.95, flipX: true });

text("SAVE THE DATE", [0, 118, 500, 18], { font: LABEL, size: 12, color: OLIVE, spacing: 5 }, "fadeIn");

let from = elements.length;
// Lòng vòng lá: tâm ở ~50% ngang, ~44% dọc; ảnh tròn ~63% chiều rộng vòng
const WREATH_BOX: Box = [95, 150, 310, Math.round(310 * WREATH)];
photo(PHOTO.cover, [153, 178, 194, 194], "fadeIn", 0.3, { filters: WARM, borderRadius: round(97) });
ornament("olive-wreath", WREATH_BOX, { shadow: SOFT_SHADOW }, 0.3);
groupFrom(from, "olv-cover-wreath");

text("Minh Anh", [0, 438, 500, 72], { font: SCRIPT, size: 58, color: INK, bind: "{cô dâu}" });
text("&", [0, 500, 500, 40], { font: SCRIPT, size: 34, color: OLIVE }, "fadeIn", 0.2);
text("Hoàng Nam", [0, 532, 500, 72], { font: SCRIPT, size: 58, color: INK, bind: "{chú rể}" });

rule([150, 628, 200, 2]);
text("THỨ BẢY", [0, 646, 500, 18], { font: LABEL, size: 12, color: MUTED, spacing: 4, bind: "{THỨ}" }, "fadeIn");
text("18 · 12 · 2027", [0, 668, 500, 44], { font: SERIF, size: 34, color: OLIVE, bind: "{ngày} · {tháng} · {năm}" });
text("17 GIỜ 30", [0, 716, 500, 18], { font: LABEL, size: 12, color: MUTED, spacing: 4, bind: "{giờ}" }, "fadeIn");
rule([150, 746, 200, 2]);

text("Nhà hàng Vườn Ô Liu", [0, 764, 500, 30], { font: SERIF, size: 20, color: INK, italic: true, bind: "{địa điểm lễ 2}" });
text("Số 18 đường Xuân Diệu, Tây Hồ, Hà Nội", [30, 796, 440, 22], { font: SERIF, size: 14, color: MUTED, bind: "{địa chỉ lễ 2}" });
ornament("wax-seal", [222, 838, 56, 56], { shadow: SOFT_SHADOW }, 0.5);

// ===========================================================================
// 2. Lời mời theo tên khách + đếm ngược (trên nỉ ô liu)
// ===========================================================================
let y = 930;
from = elements.length;
photo(asset("olive-felt"), [24, y, 452, 330], "slideUp", 0.2, { alt: "Giấy nỉ ô liu", borderRadius: round(18), shadow: SHADOW });
shape("rectangle", [36, y + 12, 428, 306], { fill: "transparent", stroke: "rgba(245,239,226,0.45)", strokeWidth: 1 }, "fadeIn", 0.3);
text("TRÂN TRỌNG KÍNH MỜI", [0, y + 40, 500, 18], { font: LABEL, size: 12, color: CREAM, spacing: 4, shadow: false }, "fadeIn", 0.3);
text(GUEST_NAME_TOKEN, [40, y + 66, 420, 56], { font: SCRIPT, size: 42, color: CREAM, shadow: false }, "fadeIn", 0.4);
text("đến dự bữa tiệc thân mật mừng lễ thành hôn\ncủa chúng mình", [50, y + 126, 400, 48], {
  font: SERIF,
  size: 15,
  color: CREAM,
  italic: true,
  lineHeight: 1.5,
  shadow: false,
});
// Ô số lấy accentColor làm nền: kem trong mờ để chữ kem nổi trên nỉ
widget("countdown", [80, y + 196, 340, 80], {
  ...WIDGET_STYLE,
  color: CREAM,
  accentColor: "rgba(245,239,226,0.16)",
  backgroundColor: "transparent",
  borderRadius: 10,
});
groupFrom(from, "olv-invite");
branch(338, y + 280, 170, -14, {}, 0.5);
y += 390;

// ===========================================================================
// 3. Chuyện của chúng mình
// ===========================================================================
y = heading(y, "OUR STORY", "Chuyện của chúng mình");
text(
  "Chúng mình gặp nhau dưới tán ô liu một mùa hè,\nrồi cùng nhau đi qua thật nhiều mùa nữa.\nHôm nay, chúng mình muốn mời bạn đến\nchứng kiến khởi đầu của một chương mới.",
  [36, y, 428, 112],
  { font: SERIF, size: 16, color: INK, italic: true, lineHeight: 1.6 },
);
y += 140;
archPhoto([58, y, 176, 236], PHOTO.firstMeet, "Lần đầu gặp", "olv-story-1");
archPhoto([266, y + 30, 176, 236], PHOTO.proposal, "Ngày cầu hôn", "olv-story-2");
y += 330;

// ===========================================================================
// 4. Cô dâu & chú rể
// ===========================================================================
y = heading(y, "THE BRIDE & GROOM", "Cô dâu & Chú rể");
archPhoto([48, y, 184, 250], PHOTO.bride, "", "olv-bride");
archPhoto([268, y, 184, 250], PHOTO.groom, "", "olv-groom");
ornament("wax-seal", [222, y + 104, 56, 56], { shadow: SOFT_SHADOW }, 0.5);
y += 276;
text("CÔ DÂU", [40, y, 200, 18], { font: LABEL, size: 11, color: OLIVE, spacing: 3 }, "fadeIn");
text("CHÚ RỂ", [260, y, 200, 18], { font: LABEL, size: 11, color: OLIVE, spacing: 3 }, "fadeIn");
text("Minh Anh", [40, y + 18, 200, 50], { font: SCRIPT, size: 38, color: INK, bind: "{cô dâu}" });
text("Hoàng Nam", [260, y + 18, 200, 50], { font: SCRIPT, size: 38, color: INK, bind: "{chú rể}" });
text("Con gái ông Nguyễn Văn An\nvà bà Trần Thị Bình", [30, y + 72, 220, 42], { font: SERIF, size: 14, color: MUTED, lineHeight: 1.45, bind: "Con gái ông {bố cô dâu}\nvà bà {mẹ cô dâu}" });
text("Con trai ông Lê Văn Cường\nvà bà Phạm Thị Dung", [250, y + 72, 220, 42], { font: SERIF, size: 14, color: MUTED, lineHeight: 1.45, bind: "Con trai ông {bố chú rể}\nvà bà {mẹ chú rể}" });
y += 150;

// ===========================================================================
// 5. Lịch trình ngày vui
// ===========================================================================
y = heading(y, "WEDDING DAY", "Lịch trình ngày vui");
y += 26;
eventCard(36, y, "LỄ VU QUY", "09:00", "THỨ BẢY · 18.12.2027", "Tư gia nhà gái\nSố 25 Nghi Tàm, Tây Hồ", "olv-event-1", 1);
eventCard(258, y, "TIỆC CƯỚI", "17:30", "THỨ BẢY · 18.12.2027", "Nhà hàng Vườn Ô Liu\nSố 18 Xuân Diệu, Tây Hồ", "olv-event-2", 2);
y += 320;
widget("calendar", [82, y, 336, 314], { ...WIDGET_STYLE, backgroundColor: "#fbf8f1ee" });
branch(-60, y + 230, 170, 18, {}, 0.5);
y += 350;

// ===========================================================================
// 6. Album ảnh
// ===========================================================================
y = heading(y, "OUR MOMENTS", "Khoảnh khắc của chúng mình");
widget("album", [20, y, 460, 306], { media: { ...DEFAULT_MEDIA, images: COUPLE_ALBUM }, animation: { enabled: true, continuous: false, type: "fadeIn", duration: 1.3, delay: 0.2 } });
y += 340;

// ===========================================================================
// 7. Địa điểm
// ===========================================================================
y = heading(y, "THE VENUE", "Đường đến tiệc cưới");
from = elements.length;
shape("rectangle", [56, y, 388, 300], { fill: PAPER, stroke: SAGE, strokeWidth: 1, shadow: SOFT_SHADOW }, "fadeIn", 0.2);
widget("map", [68, y + 12, 364, 276], {
  ...WIDGET_STYLE,
  borderRadius: 4,
  bindProfile: "ceremony:2",
  map: { address: "Xuân Diệu, Tây Hồ, Hà Nội", placeName: "Nhà hàng Vườn Ô Liu", buttonText: "Chỉ đường" },
});
groupFrom(from, "olv-map");
branch(330, y + 262, 160, -10, {}, 0.5);
y += 330;
text("Nhà hàng Vườn Ô Liu · Sảnh Xanh\nSố 18 đường Xuân Diệu, Tây Hồ, Hà Nội", [30, y, 440, 50], {
  font: SERIF,
  size: 15,
  color: INK,
  lineHeight: 1.5,
  bind: "{địa điểm lễ 2}\n{địa chỉ lễ 2}",
});
y += 90;

// ===========================================================================
// 8. Xác nhận tham dự + mừng cưới
// ===========================================================================
y = heading(y, "R.S.V.P", "Xác nhận tham dự");
widget("rsvp", [70, y, 360, 0], {
  ...WIDGET_STYLE,
  rsvp: { ...DEFAULT_RSVP_SETTINGS, buttonColor: OLIVE, buttonTextColor: CREAM },
});
y += createWidgetElement("rsvp").size.height + 50;

y = heading(y, "WEDDING GIFT", "Hộp mừng cưới");
widget("giftQr", [120, y, 260, 340], {
  ...WIDGET_STYLE,
  gift: {
    title: "Hộp mừng cưới",
    bankCode: "VCB",
    accountNumber: "0123456789",
    accountName: "NGUYEN VAN A",
    note: "Mung cuoi Minh Anh Hoang Nam",
  },
});
y += 380;

// ===========================================================================
// 9. Lời cảm ơn
// ===========================================================================
from = elements.length;
ornament("olive-wreath", [130, y, 240, Math.round(240 * WREATH)], { shadow: SOFT_SHADOW }, 0.3);
text("Thank you", [130, y + 76, 240, 60], { font: SCRIPT, size: 46, color: INK }, "fadeIn", 0.4);
groupFrom(from, "olv-thanks-wreath");
y += Math.round(240 * WREATH) + 20;
text("Sự hiện diện của bạn là niềm vui\nlớn nhất của gia đình chúng mình.", [40, y, 420, 52], {
  font: SERIF,
  size: 16,
  color: MUTED,
  italic: true,
  lineHeight: 1.5,
});
widget("reminder", [130, y + 72, 240, 46], {
  ...WIDGET_STYLE,
  color: CREAM,
  backgroundColor: OLIVE,
  borderRadius: 23,
  button: { label: "Thêm vào lịch", phone: "", eventTitle: "Đám cưới Minh Anh & Hoàng Nam" },
  map: { address: "Xuân Diệu, Tây Hồ, Hà Nội", placeName: "Nhà hàng Vườn Ô Liu", buttonText: "Chỉ đường" },
});
rule([215, y + 142, 70, 2]);
text("MINH ANH & HOÀNG NAM", [0, y + 156, 500, 20], { font: LABEL, size: 12, color: OLIVE, spacing: 4, bind: "{CÔ DÂU} & {CHÚ RỂ}" });
y += 220;

export const oliveGroveTemplate: Template = {
  id: "olive-grove",
  name: "Vườn ô liu",
  thumbnail: asset("cover"),
  category: "wedding",
  accent: OLIVE,
  code: "W002",
  tier: "FREE",
  description:
    "Tối giản trên giấy cotton kem: nhành ô liu, vòng lá ôm ảnh cưới, thẻ nỉ xanh ô liu và con dấu sáp ngà.",
  publishedAt: "2026-12-14",
  canvasSettings: {
    width: 500,
    height: y,
    backgroundColor: PAPER,
    backgroundImage: asset("bg-paper"),
    backgroundSize: "cover",
    backgroundMusic: null,
    isMusicPlaying: false,
    fallingEffect: null,
    intro: {
      style: "gate-olive",
      title: "Minh Anh & Hoàng Nam",
      subtitle: "Trân trọng kính mời",
      buttonText: "Mở thiệp",
      color: OLIVE,
      textColor: CREAM,
    },
  },
  elements,
};
