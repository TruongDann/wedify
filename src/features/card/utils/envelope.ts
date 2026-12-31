import type { EnvelopeSettings, WidgetElement } from "@/types/editor";

/**
 * Phong bì trong thân thiệp: vẽ bằng SVG (thân, túi trước, nắp, dấu sáp) để đổi màu được và các lớp
 * luôn khớp nhau ở mọi kích thước. Dùng chung cho trình thiết kế (ảnh Konva từ data URL) và trang xem thiệp
 * (SVG nhúng thẳng để dùng được font của thiệp).
 */

export const DEFAULT_ENVELOPE: EnvelopeSettings = {
  image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=900&q=80&auto=format&fit=crop",
  paperColor: "#f3ece0",
  liningColor: "#b8c4a8",
  sealColor: "#9b2335",
  sealText: "M & N",
  openOn: "scroll",
};

/** Màu đi thẳng vào SVG nên chỉ nhận mã hex; giá trị khác (dữ liệu hỏng / cố ý chèn mã) dùng màu mặc định. */
const hexOr = (value: unknown, fallback: string) =>
  typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value) ? value : fallback;

export const widgetEnvelope = (el: WidgetElement): EnvelopeSettings => {
  const s = { ...DEFAULT_ENVELOPE, ...el.envelope };
  return {
    ...s,
    paperColor: hexOr(s.paperColor, DEFAULT_ENVELOPE.paperColor),
    liningColor: hexOr(s.liningColor, DEFAULT_ENVELOPE.liningColor),
    sealColor: hexOr(s.sealColor, DEFAULT_ENVELOPE.sealColor),
    sealText: String(s.sealText ?? "").slice(0, 12),
    openOn: s.openOn === "tap" ? "tap" : "scroll",
  };
};

/** Thân phong bì cao bằng ~0,66 chiều rộng; phía trên chừa chỗ cho nắp mở và thiệp trượt ra. */
const BODY_RATIO = 0.66;
const SPACE_RATIO = 1.62;

/** Chiều cao tiện ích theo chiều rộng. */
export const envelopeHeight = (width: number) => Math.round(width * BODY_RATIO * SPACE_RATIO);

/** Toạ độ các lớp trong khung tiện ích W×H. Thân phong bì nằm sát đáy. */
export const envelopeLayout = (W: number, H: number) => {
  const E = Math.min(H / SPACE_RATIO, W * BODY_RATIO); // chiều cao thân phong bì
  const top = H - E; // mép trên thân
  const flapDepth = E * 0.56;
  const cardW = W * 0.8;
  const cardH = E * 0.9;
  return {
    E,
    top,
    flapDepth,
    card: {
      x: (W - cardW) / 2,
      width: cardW,
      height: cardH,
      closedY: top + E * 0.05,
      openY: Math.max(0, top - cardH * 0.58),
    },
    seal: { r: Math.min(W, E) * 0.1, cy: top + flapDepth * 0.9 },
  };
};

const escapeXml = (s: string) =>
  s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c] ?? c);

const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Pha với trắng (amount > 0) hoặc đen (amount < 0). Màu không phải hex thì giữ nguyên. */
export const shade = (color: string, amount: number) => {
  if (!/^#[0-9a-f]{3,8}$/i.test(color)) return color;
  const target = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  const [r, g, b] = hexToRgb(color).map((c) => Math.round(c + (target - c) * k));
  return `rgb(${r}, ${g}, ${b})`;
};

const isDark = (color: string) => {
  if (!/^#[0-9a-f]{3,8}$/i.test(color)) return false;
  const [r, g, b] = hexToRgb(color);
  return r * 0.299 + g * 0.587 + b * 0.114 < 140;
};

/** Vân giấy: nhiễu mịn phủ mờ lên màu giấy. */
const grain = (id: string) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%">` +
  `<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n"/>` +
  `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0"/>` +
  `<feComposite in2="SourceGraphic" operator="in"/></filter>`;

const svg = (w: number, h: number, body: string, overflow = false) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${
    overflow ? ' overflow="visible"' : ""
  }>${body}</svg>`;

/** Giấy phẳng: ba sắc độ cho nắp (đậm), hai cánh bên (vừa) và nắp đáy (sáng). Giấy sẫm chỉ sáng nhẹ để không ngả phấn */
export const flatFlapColor = (paper: string) => shade(paper, isDark(paper) ? -0.18 : -0.11);
const flatFront = (W: number, E: number, paper: string, pocket: string, uid: string) =>
  svg(
    W,
    E,
    `<defs><clipPath id="c${uid}"><path d="${pocket}"/></clipPath></defs><g clip-path="url(#c${uid})">` +
      `<path d="${pocket}" fill="${paper}"/>` +
      `<path d="M0 ${E} L${W / 2} ${E * 0.52} L${W} ${E} Z" fill="#000" opacity="0.06" transform="translate(0 -2)"/>` +
      `<path d="M0 ${E} L${W / 2} ${E * 0.52} L${W} ${E} Z" fill="${shade(paper, isDark(paper) ? 0.05 : 0.32)}"/></g>`,
  );

/** Lòng phong bì (phía sau thiệp): màu lót có hoạ tiết chéo mảnh. */
export const envelopeBackSvg = (W: number, E: number, s: EnvelopeSettings, uid: string) => {
  const lining = s.liningColor;
  return svg(
    W,
    E,
    `<defs>${grain(`g${uid}`)}<pattern id="p${uid}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<rect width="10" height="10" fill="${lining}"/><rect width="2" height="10" fill="${shade(lining, 0.18)}"/></pattern></defs>` +
      `<rect width="${W}" height="${E}" rx="6" fill="${shade(s.paperColor, -0.1)}"/>` +
      `<rect x="5" y="5" width="${W - 10}" height="${E - 10}" rx="4" fill="url(#p${uid})"/>` +
      `<rect x="5" y="5" width="${W - 10}" height="${E - 10}" rx="4" fill="${lining}" filter="url(#g${uid})"/>`,
  );
};

/** Túi trước: che phần dưới của thiệp, có nếp gấp hai bên và nắp đáy. */
export const envelopeFrontSvg = (W: number, E: number, s: EnvelopeSettings, uid: string) => {
  const paper = s.paperColor;
  const cx = W / 2;
  // Giấy phẳng không có viền che nên hai cánh phải luồn sâu dưới nắp
  const notch = E * (s.flat ? 0.48 : 0.58);
  const pocket = `M0 0 L${cx} ${notch} L${W} 0 L${W} ${E - 6} Q${W} ${E} ${W - 6} ${E} L6 ${E} Q0 ${E} 0 ${E - 6} Z`;
  if (s.flat) return flatFront(W, E, paper, pocket, uid);
  const bottomFold = `M0 ${E} L${cx} ${E * 0.5} L${W} ${E}`;
  return svg(
    W,
    E,
    `<defs>${grain(`g${uid}`)}<linearGradient id="l${uid}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${shade(paper, 0.08)}"/><stop offset="1" stop-color="${shade(paper, -0.06)}"/></linearGradient>` +
      `<clipPath id="c${uid}"><path d="${pocket}"/></clipPath></defs>` +
      `<path d="${pocket}" fill="url(#l${uid})"/>` +
      `<path d="${pocket}" fill="${paper}" filter="url(#g${uid})"/>` +
      `<g clip-path="url(#c${uid})" fill="none">` +
      `<path d="${bottomFold}" stroke="${shade(paper, -0.22)}" stroke-width="1.2" opacity="0.55"/>` +
      `<path d="M0 ${E} L${cx} ${E * 0.5 + 3} L${W} ${E}" stroke="#000" stroke-opacity="0.07" stroke-width="6"/>` +
      `<path d="M0 0 L${cx} ${notch}" stroke="${shade(paper, -0.18)}" stroke-width="1"/>` +
      `<path d="M${W} 0 L${cx} ${notch}" stroke="${shade(paper, -0.18)}" stroke-width="1"/></g>`,
  );
};

/** Nắp: mặt ngoài màu giấy (lúc đóng), mặt trong màu lót (lúc mở, lật lên trên). */
export const envelopeFlapSvg = (W: number, depth: number, color: string, uid: string, inner = false, flat = false) => {
  const cx = W / 2;
  const tip = depth;
  const d = `M0 0 L${W} 0 L${cx + W * 0.06} ${tip - depth * 0.1} Q${cx} ${tip} ${cx - W * 0.06} ${tip - depth * 0.1} Z`;
  // Chờm 1px qua nếp gấp để lúc mở không hở vạch sáng giữa nắp và thân
  if (flat) return svg(W, depth, `<path d="${d}" fill="${color}"/><rect x="1" y="-1" width="${W - 2}" height="1.5" fill="${color}"/>`, true);
  return svg(
    W,
    depth,
    `<defs>${grain(`g${uid}`)}<linearGradient id="l${uid}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${shade(color, inner ? -0.08 : 0.1)}"/><stop offset="1" stop-color="${shade(color, inner ? 0.06 : -0.04)}"/></linearGradient></defs>` +
      `<path d="${d}" fill="url(#l${uid})" stroke="${shade(color, -0.2)}" stroke-width="0.8"/>` +
      `<path d="${d}" fill="${color}" filter="url(#g${uid})"/>`,
  );
};

/** Dấu sáp tròn, mép gợn, có chữ (tuỳ chọn). */
export const envelopeSealSvg = (r: number, color: string, text: string, font: string) => {
  const size = r * 2.3;
  const c = size / 2;
  const points = 18;
  let d = "";
  for (let i = 0; i <= points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.93;
    d += `${i === 0 ? "M" : "L"}${(c + Math.cos(a) * rr).toFixed(2)} ${(c + Math.sin(a) * rr).toFixed(2)} `;
  }
  const label = text.trim()
    ? `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-family="${escapeXml(font)}, serif" font-style="italic" font-size="${(r * (text.trim().length > 4 ? 0.5 : 0.62)).toFixed(1)}" fill="${shade(color, 0.55)}" opacity="0.9">${escapeXml(text.trim())}</text>`
    : "";
  return svg(
    size,
    size,
    `<defs><radialGradient id="s" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="${shade(color, 0.3)}"/><stop offset="1" stop-color="${shade(color, -0.25)}"/></radialGradient></defs>` +
      `<path d="${d}Z" fill="url(#s)"/>` +
      `<circle cx="${c}" cy="${c}" r="${r * 0.7}" fill="none" stroke="${shade(color, -0.3)}" stroke-width="${Math.max(1, r * 0.06)}" opacity="0.6"/>` +
      `<circle cx="${c}" cy="${c}" r="${r * 0.66}" fill="none" stroke="${shade(color, 0.35)}" stroke-width="${Math.max(0.6, r * 0.03)}" opacity="0.5"/>` +
      label,
  );
};

export const svgDataUrl = (markup: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
