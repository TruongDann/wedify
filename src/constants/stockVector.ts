/**
 * Nền họa tiết tự vẽ (SVG) cho editor.
 * Mọi hình do dự án tự tạo bằng code nên dùng tự do, đổi màu được.
 */

export const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

// Hình vẽ dùng chung cho các mẫu nền

const star = (cx: number, cy: number, r: number) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(" ")}"/>`;
};

const HEART = "M160 268 C22 168 -8 70 68 30 C112 8 148 28 160 62 C172 28 208 8 252 30 C328 70 298 168 160 268 Z";
const heartAt = (cx: number, cy: number, size: number, rotate = 0) =>
  `<path transform="translate(${cx} ${cy}) rotate(${rotate}) scale(${size / 320}) translate(-160 -140)" d="${HEART}"/>`;

const ringOf = (count: number, radius: number, render: (angle: number, x: number, y: number, i: number) => string, cx: number, cy: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count;
    return render((angle * 180) / Math.PI, cx + radius * Math.cos(angle), cy + radius * Math.sin(angle), i);
  }).join("");

// ------------------------------------------------------------------ Nền họa tiết

export interface StockPattern {
  id: string;
  label: string;
  svg: (bg: string, ink: string) => string;
}

const W = 600;
const H = 800;
const wrap = (bg: string, defs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
const fillPattern = (id: string, w: number, h: number, inner: string, rotate = 0) =>
  `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${rotate ? ` patternTransform="rotate(${rotate})"` : ""}>${inner}</pattern>`;
const rect = (id: string) => `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;

export const STOCK_PATTERNS: StockPattern[] = [
  { id: "dots", label: "Chấm bi", svg: (bg, ink) => wrap(bg, fillPattern("p", 40, 40, `<circle cx="20" cy="20" r="4.5" fill="${ink}" fill-opacity=".45"/>`), rect("p")) },
  { id: "stripes", label: "Sọc", svg: (bg, ink) => wrap(bg, fillPattern("p", 40, 40, `<rect width="20" height="40" fill="${ink}" fill-opacity=".14"/>`), rect("p")) },
  { id: "diagonal", label: "Sọc chéo", svg: (bg, ink) => wrap(bg, fillPattern("p", 36, 36, `<rect width="14" height="36" fill="${ink}" fill-opacity=".14"/>`, 45), rect("p")) },
  { id: "gingham", label: "Caro", svg: (bg, ink) => wrap(bg, fillPattern("p", 60, 60, `<rect width="30" height="60" fill="${ink}" fill-opacity=".12"/><rect width="60" height="30" fill="${ink}" fill-opacity=".12"/>`), rect("p")) },
  { id: "lattice", label: "Ô trám", svg: (bg, ink) => wrap(bg, fillPattern("p", 60, 60, `<path d="M0 30 L30 0 L60 30 L30 60 Z" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="1.6"/>`), rect("p")) },
  { id: "chevron", label: "Chữ V", svg: (bg, ink) => wrap(bg, fillPattern("p", 60, 40, `<path d="M0 10 L30 30 L60 10" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="3"/>`), rect("p")) },
  { id: "scallop", label: "Vảy cá", svg: (bg, ink) => wrap(bg, fillPattern("p", 60, 40, `<path d="M0 40 A30 30 0 0 1 60 40 M-30 20 A30 30 0 0 1 30 20 M30 20 A30 30 0 0 1 90 20" fill="none" stroke="${ink}" stroke-opacity=".4" stroke-width="2"/>`), rect("p")) },
  { id: "hearts", label: "Trái tim", svg: (bg, ink) => wrap(bg, fillPattern("p", 70, 70, `<g fill="${ink}" fill-opacity=".35">${heartAt(35, 35, 22)}</g>`), rect("p")) },
  { id: "stars", label: "Ngôi sao", svg: (bg, ink) => wrap(bg, fillPattern("p", 70, 70, `<g fill="${ink}" fill-opacity=".4">${star(35, 35, 11)}</g>`), rect("p")) },
  {
    id: "floral",
    label: "Hoa nhỏ",
    svg: (bg, ink) => wrap(bg, fillPattern("p", 90, 90, `<g transform="translate(45 45)" fill="${ink}" fill-opacity=".4">${ringOf(5, 9, (_, x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/>`, 0, 0)}<circle r="4" fill-opacity=".8"/></g>`), rect("p")),
  },
  {
    id: "quatrefoil",
    label: "Bốn cánh",
    svg: (bg, ink) => wrap(bg, fillPattern("p", 80, 80, `<g fill="none" stroke="${ink}" stroke-opacity=".38" stroke-width="2"><circle cx="30" cy="40" r="14"/><circle cx="50" cy="40" r="14"/><circle cx="40" cy="30" r="14"/><circle cx="40" cy="50" r="14"/></g>`), rect("p")),
  },
  {
    id: "watercolor",
    label: "Màu nước",
    svg: (bg, ink) =>
      wrap(
        bg,
        `<filter id="b"><feGaussianBlur stdDeviation="46"/></filter>`,
        `<g filter="url(#b)" fill="${ink}"><circle cx="110" cy="130" r="150" fill-opacity=".38"/><circle cx="520" cy="360" r="170" fill-opacity=".3"/><circle cx="170" cy="640" r="160" fill-opacity=".34"/><circle cx="500" cy="760" r="120" fill-opacity=".26"/></g>`,
      ),
  },
  {
    id: "gradient",
    label: "Chuyển màu",
    svg: (bg, ink) => wrap(bg, `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${ink}" stop-opacity=".5"/></linearGradient>`, `<rect width="${W}" height="${H}" fill="url(#g)"/>`),
  },
  {
    id: "paper",
    label: "Giấy nhám",
    svg: (bg, ink) =>
      wrap(bg, `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .16 0"/></filter>`, `<rect width="${W}" height="${H}" filter="url(#n)" fill="${ink}"/>`),
  },
  {
    id: "confetti",
    label: "Confetti",
    svg: (bg, ink) => {
      const colors = [ink, "#f59e0b", "#10b981", "#3b82f6", "#ec4899"];
      const bits = Array.from({ length: 70 }, (_, i) => {
        const x = (i * 97) % W;
        const y = (i * 151) % H;
        const color = colors[i % colors.length];
        return i % 3 === 0 ? `<circle cx="${x}" cy="${y}" r="${3 + (i % 4)}" fill="${color}" fill-opacity=".6"/>` : `<rect x="${x}" y="${y}" width="${8 + (i % 3) * 3}" height="4" fill="${color}" fill-opacity=".6" transform="rotate(${(i * 41) % 180} ${x} ${y})"/>`;
      });
      return wrap(bg, "", bits.join(""));
    },
  },
];

export const STOCK_PATTERN_PALETTES: Array<{ bg: string; ink: string }> = [
  { bg: "#fff1f2", ink: "#e11d48" },
  { bg: "#f0fdf4", ink: "#15803d" },
  { bg: "#fefce8", ink: "#a16207" },
  { bg: "#eff6ff", ink: "#1d4ed8" },
  { bg: "#faf5ff", ink: "#7e22ce" },
  { bg: "#fffbeb", ink: "#92400e" },
  { bg: "#111827", ink: "#d4af37" },
  { bg: "#ffffff", ink: "#9ca3af" },
];
