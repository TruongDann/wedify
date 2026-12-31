import { TAU, glowSprite, rand, random, sequence, type Scene } from "./sceneKit";

// Cảnh giấy cắt lớp: mỗi lớp là một "tờ giấy" vẽ sẵn (vân giấy, mép sáng, bóng đổ xuống lớp sau), lúc chạy chỉ
// xê dịch theo chiều sâu như một rạp hát giấy. Mọi hình đều vẽ bằng code nên nét ở mọi độ phân giải.
// Bố cục neo theo góc và đáy khung, giữa khung (vầng tròn) để trống cho chữ, từ cột đứng 9:16 tới vách 32:9.

type Ctx = CanvasRenderingContext2D;
type Point = [number, number];

interface PaperPalette {
  sky: [string, string];
  /** Các vòng quanh mặt trời / mặt trăng, từ ngoài vào trong */
  rings: string[];
  glow: string;
  /** Cánh hoa lớn hai góc trên, từ lớp sau ra lớp trước */
  petals: Array<[string, string]>;
  cloud: [string, string];
  /** Núi xa */
  ridge: [string, string];
  /** Ruộng bậc thang: bậc sau cùng, bậc trước cùng */
  terrace: [string, string];
  water: [string, string];
  /** Ba hàng sóng, từ xa tới gần */
  waves: Array<[string, string]>;
  foam: string;
  lotus: [string, string];
  leaf: [string, string];
  bird: string;
  shadow: string;
  dust: string;
  drift: string[];
}

export type PaperLook = "pink" | "red" | "moon";

const PALETTES: Record<PaperLook, PaperPalette> = {
  pink: {
    sky: ["#f6bcc4", "#fde3d3"],
    rings: ["#f3b1b4", "#f7c6bf", "#fbd9c9", "#fde9d6", "#fff4e4"],
    glow: "255,226,190",
    petals: [
      ["#f8c9c0", "#ee9aa6"],
      ["#ea86a0", "#cf5a80"],
      ["#fbd3c8", "#f1a5ae"],
      ["#df6d90", "#b9416b"],
    ],
    cloud: ["#fff6ee", "#f9d6cf"],
    ridge: ["#b9d9d0", "#8dbfb8"],
    terrace: ["#a9c28f", "#3f7257"],
    water: ["#a5d6cf", "#2f7f86"],
    waves: [
      ["#8fd0cb", "#5fb0b2"],
      ["#5bb3b5", "#2f8790"],
      ["#2f8f97", "#175c69"],
    ],
    foam: "#f7fffb",
    lotus: ["#ffe3e6", "#e7698d"],
    leaf: ["#6fae7f", "#245f4c"],
    bird: "#fffaf2",
    shadow: "88,30,48",
    dust: "255,236,190",
    drift: ["#f7b6c2", "#ee8ea6", "#fde0dc"],
  },
  red: {
    sky: ["#7c1018", "#c22a2a"],
    rings: ["#a81d22", "#c1302b", "#dc5a3c", "#f3b877", "#fdebc4"],
    glow: "255,196,110",
    petals: [
      ["#d9402f", "#a61c20"],
      ["#f0a146", "#c7702a"],
      ["#c62a28", "#8d1219"],
      ["#f6c56a", "#d48a33"],
    ],
    cloud: ["#ffe2a8", "#e9a44c"],
    ridge: ["#b3272a", "#8a141b"],
    terrace: ["#d5573a", "#7c1119"],
    water: ["#b8332c", "#560a12"],
    waves: [
      ["#e4793f", "#c04a30"],
      ["#d2432f", "#9c1c20"],
      ["#a51d22", "#600c14"],
    ],
    foam: "#ffe7b5",
    lotus: ["#fff0d2", "#eb8f4d"],
    leaf: ["#c98a3a", "#7c3a1c"],
    bird: "#ffe9bd",
    shadow: "50,0,6",
    dust: "255,220,140",
    drift: ["#f6c56a", "#ef9a4a", "#ffe2a8"],
  },
  moon: {
    sky: ["#101c3f", "#2c4a7c"],
    rings: ["#24406f", "#315687", "#4672a0", "#a9c4da", "#f6efdb"],
    glow: "255,240,205",
    petals: [
      ["#3f5f95", "#263f70"],
      ["#7d8fc4", "#4d5f9c"],
      ["#33528a", "#1c3262"],
      ["#a9a5d8", "#6f6cad"],
    ],
    cloud: ["#dbe6f4", "#8fa9cc"],
    ridge: ["#34598a", "#223f6c"],
    terrace: ["#4b7a93", "#17304f"],
    water: ["#3c6a94", "#0d1d3c"],
    waves: [
      ["#5b8cb2", "#38648f"],
      ["#38678f", "#1e4168"],
      ["#1f4469", "#0d2140"],
    ],
    foam: "#eaf4ff",
    lotus: ["#fff3f7", "#c78fc4"],
    leaf: ["#4f8a8f", "#1b4456"],
    bird: "#f6f3e6",
    shadow: "3,8,26",
    dust: "255,240,200",
    drift: ["#d9c4ea", "#b7b9e6", "#f3ead0"],
  },
};

/** Một mảnh giấy vẽ sẵn, đặt ở (x, y) trong khung; `depth` càng lớn càng gần người xem, xê dịch càng nhiều. */
interface Sheet {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
}

let grain: HTMLCanvasElement | null = null;
/** Vân giấy mỹ thuật: hạt sáng tối li ti, lát kín mọi tờ giấy */
const paperGrain = () => {
  if (grain) return grain;
  const size = 256;
  const next = sequence(41);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d") as Ctx;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const bright = next() > 0.5;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = bright ? 255 : 0;
    image.data[i + 3] = next() * (bright ? 20 : 15);
  }
  ctx.putImageData(image, 0, 0);
  // Vài sợi giấy mảnh
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 46; i += 1) {
    ctx.strokeStyle = `rgba(255,255,255,${0.05 + next() * 0.08})`;
    const x = next() * size;
    const y = next() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (next() - 0.5) * 26, y + (next() - 0.5) * 26, x + (next() - 0.5) * 40, y + (next() - 0.5) * 40);
    ctx.stroke();
  }
  grain = canvas;
  return canvas;
};

/** Mỗi vòng giấy nhỏ hơn vòng ngoài chừng này (phần của bán kính lớn nhất) */
const RING_STEP = 0.115;

/** Vầng tròn của cảnh giấy cắt (% chiều cao khung): tâm, bán kính vòng ngoài cùng, giữa dải giấy sát vòng trong */
export const paperSun = (ratio: number) => {
  const radius = Math.min(60, 56 * ratio);
  return { y: ratio >= 1 ? 44 : 42, radius, band: radius * (1 - RING_STEP * 3.5) };
};

const mix = (a: string, b: string, k: number) => {
  const read = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [from, to] = [read(a), read(b)];
  return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * k)).join(",")})`;
};

/** Nét cong mềm đi qua mọi điểm (Catmull-Rom) */
const spline = (ctx: CanvasPath, points: Point[]) => {
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    ctx.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
      p2[0],
      p2[1],
    );
  }
};

export const paperScene = (look: PaperLook) => (): Scene => {
  const pal = PALETTES[look];
  let w = 0;
  let h = 0;
  let u = 1;
  let scale = 1;
  let sky: HTMLCanvasElement | null = null;
  let glow: HTMLCanvasElement | null = null;
  let dustSprite: HTMLCanvasElement | null = null;
  let rings: Sheet[] = [];
  let fans: Array<Sheet & { side: number; tier: number }> = [];
  let clouds: Array<Sheet & { speed: number; phase: number }> = [];
  let hills: Array<Sheet & { side: number }> = [];
  let waveRows: Array<Sheet & { period: number; speed: number; phase: number }> = [];
  let curls: Array<Sheet & { side: number; phase: number }> = [];
  let blooms: Array<Sheet & { side: number; phase: number; sway: number }> = [];
  let wing: Sheet | null = null;
  let body: Sheet | null = null;
  let birds: Array<{ x: number; y: number; size: number; phase: number; dir: number }> = [];
  let glints: Array<{ x: number; y: number; len: number; phase: number; speed: number }> = [];
  let drift: Array<{ x: number; y: number; size: number; vx: number; vy: number; rot: number; spin: number; flip: number; phase: number; color: string }> = [];
  let dust: Array<{ x: number; y: number; r: number; vy: number; phase: number; tw: number }> = [];
  let sunY = 0;
  let horizon = 0;

  /** Vẽ sẵn một mảnh giấy; `pad` chừa chỗ cho bóng đổ */
  const sheet = (x: number, y: number, width: number, height: number, depth: number, paint: (ctx: Ctx) => void, pad = 60 * u): Sheet => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil((width + pad * 2) * scale));
    canvas.height = Math.max(1, Math.ceil((height + pad * 2) * scale));
    const ctx = canvas.getContext("2d") as Ctx;
    ctx.scale(scale, scale);
    ctx.translate(pad, pad);
    paint(ctx);
    return { canvas, x: x - pad, y: y - pad, w: width + pad * 2, h: height + pad * 2, depth };
  };

  /**
   * Tô đường đang vẽ như một tờ giấy: bóng đổ, màu, vân giấy, mép trên bắt sáng.
   * `merged`: hình ghép từ nhiều hình tròn (mây, bọt sóng), chỉ viền mép ngoài, không lộ nét chồng bên trong.
   */
  const cut = (ctx: Ctx, path: Path2D, fill: string | CanvasGradient, lift = 1, edge = 0.5, merged = false) => {
    ctx.save();
    // Bóng không theo tỉ lệ của ctx nên phải nhân tay
    ctx.shadowColor = `rgba(${pal.shadow},0.42)`;
    ctx.shadowBlur = 26 * u * lift * scale;
    ctx.shadowOffsetY = 11 * u * lift * scale;
    ctx.fillStyle = fill;
    ctx.fill(path);
    if (merged) {
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#ffffff";
      ctx.fill(path);
      ctx.clip(path);
      ctx.translate(0, 2.6 * u);
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    ctx.restore();
    ctx.save();
    ctx.clip(path);
    const pattern = ctx.createPattern(paperGrain(), "repeat");
    if (pattern) {
      pattern.setTransform(new DOMMatrix().scale(Math.max(0.35, u * 1.1)));
      ctx.fillStyle = pattern;
      ctx.fill(path);
    }
    if (merged) {
      ctx.restore();
      return;
    }
    // Bề dày tờ giấy: viền sáng nằm lệch lên, viền tối nằm lệch xuống
    ctx.lineWidth = 5 * u;
    ctx.strokeStyle = `rgba(${pal.shadow},0.16)`;
    ctx.translate(0, -1.6 * u);
    ctx.stroke(path);
    ctx.translate(0, 3.2 * u);
    ctx.lineWidth = 3.4 * u;
    ctx.strokeStyle = `rgba(255,255,255,${edge})`;
    ctx.stroke(path);
    ctx.restore();
  };

  const vertical = (ctx: Ctx, y0: number, y1: number, colors: [string, string]) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    return g;
  };

  /** Đám mây cắt giấy: các cung tròn nối nhau trên một đáy phẳng */
  const cloudPath = (width: number, height: number, bumps: number[]) => {
    const path = new Path2D();
    const step = width / bumps.length;
    const foot = height * 0.3;
    path.roundRect(0, height - foot, width, foot, foot / 2);
    bumps.forEach((k, i) => {
      const cx = step * (i + 0.5);
      const cy = height - foot * 0.5;
      const rx = Math.min(step * 0.7, cx, width - cx);
      path.moveTo(cx - rx, cy);
      path.ellipse(cx, cy, rx, (height - foot * 0.5) * k, 0, Math.PI, TAU);
      path.closePath();
    });
    return path;
  };

  const petalPath = (length: number, width: number) => {
    const path = new Path2D();
    path.moveTo(0, 0);
    path.bezierCurveTo(length * 0.25, -width * 0.62, length * 0.78, -width * 0.66, length * 0.97, -width * 0.14);
    path.quadraticCurveTo(length * 0.95, -width * 0.02, length * 0.93, 0);
    path.quadraticCurveTo(length * 0.97, width * 0.06, length * 0.96, width * 0.18);
    path.bezierCurveTo(length * 0.76, width * 0.66, length * 0.25, width * 0.6, 0, 0);
    path.closePath();
    return path;
  };

  const lotus = (ctx: Ctx, size: number) => {
    const petal = (angle: number, length: number, width: number, k: number) => {
      ctx.save();
      ctx.rotate(angle);
      const path = new Path2D();
      path.moveTo(0, 0);
      path.bezierCurveTo(-width, -length * 0.28, -width * 0.82, -length * 0.8, 0, -length);
      path.bezierCurveTo(width * 0.82, -length * 0.8, width, -length * 0.28, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, -length);
      g.addColorStop(0, mix(pal.lotus[0], pal.lotus[1], 0.1 + k * 0.2));
      g.addColorStop(0.45, mix(pal.lotus[0], pal.lotus[1], 0.12 + k * 0.4));
      g.addColorStop(1, mix(pal.lotus[0], pal.lotus[1], 0.5 + k * 0.5));
      cut(ctx, path, g, 0.45, 0.6);
      ctx.restore();
    };
    for (const a of [-1.32, 1.32, -0.98, 0.98, -0.5, 0.5, 0]) petal(a, size * (0.98 - Math.abs(a) * 0.12), size * 0.25, 1);
    for (const a of [-1.08, 1.08, -0.68, 0.68, -0.26, 0.26]) petal(a, size * (0.8 - Math.abs(a) * 0.1), size * 0.22, 0.55);
    for (const a of [-1.2, 1.2, -0.42, 0.42, 0]) petal(a, size * (0.56 - Math.abs(a) * 0.06), size * 0.19, 0.15);
  };

  const lotusBud = (ctx: Ctx, size: number) => {
    for (const [a, k] of [
      [-0.24, 0.9],
      [0.24, 0.9],
      [0, 0.45],
    ]) {
      ctx.save();
      ctx.rotate(a);
      const path = new Path2D();
      path.moveTo(0, 0);
      path.bezierCurveTo(-size * 0.34, -size * 0.3, -size * 0.2, -size * 0.8, 0, -size);
      path.bezierCurveTo(size * 0.2, -size * 0.8, size * 0.34, -size * 0.3, 0, 0);
      cut(ctx, path, mix(pal.lotus[0], pal.lotus[1], k), 0.4, 0.55);
      ctx.restore();
    }
  };

  const stem = (ctx: Ctx, points: Point[], width: number) => {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = width;
    ctx.strokeStyle = pal.leaf[1];
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    spline(ctx, points);
    ctx.stroke();
    ctx.lineWidth = width * 0.35;
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.stroke();
    ctx.restore();
  };

  /** Lá sen nhìn nghiêng: mép lượn, gân toả từ tâm */
  const leaf = (ctx: Ctx, rx: number, ry: number, tone: number) => {
    const path = new Path2D();
    const points: Point[] = [];
    const n = 40;
    for (let i = 0; i <= n; i += 1) {
      const a = (i / n) * TAU - Math.PI / 2;
      const wobble = 1 + 0.05 * Math.sin(a * 7) + (i === 0 || i === n ? -0.3 : 0);
      points.push([Math.cos(a) * rx * wobble, Math.sin(a) * ry * wobble]);
    }
    path.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) path.lineTo(points[i][0], points[i][1]);
    path.closePath();
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, mix(pal.leaf[0], pal.leaf[1], tone * 0.5));
    g.addColorStop(1, mix(pal.leaf[0], pal.leaf[1], 0.35 + tone * 0.65));
    cut(ctx, path, g, 0.8, 0.35);
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2.2 * u;
    for (let i = 0; i < 13; i += 1) {
      const a = (i / 13) * TAU + 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a) * rx * 0.5, Math.sin(a) * ry * 0.5 - ry * 0.08, Math.cos(a) * rx * 0.92, Math.sin(a) * ry * 0.92);
      ctx.stroke();
    }
    ctx.restore();
  };

  /** Sóng cuộn: lưng sóng có vân dọc, ngọn quặp xuống, bọt trắng tròn */
  const curl = (ctx: Ctx, s: number, colors: [string, string]) => {
    const wave = (k: number) => {
      const path = new Path2D();
      const x = (v: number) => v * s;
      path.moveTo(x(-1.5), x(1.05));
      path.bezierCurveTo(x(-1.05), x(0.95), x(-0.75 + k), x(-0.12 + k * 0.6), x(0.02 + k * 0.4), x(-0.42 + k));
      path.bezierCurveTo(x(0.52), x(-0.62 + k * 0.8), x(1.02 - k * 0.5), x(-0.26 + k * 0.4), x(0.84 - k * 0.4), x(0.16));
      path.bezierCurveTo(x(0.8 - k * 0.4), x(-0.12 + k * 0.3), x(0.44), x(-0.16 + k * 0.4), x(0.3), x(0.12 + k * 0.2));
      path.bezierCurveTo(x(0.12), x(0.44), x(0.42), x(0.9), x(1.15), x(1.05));
      path.closePath();
      return path;
    };
    // Lót lòng sóng: không có lớp này thì khoảng rỗng dưới ngọn để lộ nền trời phía sau
    const hollow = new Path2D();
    hollow.moveTo(-0.6 * s, 1.05 * s);
    hollow.bezierCurveTo(-0.4 * s, 0.2 * s, 0.1 * s, -0.3 * s, 0.5 * s, -0.3 * s);
    hollow.bezierCurveTo(0.86 * s, -0.28 * s, 0.86 * s, 0.4 * s, 1.15 * s, 1.05 * s);
    hollow.closePath();
    ctx.fillStyle = mix(colors[1], "#000000", 0.22);
    ctx.fill(hollow);
    const tones = [0, 0.13, 0.26, 0.39];
    tones.forEach((k, i) => cut(ctx, wave(k), mix(colors[0], colors[1], i / (tones.length - 1)), i === 0 ? 1 : 0.35, 0.55));
    // Bọt sóng dọc ngọn
    const foam = new Path2D();
    for (const [fx, fy, r] of [
      [-0.2, -0.33, 0.07],
      [-0.06, -0.42, 0.1],
      [0.12, -0.49, 0.12],
      [0.33, -0.52, 0.14],
      [0.56, -0.46, 0.14],
      [0.76, -0.31, 0.13],
      [0.88, -0.11, 0.12],
      [0.9, 0.09, 0.1],
      [0.82, 0.24, 0.08],
    ]) {
      foam.moveTo(fx * s + r * s, fy * s);
      foam.arc(fx * s, fy * s, r * s, 0, TAU);
    }
    cut(ctx, foam, pal.foam, 0.5, 0.7, true);
  };

  const paintSky = (ctx: Ctx) => {
    ctx.fillStyle = vertical(ctx, 0, horizon, pal.sky);
    ctx.fillRect(0, 0, w, h);
    // Tia nắng giấy rất nhạt toả từ vầng tròn
    ctx.save();
    ctx.translate(w / 2, sunY);
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    const reach = Math.hypot(w, h);
    for (let i = 0; i < 28; i += 1) {
      const a = ((i - 0.25) / 28) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
      ctx.lineTo(Math.cos(a + TAU / 56) * reach, Math.sin(a + TAU / 56) * reach);
      ctx.fill();
    }
    ctx.restore();
    const pattern = ctx.createPattern(paperGrain(), "repeat");
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
    }
  };

  const build = () => {
    const next = sequence(20261223);
    const between = (min: number, max: number) => min + next() * (max - min);
    const disc = paperSun(w / h);
    sunY = (h * disc.y) / 100;
    horizon = h * (w >= h ? 0.74 : 0.76);

    sky = sheet(0, 0, w, h, 0, paintSky, 0).canvas;

    // Vầng tròn nhiều lớp: chỗ đặt tên
    const sun = (h * disc.radius) / 100;
    rings = pal.rings.map((color, i) => {
      const r = sun * (1 - i * RING_STEP);
      return sheet(w / 2 - r, sunY - r, r * 2, r * 2, 0.1 + i * 0.05, (ctx) => {
        const path = new Path2D();
        path.arc(r, r, r, 0, TAU);
        cut(ctx, path, color, 0.9, 0.45);
      });
    });

    // Cánh hoa lớn toả từ hai góc trên
    const reach = Math.min(w * 0.34, 700 * u);
    const tiers: Array<{ length: number; count: number; width: number; from: number; to: number; colors: [string, string] }> = [
      { length: 1, count: 6, width: 0.42, from: 0.04, to: 1.42, colors: pal.petals[0] },
      { length: 0.82, count: 5, width: 0.44, from: 0.16, to: 1.3, colors: pal.petals[1] },
      { length: 0.64, count: 5, width: 0.46, from: 0.06, to: 1.44, colors: pal.petals[2] },
      { length: 0.44, count: 4, width: 0.52, from: 0.2, to: 1.32, colors: pal.petals[3] },
    ];
    fans = [];
    tiers.forEach((tier, index) => {
      const length = reach * tier.length;
      const piece = sheet(-60 * u, -60 * u, length + 60 * u, length + 60 * u, 0.35 + index * 0.17, (ctx) => {
        ctx.translate(60 * u, 60 * u);
        for (let i = 0; i < tier.count; i += 1) {
          // Xen kẽ từ ngoài vào giữa cho cánh giữa nằm trên
          const slot = i % 2 === 0 ? i / 2 : tier.count - 1 - (i - 1) / 2;
          const angle = tier.from + ((tier.to - tier.from) * slot) / (tier.count - 1);
          // Cánh chúc xuống ngắn hơn để không chạm ruộng bậc thang
          const size = length * (0.56 + 0.44 * Math.cos(angle));
          ctx.save();
          ctx.rotate(angle);
          const g = ctx.createLinearGradient(0, 0, size, 0);
          g.addColorStop(0, tier.colors[1]);
          g.addColorStop(1, tier.colors[0]);
          const path = petalPath(size, size * tier.width + 46 * u);
          cut(ctx, path, g, 1.1, 0.5);
          // Gân cánh: vết hằn trên giấy
          ctx.clip(path);
          ctx.strokeStyle = `rgba(${pal.shadow},0.1)`;
          ctx.lineWidth = 2 * u;
          for (const k of [-0.26, -0.13, 0, 0.13, 0.26]) {
            ctx.beginPath();
            ctx.moveTo(size * 0.12, 0);
            ctx.quadraticCurveTo(size * 0.55, k * size * 0.72, size * (0.86 - Math.abs(k) * 0.4), k * size * 0.62);
            ctx.stroke();
          }
          ctx.restore();
        }
      });
      for (const side of [1, -1]) fans.push({ ...piece, side, tier: index });
    });

    // Mây
    const cloud = (x: number, y: number, width: number, depth: number, bumps: number[], speed: number) => {
      const height = width * 0.34;
      const piece = sheet(x - width / 2, y - height / 2, width, height, depth, (ctx) => {
        cut(ctx, cloudPath(width, height, bumps), vertical(ctx, 0, height, pal.cloud), 1, 0.7, true);
      });
      return { ...piece, speed, phase: between(0, TAU) };
    };
    const gap = Math.min(w * 0.33, sun * 1.02);
    // Khung dọc: hạ mây xuống dưới cụm chữ vì vầng tròn gần kín bề ngang
    const cloudY = sunY + (w >= h ? 0 : sun * 0.45);
    clouds = [
      cloud(w / 2 - gap, cloudY + sun * 0.34, 380 * u, 0.3, [0.5, 0.85, 1, 0.62], 0.16),
      cloud(w / 2 + gap * 1.02, cloudY + sun * 0.12, 330 * u, 0.32, [0.55, 1, 0.78, 0.45], 0.13),
      cloud(w / 2 + gap * 0.72, cloudY + sun * 0.58, 420 * u, 0.42, [0.4, 0.72, 1, 0.84, 0.5], 0.11),
      cloud(w / 2 - gap * 0.66, cloudY + sun * 0.68, 340 * u, 0.44, [0.5, 1, 0.8, 0.5], 0.14),
    ];

    // Núi xa và ruộng bậc thang hai bên, thấp dần vào giữa
    const hillWidth = Math.min(w * 0.46, 1050 * u);
    const hillTop = Math.min(h * 0.4, 470 * u);
    const hill = (width: number, height: number, depth: number, steps: number, colors: [string, string], peaks: number[]) => {
      const base = horizon + 46 * u;
      const piece = sheet(-80 * u, base - height, width + 80 * u, height + 90 * u, depth, (ctx) => {
        for (let i = 0; i < steps; i += 1) {
          const k = i / Math.max(1, steps - 1);
          const drop = steps === 1 ? 0 : (height * 0.8 * i) / steps;
          const points: Point[] = [];
          const count = 9;
          for (let j = 0; j <= count; j += 1) {
            const q = j / count;
            const profile = peaks[Math.min(peaks.length - 1, Math.floor(q * peaks.length))] * (1 - q) ** 0.75;
            const wobble = Math.sin(j * 1.9 + i * 0.8) * 9 * u * (1 - q);
            points.push([q * (width + 80 * u) * (1 - k * 0.12), Math.min(height + 40 * u, height - profile * (height - drop) + wobble)]);
          }
          const path = new Path2D();
          path.moveTo(-20 * u, height + 90 * u);
          path.lineTo(-20 * u, points[0][1]);
          path.lineTo(points[0][0], points[0][1]);
          spline(path, points);
          path.lineTo(points[count][0], height + 90 * u);
          path.closePath();
          cut(ctx, path, mix(colors[0], colors[1], k), steps === 1 ? 0.9 : 0.5, 0.55);
        }
      });
      return [1, -1].map((side) => ({ ...piece, side }));
    };
    hills = [
      ...hill(hillWidth, hillTop * 0.82, 0.3, 1, [pal.ridge[0], pal.ridge[0]], [0.78, 1, 0.7, 0.92, 0.66]),
      ...hill(hillWidth * 0.86, hillTop * 0.62, 0.42, 1, [pal.ridge[1], pal.ridge[1]], [1, 0.72, 0.96, 0.6]),
      ...hill(hillWidth * 0.68, hillTop * 0.86, 0.62, 9, pal.terrace, [0.94, 1, 0.8, 0.62, 0.5]),
    ];

    // Ba hàng sóng vảy cá chạy ngược chiều nhau như sân khấu rối
    waveRows = pal.waves.map((colors, row) => {
      const r = (62 + row * 20) * u;
      const period = r * 2;
      const top = horizon + (h - horizon) * [0.2, 0.46, 0.74][row];
      const height = h - top + 80 * u;
      const piece = sheet(-period * 1.5, top - r, w + period * 3, height + r, 0.6 + row * 0.32, (ctx) => {
        const columns = Math.ceil((w + period * 3) / period) + 1;
        const rowPath = new Path2D();
        rowPath.moveTo(0, height + r);
        for (let i = 0; i < columns; i += 1) rowPath.arc(i * period + r, r, r, Math.PI, TAU);
        rowPath.lineTo(columns * period, height + r);
        rowPath.closePath();
        cut(ctx, rowPath, vertical(ctx, 0, height * 0.8, colors), 1, 0.6);
        for (let i = 0; i < columns; i += 1) {
          for (const [k, tone] of [
            [0.76, 0.35],
            [0.52, 0.7],
            [0.28, 0.1],
          ]) {
            const arc = new Path2D();
            arc.arc(i * period + r, r * 1.06, r * k, Math.PI, TAU);
            arc.closePath();
            cut(ctx, arc, k === 0.28 ? pal.foam : mix(colors[0], colors[1], tone), 0.22, 0.5);
          }
        }
      });
      return { ...piece, period, speed: (row % 2 === 0 ? 1 : -1) * (13 + row * 5), phase: row * 1.7 };
    });

    // Sóng cuộn hai bên
    const curlSize = Math.min(175 * u, w * 0.13);
    curls = [];
    for (const side of [1, -1]) {
      for (const [x, y, k, depth, tone] of [
        [0.27, 0.12, 0.8, 0.85, 0],
        [0.17, 0.36, 1.1, 1.15, 1],
      ]) {
        const s = curlSize * k;
        const cx = Math.min(w * x, w * 0.5 - s * 1.6);
        const cy = horizon + (h - horizon) * y;
        const piece = sheet(-s * 1.55, -s * 0.72, s * 3, s * 1.85, depth, (ctx) => {
          ctx.translate(s * 1.55, s * 0.72);
          curl(ctx, s, pal.waves[tone]);
        });
        curls.push({ ...piece, x: piece.x + cx, y: piece.y + cy, side, phase: next() * TAU });
      }
    }

    // Sen và lá sen cận cảnh ở hai góc dưới
    const bloomSize = Math.min(w * 0.42, 620 * u);
    const cluster = (depth: number, paint: (ctx: Ctx, k: number) => void) => {
      const height = 520 * u;
      const k = bloomSize / 620;
      const piece = sheet(-70 * u, h - height, bloomSize + 90 * u, height + 60 * u, depth, (ctx) => {
        ctx.translate(70 * u, height);
        paint(ctx, k);
      });
      return [1, -1].map((side) => ({ ...piece, side, phase: next() * TAU, sway: 0.006 + depth * 0.004 }));
    };
    const at = (ctx: Ctx, x: number, y: number, rot: number, paint: () => void) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      paint();
      ctx.restore();
    };
    blooms = [
      ...cluster(1.25, (ctx, k) => {
        stem(ctx, [[330 * k, 40 * u], [350 * k, -120 * k], [338 * k, -250 * k]], 9 * k);
        stem(ctx, [[60 * k, 40 * u], [40 * k, -180 * k], [66 * k, -330 * k]], 10 * k);
        at(ctx, 250 * k, -96 * k, -0.06, () => leaf(ctx, 170 * k, 62 * k, 0.35));
        at(ctx, 338 * k, -240 * k, 0.1, () => lotusBud(ctx, 112 * k));
        at(ctx, 66 * k, -318 * k, -0.05, () => lotus(ctx, 126 * k));
      }),
      ...cluster(1.6, (ctx, k) => {
        at(ctx, 20 * k, -104 * k, 0.12, () => leaf(ctx, 215 * k, 96 * k, 0.75));
        at(ctx, 430 * k, -26 * k, -0.05, () => leaf(ctx, 160 * k, 54 * k, 0.9));
        stem(ctx, [[215 * k, 60 * u], [204 * k, -40 * k], [208 * k, -96 * k]], 12 * k);
        at(ctx, 208 * k, -74 * k, 0.05, () => lotus(ctx, 178 * k));
      }),
    ];

    // Đôi chim giấy bay qua vầng tròn
    const wingSize = 150 * u;
    wing = sheet(-wingSize * 0.5, -wingSize, wingSize, wingSize, 0, (ctx) => {
      ctx.translate(wingSize * 0.5, wingSize);
      const path = new Path2D();
      path.moveTo(-wingSize * 0.16, 0);
      path.bezierCurveTo(-wingSize * 0.2, -wingSize * 0.4, -wingSize * 0.44, -wingSize * 0.72, -wingSize * 0.42, -wingSize * 0.94);
      path.bezierCurveTo(-wingSize * 0.1, -wingSize * 0.8, wingSize * 0.18, -wingSize * 0.42, wingSize * 0.2, 0);
      path.closePath();
      cut(ctx, path, pal.bird, 0.4, 0.8);
      ctx.clip(path);
      ctx.strokeStyle = `rgba(${pal.shadow},0.16)`;
      ctx.lineWidth = 2 * u;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo((-0.1 + i * 0.08) * wingSize, 0);
        ctx.quadraticCurveTo((-0.14 + i * 0.05) * wingSize, -wingSize * 0.4, (-0.4 + i * 0.1) * wingSize, (-0.86 + i * 0.12) * wingSize);
        ctx.stroke();
      }
    }, 24 * u);
    body = sheet(-wingSize, -wingSize * 0.4, wingSize * 2, wingSize * 0.8, 0, (ctx) => {
      ctx.translate(wingSize, wingSize * 0.4);
      const path = new Path2D();
      const s = wingSize;
      path.moveTo(s * 0.86, -s * 0.12);
      path.lineTo(s * 0.62, -s * 0.17);
      path.bezierCurveTo(s * 0.44, -s * 0.2, s * 0.32, -s * 0.06, s * 0.14, -s * 0.06);
      path.bezierCurveTo(-s * 0.12, -s * 0.08, -s * 0.3, -s * 0.02, -s * 0.92, -s * 0.18);
      path.lineTo(-s * 0.58, s * 0.02);
      path.lineTo(-s * 0.88, s * 0.14);
      path.bezierCurveTo(-s * 0.4, s * 0.14, -s * 0.05, s * 0.24, s * 0.24, s * 0.12);
      path.bezierCurveTo(s * 0.44, s * 0.06, s * 0.52, -s * 0.06, s * 0.64, -s * 0.09);
      path.closePath();
      cut(ctx, path, pal.bird, 0.4, 0.8);
    }, 24 * u);
    birds = [
      { x: -0.74, y: -0.42, size: 0.92, phase: 0, dir: 1 },
      { x: 0.8, y: -0.56, size: 0.7, phase: 1.8, dir: -1 },
    ];

    glints = Array.from({ length: Math.min(120, Math.round(w / (17 * u))) }, () => ({
      x: next(),
      y: next(),
      len: between(40, 170) * u,
      phase: next() * TAU,
      speed: between(0.5, 1.3),
    }));
  };

  const makeDrift = (start: boolean) => ({
    x: rand(-0.05, 1.05) * w,
    y: start ? random() * h : -30 * u,
    size: rand(9, 20) * u,
    vx: rand(-26, 10) * u,
    vy: rand(34, 74) * u,
    rot: random() * TAU,
    spin: rand(-1, 1),
    flip: rand(0.7, 1.8),
    phase: random() * TAU,
    color: pal.drift[Math.floor(random() * pal.drift.length)],
  });

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      // Khung nhỏ vẽ gấp đôi cho nét; màn lớn vẽ đúng cỡ để không tốn bộ nhớ
      scale = Math.max(1, Math.min(2, 2560 / w));
      glow ??= glowSprite(pal.glow, 256);
      dustSprite ??= glowSprite(pal.dust);
      build();
      drift = Array.from({ length: Math.min(60, Math.round((w * h) / (52000 * u * u))) }, () => makeDrift(true));
      dust = Array.from({ length: Math.min(150, Math.round((w * h) / (22000 * u * u))) }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(1, 3) * u,
        vy: rand(6, 22) * u,
        phase: random() * TAU,
        tw: rand(0.8, 2.4),
      }));
    },
    draw(ctx, t, dt) {
      if (!sky || !glow || !dustSprite || !wing || !body) return;
      // Máy quay lướt rất chậm: lớp càng gần càng dịch nhiều
      const camX = Math.sin(t * 0.17) * 26 * u;
      const camY = Math.sin(t * 0.13 + 1) * 9 * u;
      const put = (s: Sheet, dx = 0, dy = 0) => ctx.drawImage(s.canvas, s.x + dx + camX * s.depth, s.y + dy + camY * s.depth, s.w, s.h);
      /** Vẽ mảnh ở mép trái, hoặc soi gương sang mép phải */
      const putSide = (s: Sheet & { side: number }, dx: number, dy: number, angle: number, px: number, py: number) => {
        ctx.save();
        ctx.translate(camX * s.depth, camY * s.depth);
        if (s.side < 0) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        ctx.translate(px + dx, py + dy);
        ctx.rotate(angle);
        ctx.drawImage(s.canvas, s.x - px, s.y - py, s.w, s.h);
        ctx.restore();
      };

      ctx.drawImage(sky, 0, 0, w, h);
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.5);
      rings.forEach((ring, i) => {
        const k = 1 + 0.012 * Math.sin(t * 0.45 - i * 0.6);
        const cx = w / 2 + camX * ring.depth;
        const cy = sunY + camY * ring.depth;
        ctx.drawImage(ring.canvas, cx - (ring.w * k) / 2, cy - (ring.h * k) / 2, ring.w * k, ring.h * k);
      });
      const halo = (rings[0]?.w ?? 0) * 0.62;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.16 + 0.07 * pulse;
      ctx.drawImage(glow, w / 2 - halo, sunY - halo, halo * 2, halo * 2);
      ctx.restore();

      for (const c of clouds.slice(0, 2)) put(c, Math.sin(t * c.speed + c.phase) * 34 * u, Math.sin(t * 0.3 + c.phase) * 5 * u);

      for (const s of hills.slice(0, 4)) putSide(s, 0, 0, 0, 0, 0);
      for (const c of clouds.slice(2)) put(c, Math.sin(t * c.speed + c.phase) * 40 * u, Math.sin(t * 0.26 + c.phase) * 5 * u);
      for (const s of hills.slice(4)) putSide(s, 0, 0, 0, 0, 0);

      // Mặt nước và vệt sáng của vầng tròn
      const water = ctx.createLinearGradient(0, horizon, 0, h);
      water.addColorStop(0, pal.water[0]);
      water.addColorStop(1, pal.water[1]);
      ctx.fillStyle = water;
      ctx.fillRect(0, horizon + camY * 0.4, w, h - horizon + 20 * u);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.34 + 0.1 * pulse;
      ctx.drawImage(glow, w / 2 - halo * 0.9, horizon - h * 0.05, halo * 1.8, h * 0.3);
      ctx.strokeStyle = pal.foam;
      ctx.lineCap = "round";
      ctx.lineWidth = 2 * u;
      for (const g of glints) {
        const x = g.x * w + Math.sin(t * 0.3 + g.phase) * 14 * u;
        const near = 1 - Math.min(1, Math.abs(x - w / 2) / Math.max(1, halo));
        const y = horizon + (h - horizon) * g.y * 0.5 + 6 * u;
        ctx.globalAlpha = (0.08 + 0.5 * near) * (0.5 + 0.5 * Math.sin(t * g.speed + g.phase));
        ctx.beginPath();
        ctx.moveTo(x - g.len / 2, y);
        ctx.quadraticCurveTo(x, y - 3 * u, x + g.len / 2, y);
        ctx.stroke();
      }
      ctx.restore();

      // Cánh hoa góc trên: xoè nhẹ như đang thở, lớp trước lệch nhịp lớp sau
      for (const f of fans) putSide(f, 0, 0, 0.018 * Math.sin(t * 0.42 + f.tier * 0.9), 0, 0);

      // Chim lượn quanh vầng tròn, cánh vỗ chậm
      for (const bird of birds) {
        const radius = (rings[1]?.w ?? 0) / 2;
        const x = w / 2 + bird.x * radius + Math.sin(t * 0.22 + bird.phase) * 60 * u;
        const y = sunY + bird.y * radius + Math.sin(t * 0.5 + bird.phase) * 18 * u;
        const flap = Math.sin(t * 2.1 + bird.phase);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(bird.dir * bird.size, bird.size);
        ctx.rotate(-0.16 + 0.05 * Math.sin(t * 0.5 + bird.phase));
        for (const [far, lift] of [
          [true, 0.62 + 0.3 * flap],
          [false, 0.78 + 0.34 * flap],
        ] as Array<[boolean, number]>) {
          if (!far) ctx.drawImage(body.canvas, body.x, body.y, body.w, body.h);
          ctx.save();
          ctx.translate(far ? 14 * u : 0, 0);
          ctx.scale(1, lift);
          ctx.globalAlpha = far ? 0.82 : 1;
          ctx.drawImage(wing.canvas, wing.x, wing.y, wing.w, wing.h);
          ctx.restore();
        }
        ctx.restore();
      }

      waveRows.forEach((row, i) => {
        const run = (((t * row.speed * u) % row.period) + row.period) % row.period;
        put(row, run - row.period * 0.5, Math.sin(t * 0.8 + row.phase) * 7 * u);
        // Sóng cuộn nằm xen giữa các hàng
        for (const c of curls) {
          if ((c.depth > 1 ? 1 : 0) !== i) continue;
          putSide(c, Math.sin(t * 0.7 + c.phase) * 16 * u, Math.sin(t * 0.9 + c.phase) * 9 * u, 0.045 * Math.sin(t * 0.9 + c.phase), c.x + c.w / 2, c.y + c.h);
        }
      });
      for (const b of blooms) putSide(b, 0, Math.sin(t * 0.6 + b.phase) * 4 * u, b.sway * Math.sin(t * 0.55 + b.phase), 0, h);

      for (const p of drift) {
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        p.rot += p.spin * dt;
        if (p.y > h + 40 * u) Object.assign(p, makeDrift(false));
        const s = p.size;
        ctx.save();
        ctx.translate(p.x + Math.sin(t * 0.8 + p.phase) * 26 * u, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * p.flip + p.phase)));
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s);
        ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const d of dust) {
        d.y -= d.vy * dt;
        if (d.y < -10 * u) {
          d.y = h + 10 * u;
          d.x = random() * w;
        }
        ctx.globalAlpha = 0.7 * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * d.tw + d.phase)));
        ctx.drawImage(dustSprite, d.x - d.r * 3, d.y - d.r * 3, d.r * 6, d.r * 6);
      }
      ctx.restore();
    },
  };
};
