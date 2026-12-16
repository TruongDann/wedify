/**
 * Khối mẫu: các phần dựng sẵn (ảnh bìa, lời mời, ngày cưới, địa điểm...) để chèn vào cuối thiệp.
 * Toạ độ tính trên thiệp rộng 500px, y bắt đầu từ 0 — lúc chèn sẽ dời xuống dưới cùng thiệp.
 */

import type { EditorElement } from "@/types/editor";
import { DEFAULT_MEDIA, mapDirectionsUrl } from "@/features/card/utils/widgetModel";
import { GUEST_NAME_TOKEN } from "@/features/card/utils/guestName";
import { DEFAULT_ENVELOPE, envelopeHeight } from "@/features/card/utils/envelope";
import { DEFAULT_PARTICLE } from "@/features/card/utils/particle";
import { INK, WHITE, createBuilder, unsplash } from "./templateBuilder";

export const BLOCK_WIDTH = 500;

export type BlockGroup = "photo" | "info" | "schedule" | "invite";

export const BLOCK_GROUPS: { key: BlockGroup; label: string }[] = [
  { key: "photo", label: "Ảnh" },
  { key: "info", label: "Thông tin" },
  { key: "schedule", label: "Lịch trình" },
  { key: "invite", label: "Lời mời" },
];

/**
 * Bảng màu và font của khối mẫu: chữ đen, vàng đồng cho nhãn và hoạ tiết nhỏ, đỏ rượu cho thẻ lễ.
 * Khi chèn vào thiệp đã có nội dung, các màu này (trừ màu trắng / đen trên ảnh) và font nội dung
 * đổi theo thiệp — xem BlocksTab.
 */
export const BLOCK_ACCENT = "#8a1c1c";
export const BLOCK_GOLD = "#b8973a";
export const BLOCK_ON_ACCENT = "#fffaf3";
export const BLOCK_PAPER = "#faf3ee";
export const BLOCK_BODY_FONT = "Playfair Display";
/** Font Google có dấu tiếng Việt, không đổi theo thiệp */
const LABEL = "Josefin Sans";
const DISPLAY = "Noto Serif Display";
const SCRIPT = "Ephesis";
const SANS = "Quicksand";
/** Font của chính các khối: thiệp chỉ gồm khối mẫu thì không coi là "font của thiệp" */
export const BLOCK_FONTS = new Set([LABEL, DISPLAY, SCRIPT, SANS, BLOCK_BODY_FONT]);
const MUTED = "#6b6b6b";
const HAIR = "#e2d9cc";
const DARK = "#000000";

export interface SectionBlock {
  id: string;
  group: BlockGroup;
  name: string;
  description: string;
  /** Ảnh biểu tượng trên thẻ chọn khối, mặc định public/assets/images/blocks/<id>.webp */
  icon: string;
  height: number;
  /** Tiện ích đặt trên ảnh (chữ trắng): giữ nguyên kiểu, không đổi theo thiệp */
  keepStyle?: boolean;
  build: () => EditorElement[];
}

type Builder = ReturnType<typeof createBuilder>;

const block = (
  id: string,
  group: BlockGroup,
  name: string,
  description: string,
  height: number,
  draw: (b: Builder) => void,
  icon = `/assets/images/blocks/${id}.webp`,
  keepStyle = false,
): SectionBlock => ({
  id,
  group,
  name,
  description,
  icon,
  height,
  keepStyle,
  build: () => {
    const b = createBuilder(id);
    draw(b);
    // Chữ trong tiện ích (lịch, đếm ngược, nút…) cùng font nội dung với khối
    return b.elements.map((el) => (el.type === "widget" && el.fontFamily === "Quicksand" ? { ...el, fontFamily: BLOCK_BODY_FONT } : el));
  },
});

const line = (b: Builder, box: [number, number, number, number], color = HAIR, opacity = 1) =>
  b.shape("rectangle", box, { fill: color, stroke: "transparent", strokeWidth: 0, opacity }, "fadeIn");

/** Hoạ tiết hoa màu nước (public/assets/images/decor/floral-*.webp, tạo bằng ChatGPT, nền trong suốt) */
const floral = (
  b: Builder,
  name: "corner" | "divider" | "bouquet",
  box: [number, number, number, number],
  flip: { flipX?: boolean; flipY?: boolean } = {},
) => b.photo(`/assets/images/decor/floral-${name}.webp`, box, "fadeIn", 0.1, { alt: "Hoạ tiết hoa", objectFit: "contain", ...flip });

/**
 * Đầu mục: (cành hoa), nhãn in hoa giãn rộng, tiêu đề viết tay.
 * Trả về y bắt đầu nội dung.
 */
const header = (b: Builder, y: number, label: string, title: string, color: string = INK, ornament: "heart" | "floral" = "heart") => {
  // Nhãn nhỏ in hoa kẹp giữa hai nét mảnh (không dùng tim rời: trông rẻ tiền)
  const tone = color === INK ? MUTED : color;
  if (ornament === "floral") floral(b, "divider", [160, y - 8, 180, 28]);
  const half = (label.length * 12.4) / 2 + 16;
  line(b, [250 - half - 44, y + 29.5, 44, 1], tone, 0.45);
  line(b, [250 + half, y + 29.5, 44, 1], tone, 0.45);
  b.text(label, [0, y + 22, 500, 16], { font: LABEL, size: 11, spacing: 5, color: tone }, "fadeIn");
  b.text(title, [0, y + 40, 500, 66], { font: SCRIPT, size: 54, color });
  return y + 116;
};

/** Ngày dạng "THỨ NĂM | 20 | THÁNG 05", năm ở dòng dưới */
const dateStrip = (b: Builder, y: number) => {
  b.text("THỨ NĂM", [60, y + 24, 128, 18], { font: LABEL, size: 13, spacing: 2, align: "right", bind: "{THỨ}" }, "slideRight");
  line(b, [199.5, y + 4, 1, 58]);
  b.text("20", [200, y, 100, 66], { font: DISPLAY, size: 54, color: BLOCK_ACCENT, bind: "{ngày}" }, "zoom");
  line(b, [300.5, y + 4, 1, 58]);
  b.text("THÁNG 05", [312, y + 24, 128, 18], { font: LABEL, size: 13, spacing: 2, align: "left", bind: "THÁNG {tháng}" }, "slideLeft");
  b.text("NĂM 2027", [0, y + 78, 500, 18], { font: LABEL, size: 12, spacing: 5, color: MUTED, bind: "NĂM {năm}" }, "fadeIn");
};

const CEREMONY_CARD_H = 370;

export const SECTION_BLOCKS: SectionBlock[] = [
  // ---- Ảnh ----
  block("cover", "photo", "Ảnh bìa", "Ảnh lớn tràn viền, tên cô dâu chú rể, ngày cưới", 720, (b) => {
    b.photo(unsplash("1537633552985-df8429e8048b", 1000), [0, 0, 500, 720], "fadeIn", 0);
    b.shape("rectangle", [0, 0, 500, 720], { fill: DARK, stroke: "transparent", strokeWidth: 0, opacity: 0.2 }, "fadeIn", 0);
    b.text("OUR", [24, 24, 140, 18], { font: LABEL, size: 14, spacing: 4, color: WHITE, align: "left" }, "fadeIn", 0.2);
    b.text("WEDDING", [180, 24, 140, 18], { font: LABEL, size: 14, spacing: 4, color: WHITE }, "fadeIn", 0.2);
    b.text("DAY", [336, 24, 140, 18], { font: LABEL, size: 14, spacing: 4, color: WHITE, align: "right" }, "fadeIn", 0.2);
    b.text("Minh Anh", [0, 508, 500, 54], { font: DISPLAY, size: 42, color: WHITE, bind: "{cô dâu}" }, "slideRight", 0.3);
    b.text("&", [0, 556, 500, 50], { font: SCRIPT, size: 46, color: WHITE }, "fadeIn", 0.4);
    b.text("Hoàng Nam", [0, 598, 500, 54], { font: DISPLAY, size: 42, color: WHITE, bind: "{chú rể}" }, "slideLeft", 0.3);
    b.text("20 . 05 . 2027", [0, 670, 500, 20], { font: LABEL, size: 15, spacing: 5, color: WHITE, bind: "{ngày} . {tháng} . {năm}" }, "fadeIn", 0.5);
  }),
  block("portraits", "photo", "Cô dâu & chú rể", "Hai ảnh chân dung, tên từng người", 540, (b) => {
    const y = header(b, 0, "BRIDE & GROOM", "Cô dâu & chú rể");
    const frame = { borderRadius: { topLeft: 3, topRight: 3, bottomLeft: 3, bottomRight: 3 } };
    b.photo(unsplash("1583939003579-730e3918a45a", 600), [40, y, 200, 280], "slideRight", 0.1, frame);
    b.photo(unsplash("1532712938310-34cb3982ef74", 600), [260, y, 200, 280], "slideLeft", 0.1, frame);
    line(b, [139.5, y + 292, 1, 22]);
    line(b, [359.5, y + 292, 1, 22]);
    b.text("Minh Anh", [40, y + 318, 200, 56], { font: SCRIPT, size: 46, bind: "{cô dâu}" });
    b.text("Hoàng Nam", [260, y + 318, 200, 56], { font: SCRIPT, size: 46, bind: "{chú rể}" });
    b.text("CÔ DÂU", [40, y + 378, 200, 16], { font: LABEL, size: 11, spacing: 4, color: BLOCK_GOLD }, "fadeIn");
    b.text("CHÚ RỂ", [260, y + 378, 200, 16], { font: LABEL, size: 11, spacing: 4, color: BLOCK_GOLD }, "fadeIn");
  }, "/assets/images/dashboard/hearts-exchange.webp"),
  block("full-photo", "photo", "Ảnh tràn viền", "Ảnh lớn tràn hết bề ngang, chữ phủ trên ảnh", 560, (b) => {
    b.photo(unsplash("1519741497674-611481863552", 1000), [0, 0, 500, 560], "fadeIn", 0);
    b.text("FOREVER", [24, 24, 140, 18], { font: LABEL, size: 14, spacing: 4, color: WHITE, align: "left" }, "fadeIn", 0.2);
    b.text("&", [180, 14, 140, 34], { font: SCRIPT, size: 34, color: WHITE }, "fadeIn", 0.2);
    b.text("ALWAYS", [336, 24, 140, 18], { font: LABEL, size: 14, spacing: 4, color: WHITE, align: "right" }, "fadeIn", 0.2);
    b.shape("rectangle", [0, 506, 500, 54], { fill: DARK, stroke: "transparent", strokeWidth: 0, opacity: 0.55 }, "fadeIn", 0.2);
    b.text("Và thế là, chúng mình tìm thấy nhau giữa thế giới rộng lớn này.", [16, 524, 468, 18], { font: SANS, size: 12, color: WHITE, shadow: false }, "fadeIn", 0.3);
  }, "/assets/images/dashboard/empty-favorites.webp"),
  block("film", "photo", "Cuộn phim", "Ba ảnh trong khung cuộn phim", 450, (b) => {
    const y = header(b, 0, "MEMORIES", "Những ngày có nhau");
    // Rộng 498 để cuộn phim không bị kéo giãn theo bề ngang thiệp (xem BlocksTab)
    b.decor("film-strip", [1, y, 498, 290], "fadeIn", 0);
    b.photo(unsplash("1516589178581-6cd7833ae3b2", 500), [16, y + 34, 148, 222], "fadeIn", 0.15);
    b.photo(unsplash("1460978812857-470ed1c77af0", 500), [176, y + 34, 148, 222], "fadeIn", 0.3);
    b.photo(unsplash("1606800052052-a08af7148866", 500), [336, y + 34, 148, 222], "fadeIn", 0.45);
    b.text("Mỗi khung hình là một ngày bình thường hoá đặc biệt.", [20, y + 304, 460, 18], { font: SANS, size: 12, color: MUTED }, "fadeIn");
  }, "/assets/images/widgets/slideshow.webp"),
  block("album", "photo", "Album ảnh", "Lưới 6 ảnh, bấm để xem lớn", 460, (b) => {
    const y = header(b, 0, "GALLERY", "Album ảnh cưới");
    b.widget("album", [10, y, 480, 330], { media: DEFAULT_MEDIA, animation: { enabled: true, continuous: false, type: "fadeIn", delay: 0.2 } });
  }),
  block("slideshow", "photo", "Trình chiếu", "Ảnh tự chuyển toàn khung", 590, (b) => {
    const y = header(b, 0, "MOMENTS", "Khoảnh khắc");
    b.widget("slideshow", [40, y, 420, 450], { media: DEFAULT_MEDIA, borderRadius: 4 });
  }),
  block("video", "photo", "Video", "Video YouTube của hai bạn", 370, (b) => {
    const y = header(b, 0, "OUR FILM", "Thước phim của chúng mình");
    b.widget("youtube", [40, y, 420, 236], { borderRadius: 4 });
  }),
  block("envelope", "photo", "Phong bì", "Phong bì mở ra khi cuộn tới, bên trong là ảnh", envelopeHeight(340) + 160, (b) => {
    const y = header(b, 8, "A LETTER FOR YOU", "Có thư mời cho bạn", INK, "floral");
    b.widget("envelope", [80, y, 340, envelopeHeight(340)], { envelope: { ...DEFAULT_ENVELOPE } });
    b.text("TỪ MINH ANH & HOÀNG NAM", [0, y + envelopeHeight(340) + 12, 500, 16], { font: LABEL, size: 11, spacing: 3, color: BLOCK_GOLD, bind: "TỪ {CÔ DÂU} & {CHÚ RỂ}" }, "fadeIn");
  }, "/assets/images/widgets/envelope-effect.webp"),

  // ---- Thông tin ----
  block("families", "info", "Hai bên gia đình", "Nhà trai, nhà gái, tên bố mẹ và hai bạn", 410, (b) => {
    const y = header(b, 8, "TRÂN TRỌNG BÁO TIN", "Lễ thành hôn", INK, "floral");
    ([["NHÀ TRAI", "Ông {bố chú rể}\nBà {mẹ chú rể}", "Ông Hoàng Văn Bình\nBà Nguyễn Thị Hoa", "Phú Nhuận, TP. Hồ Chí Minh", 20],
      ["NHÀ GÁI", "Ông {bố cô dâu}\nBà {mẹ cô dâu}", "Ông Trần Văn Minh\nBà Lê Thị Lan", "Hoàn Kiếm, Hà Nội", 260]] as const).forEach(([label, bind, names, place, x], i) => {
      b.text(label, [x, y, 220, 20], { font: LABEL, size: 14, spacing: 4, bold: true, color: BLOCK_ACCENT }, i ? "slideLeft" : "slideRight");
      b.text(names, [x, y + 30, 220, 52], { font: BLOCK_BODY_FONT, size: 15, lineHeight: 1.6, bind }, i ? "slideLeft" : "slideRight", 0.1);
      b.text(place, [x, y + 88, 220, 16], { font: SANS, size: 11, color: MUTED }, "fadeIn", 0.2);
    });
    line(b, [249.5, y + 4, 1, 96]);
    b.text("Hoàng Nam", [0, y + 128, 500, 46], { font: DISPLAY, size: 34, bind: "{chú rể}" }, "slideRight");
    b.text("&", [0, y + 168, 500, 44], { font: SCRIPT, size: 42, color: BLOCK_GOLD }, "fadeIn");
    b.text("Minh Anh", [0, y + 206, 500, 46], { font: DISPLAY, size: 34, bind: "{cô dâu}" }, "slideLeft");
  }, "/assets/images/dashboard/welcome-rings.webp"),
  block("love-story", "info", "Chuyện tình yêu", "Ba cột mốc với ảnh tròn trên dòng thời gian", 680, (b) => {
    const top = header(b, 0, "OUR STORY", "Chuyện của chúng mình");
    line(b, [249.5, top + 10, 1, 530]);
    const milestones: [string, string, string, string][] = [
      ["1516589178581-6cd7833ae3b2", "2019", "LẦN ĐẦU GẶP GỠ", "Một buổi chiều mưa, ở quán cà phê nhỏ góc phố."],
      ["1460978812857-470ed1c77af0", "2023", "LỜI CẦU HÔN", "Bên bờ biển, dưới bầu trời đầy sao."],
      ["1606800052052-a08af7148866", "2027", "VỀ CHUNG MỘT NHÀ", "Và câu chuyện mới bắt đầu từ đây."],
    ];
    milestones.forEach(([img, year, title, body], i) => {
      const y = top + 20 + i * 175;
      const photoLeft = i % 2 === 0;
      const tx = photoLeft ? 275 : 25;
      const align = photoLeft ? "left" : "right";
      const move = photoLeft ? "slideLeft" : "slideRight";
      b.photo(unsplash(img, 400), [photoLeft ? 85 : 285, y, 130, 130], photoLeft ? "slideRight" : "slideLeft", i * 0.1, {
        borderRadius: { topLeft: 65, topRight: 65, bottomLeft: 65, bottomRight: 65 },
        border: { width: 4, color: WHITE, style: "solid", position: "all" },
        shadow: { enabled: true, x: 0, y: 4, blur: 12, color: "rgba(0,0,0,0.15)" },
      });
      b.shape("circle", [244, y + 59, 12, 12], { fill: BLOCK_GOLD, stroke: WHITE, strokeWidth: 2 }, "zoom", 0.2 + i * 0.1);
      b.text(year, [tx, y + 16, 200, 40], { font: DISPLAY, size: 32, align, color: BLOCK_ACCENT }, move, i * 0.1);
      b.text(title, [tx, y + 60, 200, 18], { font: LABEL, size: 13, spacing: 2, bold: true, align }, move, i * 0.1);
      b.text(body, [tx, y + 84, 200, 44], { font: BLOCK_BODY_FONT, size: 13, italic: true, lineHeight: 1.6, align, color: MUTED }, move, i * 0.1);
    });
  }, "/assets/images/invitation/gift-love-lock.webp"),
  block("dress-code", "info", "Trang phục", "Gợi ý tông màu trang phục cho khách", 290, (b) => {
    const y = header(b, 0, "DRESS CODE", "Trang phục");
    b.text("Chúng mình sẽ rất vui nếu bạn diện trang phục theo những tông màu này", [70, y, 360, 46], { font: BLOCK_BODY_FONT, size: 14, italic: true, lineHeight: 1.6, color: MUTED });
    ([["#efe6da", "Kem"], ["#d8c3a5", "Be"], ["#b9993f", "Vàng đồng"], ["#7e1f22", "Đỏ rượu"]] as const).forEach(([color, name], i) => {
      b.shape("circle", [91 + i * 90, y + 66, 48, 48], { fill: color, stroke: WHITE, strokeWidth: 3, shadow: { enabled: true, x: 0, y: 3, blur: 8, color: "rgba(0,0,0,0.15)" } }, "zoom", 0.1 * i);
      b.text(name, [70 + i * 90, y + 124, 90, 16], { font: SANS, size: 11, color: MUTED }, "fadeIn", 0.1 * i);
    });
  }, "/assets/images/home/home-step-design.webp"),
  block("venue", "info", "Địa điểm", "Bản đồ, chỉ đường tới tiệc cưới", 440, (b) => {
    const y = header(b, 0, "LOCATION", "Tiệc cưới tại");
    b.widget("map", [60, y, 380, 300], { color: INK, accentColor: BLOCK_ACCENT });
  }),
  block("gift", "info", "Mừng cưới", "Mã QR chuyển khoản, nút gọi", 540, (b) => {
    const y = header(b, 0, "WEDDING GIFT", "Hộp mừng cưới");
    b.widget("giftQr", [120, y, 260, 340], { backgroundColor: WHITE, accentColor: BLOCK_ACCENT, borderRadius: 12 });
    b.widget("call", [30, y + 364, 210, 44], { color: WHITE, accentColor: INK, borderRadius: 22, button: { label: "Gọi chú rể", phone: "0900000001", eventTitle: "" } });
    b.widget("call", [260, y + 364, 210, 44], { color: WHITE, accentColor: INK, borderRadius: 22, button: { label: "Gọi cô dâu", phone: "0900000002", eventTitle: "" } });
  }),

  // ---- Lịch trình ----
  block("date", "schedule", "Ngày cưới", "Lịch, giờ cưới, đếm ngược, thêm vào lịch", 650, (b) => {
    const y = header(b, 0, "SAVE THE DATE", "Ngày chung đôi");
    b.widget("calendar", [90, y, 320, 300], { color: INK, accentColor: BLOCK_ACCENT, borderRadius: 12 });
    b.text("Thứ Năm · 20.05.2027 · 11:00", [0, y + 316, 500, 28], { font: DISPLAY, size: 20, bind: "{thứ} · {ngày cưới} · {giờ}" });
    b.widget("countdown", [80, y + 362, 340, 72], { color: WHITE, accentColor: BLOCK_ACCENT, borderRadius: 8 });
    b.widget("reminder", [150, y + 460, 200, 44], { color: WHITE, accentColor: BLOCK_ACCENT, borderRadius: 22 });
  }),
  block("schedule", "schedule", "Chương trình lễ", "Giờ và địa điểm từng lễ trong ngày", 500, (b) => {
    b.text(" ", [30, 0, 440, 480], { font: SANS, size: 12, bg: BLOCK_PAPER, radius: 18 }, "fadeIn", 0);
    floral(b, "corner", [356, -16, 130, 128], { flipX: true });
    const top = header(b, 20, "TIMELINE", "Chương trình lễ");
    const rows: [string, string, string][] = [
      ["09:00", "Lễ vu quy", "Tư gia nhà gái"],
      ["11:00", "Lễ thành hôn", "Tư gia nhà trai"],
      ["18:00", "Tiệc cưới", "Trung tâm tiệc cưới The Rose"],
    ];
    rows.forEach(([time, name, place], i) => {
      const y = top + 12 + i * 106;
      const n = i + 1;
      b.text(time, [60, y, 118, 40], { font: DISPLAY, size: 30, align: "right", color: BLOCK_ACCENT, bind: `{giờ lễ ${n}}` }, "slideRight", i * 0.15);
      line(b, [199.5, y - 4, 1, 84]);
      b.shape("circle", [195, y + 12, 10, 10], { fill: BLOCK_GOLD, stroke: BLOCK_PAPER, strokeWidth: 2 }, "zoom", i * 0.15);
      b.text(name.toUpperCase(), [222, y + 6, 230, 20], { font: LABEL, size: 14, spacing: 2, bold: true, align: "left", bind: `{TÊN LỄ ${n}}` }, "slideLeft", i * 0.15);
      b.text(place, [222, y + 32, 230, 44], { font: BLOCK_BODY_FONT, size: 14, italic: true, align: "left", color: MUTED, lineHeight: 1.5, bind: `{địa điểm lễ ${n}}` }, "slideLeft", i * 0.15);
    });
  }, "/assets/images/home/home-organize.webp"),
  block("ceremonies", "schedule", "Lễ hai nhà", "Hai thẻ lễ nền màu: giờ, ngày, địa điểm, chỉ đường", 520, (b) => {
    const top = header(b, 0, "SAVE THE DATE", "Thông tin lễ cưới");
    ([["Lễ vu quy", "THỨ NĂM · 09:00", "Tư gia nhà gái", "12 Hoa Sứ, Phú Nhuận, TP.HCM"],
      ["Tiệc cưới", "THỨ NĂM · 18:00", "Nhà hàng The Rose", "88 Nguyễn Huệ, Quận 1, TP.HCM"]] as const).forEach(([name, when, place, address], i) => {
      const x = 22 + i * 236;
      const n = i + 1;
      const on = { color: BLOCK_ON_ACCENT, shadow: false } as const;
      b.text(" ", [x, top, 220, CEREMONY_CARD_H], { font: SANS, size: 12, bg: BLOCK_ACCENT, radius: 16 }, "slideUp", i * 0.15);
      b.text(name.toUpperCase(), [x + 10, top + 26, 200, 30], { font: DISPLAY, size: 22, spacing: 1, ...on, bind: `{TÊN LỄ ${n}}` }, "fadeIn", 0.2 + i * 0.15);
      b.text(when, [x + 10, top + 60, 200, 16], { font: LABEL, size: 12, spacing: 2, ...on, bind: `{THỨ LỄ ${n}} · {giờ lễ ${n}}` }, "fadeIn", 0.25 + i * 0.15);
      line(b, [x + 60, top + 88, 100, 1], BLOCK_ON_ACCENT, 0.5);
      b.text("20.05.2027", [x + 10, top + 98, 200, 44], { font: DISPLAY, size: 32, ...on, bind: `{ngày lễ ${n}}` }, "fadeIn", 0.3 + i * 0.15);
      line(b, [x + 60, top + 150, 100, 1], BLOCK_ON_ACCENT, 0.5);
      b.text(place.toUpperCase(), [x + 12, top + 166, 196, 40], { font: LABEL, size: 14, spacing: 1, bold: true, lineHeight: 1.4, ...on, bind: `{ĐỊA ĐIỂM LỄ ${n}}` }, "fadeIn", 0.35 + i * 0.15);
      b.text(address, [x + 16, top + 212, 188, 64], { font: BLOCK_BODY_FONT, size: 13, italic: true, lineHeight: 1.6, ...on, bind: `{địa chỉ lễ ${n}}` }, "fadeIn", 0.4 + i * 0.15);
      b.text("Xem chỉ đường", [x + 50, top + 306, 120, 16], {
        font: LABEL, size: 12, bold: true, color: BLOCK_ACCENT, bg: BLOCK_ON_ACCENT, radius: 16, pad: 8,
        click: { type: "link", url: mapDirectionsUrl(address) }, profile: `ceremony:${n}`,
      }, "fadeIn", 0.45 + i * 0.15);
    });
  }, "/assets/images/dashboard/empty-history.webp"),
  block("countdown", "schedule", "Đếm ngược", "Đếm ngược trên ảnh tối, nút nhắc lịch", 440, (b) => {
    b.photo(unsplash("1511285560929-80b456fea0bc", 1000), [0, 0, 500, 440], "fadeIn", 0);
    b.shape("rectangle", [0, 0, 500, 440], { fill: DARK, stroke: "transparent", strokeWidth: 0, opacity: 0.5 }, "fadeIn", 0);
    header(b, 36, "COUNTING DOWN", "Chỉ còn", WHITE);
    b.widget("countdown", [60, 170, 380, 72], { color: WHITE, accentColor: WHITE, countdownStyle: "plain", fontFamily: DISPLAY });
    b.text("20 . 05 . 2027", [0, 272, 500, 20], { font: LABEL, size: 15, spacing: 5, color: WHITE, bind: "{ngày} . {tháng} . {năm}" }, "fadeIn", 0.4);
    b.widget("reminder", [150, 326, 200, 44], { color: INK, accentColor: WHITE, borderRadius: 22 });
  }, "/assets/images/widgets/countdown.webp", true),

  // ---- Lời mời ----
  block("invitation", "invite", "Lời mời", "Lời mời trang trọng và ngày cưới", 400, (b) => {
    floral(b, "corner", [0, 0, 130, 128]);
    floral(b, "corner", [370, 0, 130, 128], { flipX: true });
    const y = header(b, 20, "WEDDING INVITATION", "Trân trọng kính mời", INK, "floral");
    b.text(
      "Đến dự buổi tiệc chung vui cùng gia đình chúng mình.\nSự hiện diện của bạn là niềm vinh hạnh\nlớn nhất với gia đình hai bên.",
      [40, y, 420, 76],
      { font: BLOCK_BODY_FONT, size: 15, lineHeight: 1.6 },
    );
    dateStrip(b, y + 104);
  }),
  block("guest-invite", "invite", "Thư mời khách", "Thiệp mời trên nền giấy, ghi tên từng khách", 440, (b) => {
    b.text(" ", [40, 0, 420, 430], { font: SANS, size: 12, bg: BLOCK_PAPER, radius: 20 }, "fadeIn", 0);
    b.text(" ", [54, 14, 392, 402], { font: SANS, size: 12, radius: 14, outline: { width: 1, color: BLOCK_GOLD } }, "fadeIn", 0);
    floral(b, "corner", [22, -14, 140, 138]);
    floral(b, "corner", [338, 306, 140, 138], { flipX: true, flipY: true });
    b.text("THÂN MỜI", [60, 54, 380, 18], { font: LABEL, size: 13, spacing: 5, color: BLOCK_GOLD }, "fadeIn");
    b.text(GUEST_NAME_TOKEN, [60, 76, 380, 74], { font: SCRIPT, size: 58 });
    line(b, [210, 160, 80, 1], BLOCK_GOLD);
    b.text("tới dự bữa tiệc chung vui\ncùng gia đình chúng mình", [70, 176, 360, 48], { font: BLOCK_BODY_FONT, size: 15, italic: true, lineHeight: 1.6 });
    b.text("VÀO LÚC 11 GIỜ", [60, 244, 380, 16], { font: LABEL, size: 12, spacing: 3, color: MUTED, bind: "VÀO LÚC {giờ}" }, "fadeIn");
    dateStrip(b, 272);
  }, "/assets/images/widgets/guest-name.webp"),
  block("rsvp", "invite", "Xác nhận tham dự", "Lời mời theo tên khách, form phản hồi", 610, (b) => {
    const y = header(b, 8, "RSVP", "Xác nhận tham dự", INK, "floral");
    b.text(`Trân trọng kính mời\n${GUEST_NAME_TOKEN}`, [0, y, 500, 56], { font: BLOCK_BODY_FONT, size: 17, lineHeight: 1.6 });
    b.widget("rsvp", [70, y + 76, 360, 0], { backgroundColor: WHITE });
  }),
  block("thanks", "invite", "Lời cảm ơn", "Bó hoa, chữ Thank you viết tay, lời cảm ơn", 340, (b) => {
    floral(b, "bouquet", [195, 0, 110, 105]);
    b.text("Thank you", [0, 112, 500, 100], { font: SCRIPT, size: 84 });
    b.text("Cảm ơn bạn đã dành thời gian cho ngày vui của chúng mình", [60, 224, 380, 48], { font: BLOCK_BODY_FONT, size: 14, italic: true, lineHeight: 1.6, color: MUTED });
    b.text("MINH ANH & HOÀNG NAM", [0, 292, 500, 16], { font: LABEL, size: 12, spacing: 4, color: BLOCK_GOLD, bind: "{CÔ DÂU} & {CHÚ RỂ}" }, "fadeIn");
  }),
  block("closing", "invite", "Lời kết", "Ảnh tối, tim bay lên, lời hẹn gặp", 480, (b) => {
    b.photo(unsplash("1550005809-91ad75fb315f", 1000), [0, 0, 500, 480], "fadeIn", 0);
    b.shape("rectangle", [0, 0, 500, 480], { fill: DARK, stroke: "transparent", strokeWidth: 0, opacity: 0.45 }, "fadeIn", 0);
    b.widget("particle", [0, 0, 500, 480], { particle: { ...DEFAULT_PARTICLE, kind: "hearts", direction: "up", density: 16, color: "#f4c2c8" } });
    b.text("SEE YOU THERE", [0, 112, 500, 18], { font: LABEL, size: 13, spacing: 6, color: WHITE }, "fadeIn", 0.2);
    b.text("Hẹn gặp bạn\ntrong ngày vui", [0, 140, 500, 140], { font: SCRIPT, size: 62, lineHeight: 1.1, color: WHITE }, "fadeIn", 0.3);
    b.text("Sự hiện diện của bạn là món quà ý nghĩa nhất với chúng mình", [70, 300, 360, 48], { font: BLOCK_BODY_FONT, size: 14, italic: true, lineHeight: 1.6, color: WHITE }, "fadeIn", 0.4);
    b.text("MINH ANH & HOÀNG NAM", [0, 374, 500, 18], { font: LABEL, size: 13, spacing: 4, color: WHITE, bind: "{CÔ DÂU} & {CHÚ RỂ}" }, "fadeIn", 0.5);
  }, "/assets/images/invitation/gift-champagne.webp", true),
];
