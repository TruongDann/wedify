import { TAU, glowSprite, rand, random, type Scene } from "./sceneKit";

// Bốn cảnh truyền thống cho lễ dạm ngõ, đám hỏi: song hỷ, hoa sen, hoa đào, đèn lồng.
// Giữa khung luôn để thoáng cho chữ; hoạ tiết nằm ở mép và góc.

type Ctx = CanvasRenderingContext2D;

const unit = (w: number, h: number) => Math.min(w, h) / 1080;

const layer = (width: number, height: number, scale: number, paint: (ctx: Ctx) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width * scale));
  canvas.height = Math.max(1, Math.ceil(height * scale));
  const ctx = canvas.getContext("2d") as Ctx;
  ctx.scale(scale, scale);
  paint(ctx);
  return canvas;
};

/** Hoạ tiết vẽ sẵn ở độ nét gấp đôi (khung nhỏ hơn nữa thì vẫn đủ nét cho màn 4K) */
const LAYER_SCALE = 2;

interface Mote {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  tw: number;
}

/** Bụi sáng bay lên chậm, lấp lánh */
const makeMotes = (count: number, w: number, h: number, u: number, size: [number, number], speed: [number, number]): Mote[] =>
  Array.from({ length: count }, () => ({
    x: random() * w,
    y: random() * h,
    r: rand(size[0], size[1]) * u,
    vy: rand(speed[0], speed[1]) * u,
    phase: random() * TAU,
    tw: rand(0.8, 2.4),
  }));

const drawMotes = (ctx: Ctx, motes: Mote[], sprite: HTMLCanvasElement, w: number, h: number, t: number, dt: number, alpha = 1) => {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const m of motes) {
    m.y -= m.vy * dt;
    if (m.y < -m.r * 3) {
      m.y = h + m.r * 3;
      m.x = random() * w;
    }
    ctx.globalAlpha = alpha * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * m.tw + m.phase)));
    ctx.drawImage(sprite, m.x + Math.sin(t * 0.5 + m.phase) * m.r * 4 - m.r * 3, m.y - m.r * 3, m.r * 6, m.r * 6);
  }
  ctx.restore();
};

/* ---------------------------------------------------------------------- */
/* Song hỷ                                                                  */
/* ---------------------------------------------------------------------- */

/** Đường nét chữ song hỷ trong khung 22 × 20, gốc ở giữa chữ */
const doubleHappiness = (ctx: Ctx, size: number, weight = 1.35) => {
  const k = size / 20;
  ctx.save();
  ctx.scale(k, k);
  ctx.translate(-11, -10);
  ctx.lineWidth = weight;
  ctx.lineCap = "butt";
  ctx.lineJoin = "miter";
  ctx.beginPath();
  // Hai nét ngang dài nối liền hai chữ hỷ
  for (const y of [2.6, 12.6]) {
    ctx.moveTo(0, y);
    ctx.lineTo(22, y);
  }
  for (const x of [0.6, 11.4]) {
    ctx.moveTo(x + 5, 0);
    ctx.lineTo(x + 5, 5.2);
    ctx.moveTo(x + 1.4, 5.2);
    ctx.lineTo(x + 8.6, 5.2);
    ctx.rect(x + 2, 7, 6, 2.6);
    ctx.moveTo(x + 3, 10.3);
    ctx.lineTo(x + 3.7, 12.2);
    ctx.moveTo(x + 7, 10.3);
    ctx.lineTo(x + 6.3, 12.2);
    ctx.rect(x + 1.6, 14.7, 6.8, 4.4);
  }
  ctx.stroke();
  ctx.restore();
};

const goldGradient = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number) => {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#f9e3a8");
  g.addColorStop(0.35, "#d9a441");
  g.addColorStop(0.6, "#fbe9b9");
  g.addColorStop(1, "#b97f25");
  return g;
};

/** Hồi văn ở một góc khung: nét gấp khúc vuông như khung gỗ chạm */
const cornerFret = (ctx: Ctx, s: number) => {
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.lineTo(0, 0);
  ctx.lineTo(s, 0);
  ctx.moveTo(s * 0.14, s * 0.78);
  ctx.lineTo(s * 0.14, s * 0.14);
  ctx.lineTo(s * 0.78, s * 0.14);
  ctx.lineTo(s * 0.78, s * 0.4);
  ctx.lineTo(s * 0.4, s * 0.4);
  ctx.lineTo(s * 0.4, s * 0.78);
  ctx.lineTo(s * 0.14, s * 0.78);
  ctx.moveTo(s * 0.27, s * 0.62);
  ctx.lineTo(s * 0.27, s * 0.27);
  ctx.lineTo(s * 0.62, s * 0.27);
  ctx.stroke();
};

/** Nền đỏ son hoa văn vảy mây, khung hồi văn vàng, chữ song hỷ sáng nhẹ phía sau, hai bùa hỷ có tua đung đưa. */
export const songhyScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let backdrop: HTMLCanvasElement | null = null;
  let sprite: HTMLCanvasElement | null = null;
  let motes: Mote[] = [];

  const paintBackdrop = (ctx: Ctx) => {
    const bg = ctx.createRadialGradient(w / 2, h * 0.48, 0, w / 2, h * 0.48, Math.hypot(w, h) * 0.55);
    bg.addColorStop(0, "#b3182a");
    bg.addColorStop(0.55, "#8a0f1f");
    bg.addColorStop(1, "#4d0610");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Vảy mây: các cung tròn đồng tâm xếp so le
    ctx.strokeStyle = "rgba(255,205,120,0.075)";
    ctx.lineWidth = 1.4 * u;
    const r = 54 * u;
    for (let row = 0, y = 0; y < h + r * 2; row += 1, y += r * 0.5) {
      for (let x = (row % 2) * r - r; x < w + r * 2; x += r * 2) {
        for (const k of [1, 0.72, 0.44]) {
          ctx.beginPath();
          ctx.arc(x, y, r * k, Math.PI, TAU);
          ctx.stroke();
        }
      }
    }
    // Khung đôi và bốn góc hồi văn
    const m = 34 * u;
    ctx.strokeStyle = goldGradient(ctx, 0, 0, w, h);
    ctx.lineWidth = 3 * u;
    const corner = 118 * u;
    ctx.beginPath();
    for (const y of [m, h - m]) {
      ctx.moveTo(m + corner, y);
      ctx.lineTo(w - m - corner, y);
    }
    for (const x of [m, w - m]) {
      ctx.moveTo(x, m + corner);
      ctx.lineTo(x, h - m - corner);
    }
    ctx.stroke();
    ctx.lineWidth = 1.2 * u;
    const inner = m + 13 * u;
    ctx.beginPath();
    for (const y of [inner, h - inner]) {
      ctx.moveTo(m + corner, y);
      ctx.lineTo(w - m - corner, y);
    }
    for (const x of [inner, w - inner]) {
      ctx.moveTo(x, m + corner);
      ctx.lineTo(x, h - m - corner);
    }
    ctx.stroke();
    ctx.lineWidth = 3 * u;
    for (const [x, y, sx, sy] of [
      [m, m, 1, 1],
      [w - m, m, -1, 1],
      [m, h - m, 1, -1],
      [w - m, h - m, -1, -1],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sx, sy);
      cornerFret(ctx, corner);
      ctx.restore();
    }
  };

  /** Bùa hỷ treo: dây, vòng tròn vàng có chữ song hỷ, nút thắt và tua */
  const charm = (ctx: Ctx, x: number, length: number, angle: number) => {
    const r = 62 * u;
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(angle);
    const gold = goldGradient(ctx, -r, length, r, length + r * 2);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(0, -20 * u);
    ctx.lineTo(0, length);
    ctx.stroke();
    ctx.translate(0, length + r);
    ctx.fillStyle = "#7c0c1a";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 5 * u;
    ctx.stroke();
    ctx.lineWidth = 1.4 * u;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, TAU);
    ctx.stroke();
    doubleHappiness(ctx, r * 1.02);
    // Nút thắt và tua, tua đong đưa thêm một chút so với bùa
    ctx.translate(0, r);
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(0, 12 * u, 9 * u, 0, TAU);
    ctx.fill();
    ctx.rotate(angle * 0.9);
    ctx.fillRect(-8 * u, 20 * u, 16 * u, 12 * u);
    ctx.lineWidth = 1.7 * u;
    ctx.strokeStyle = "#d8263a";
    for (let i = -5; i <= 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 1.4 * u, 32 * u);
      ctx.quadraticCurveTo(i * 2.4 * u, 80 * u, i * 2.7 * u + angle * 120 * u, 132 * u);
      ctx.stroke();
    }
    ctx.restore();
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = unit(w, h);
      sprite ??= glowSprite("255,214,130");
      const scale = Math.min(LAYER_SCALE, 3840 / w);
      backdrop = layer(w, h, scale, paintBackdrop);
      motes = makeMotes(Math.min(260, Math.round((w * h) / (17000 * u * u))), w, h, u, [0.9, 3], [12, 40]);
    },
    draw(ctx, t, dt) {
      if (!backdrop || !sprite) return;
      ctx.drawImage(backdrop, 0, 0, w, h);
      // Chữ song hỷ lớn, mờ, sáng lên dịu xuống theo nhịp thở
      const breathe = 0.5 + 0.5 * Math.sin(t * 0.6);
      ctx.save();
      ctx.globalAlpha = 0.1 + 0.05 * breathe;
      ctx.translate(w / 2, h * 0.5);
      ctx.strokeStyle = "#f0b65a";
      doubleHappiness(ctx, h * 0.72, 0.85);
      ctx.restore();
      drawMotes(ctx, motes, sprite, w, h, t, dt);
      charm(ctx, w * 0.105, h * 0.12, Math.sin(t * 0.9) * 0.05);
      charm(ctx, w * 0.895, h * 0.12, Math.sin(t * 0.9 + 0.7) * 0.05);
    },
  };
};

/* ---------------------------------------------------------------------- */
/* Hoa sen                                                                  */
/* ---------------------------------------------------------------------- */

/** Một cánh sen nhọn đầu, gốc ở (0,0), mọc lên trên */
const lotusPetal = (ctx: Ctx, length: number, width: number, tip: string, base: string) => {
  const g = ctx.createLinearGradient(0, 0, 0, -length);
  g.addColorStop(0, base);
  g.addColorStop(0.55, tip);
  g.addColorStop(1, "#e0628a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-width * 1.05, -length * 0.3, -width * 0.72, -length * 0.8, 0, -length);
  ctx.bezierCurveTo(width * 0.72, -length * 0.8, width * 1.05, -length * 0.3, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(196,72,116,0.28)";
  ctx.lineWidth = length * 0.007;
  ctx.stroke();
  // Gân cánh
  ctx.beginPath();
  for (const k of [-0.36, 0, 0.36]) {
    ctx.moveTo(k * width * 0.4, -length * 0.16);
    ctx.quadraticCurveTo(k * width * 1.35, -length * 0.5, k * width * 0.35, -length * 0.86);
  }
  ctx.strokeStyle = "rgba(208,84,128,0.2)";
  ctx.stroke();
};

/** Bông sen nở nhìn ngang; `open` 0.6 (nụ) – 1 (nở rộng) */
const lotusFlower = (ctx: Ctx, size: number, open: number) => {
  const ring = (count: number, spread: number, length: number, width: number, tip: string, base: string) => {
    for (let i = 0; i < count; i += 1) {
      // Vẽ từ ngoài vào giữa để cánh giữa nằm trên
      const order = i % 2 === 0 ? i / 2 : count - 1 - (i - 1) / 2;
      const angle = count === 1 ? 0 : (order / (count - 1) - 0.5) * 2 * spread;
      ctx.save();
      ctx.rotate(angle);
      lotusPetal(ctx, length * (1 - Math.abs(angle) * 0.1), width, tip, base);
      ctx.restore();
    }
  };
  ring(8, 1.28 * open, size * 0.98, size * 0.25, "#f29bb8", "#fbd9e3");
  ring(7, 0.92 * open, size, size * 0.27, "#f6b0c8", "#fde6ec");
  ctx.fillStyle = "#f3c95b";
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.36, size * 0.17, size * 0.085, 0, 0, TAU);
  ctx.fill();
  ring(5, 0.95 * open, size * 0.7, size * 0.28, "#f9c5d6", "#fff3f5");
};

/** Lá sen nhìn nghiêng: mép lượn, gân toả từ tâm */
const lotusLeaf = (ctx: Ctx, rx: number, ry: number, dark: string, light: string) => {
  const g = ctx.createRadialGradient(-rx * 0.2, -ry * 0.3, 0, 0, 0, rx);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i <= 60; i += 1) {
    const a = (i / 60) * TAU;
    const wave = 1 + 0.035 * Math.sin(a * 9);
    const x = Math.cos(a) * rx * wave;
    const y = Math.sin(a) * ry * wave;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.fill();
  ctx.strokeStyle = "rgba(190,235,205,0.2)";
  ctx.lineWidth = rx * 0.008;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * TAU;
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * rx * 0.5, Math.sin(a) * ry * 0.5 - ry * 0.06, Math.cos(a) * rx * 0.94, Math.sin(a) * ry * 0.94);
  }
  ctx.stroke();
};

/** Đầm sen đêm trăng: trăng mờ sau chữ, mặt nước lăn tăn, sen và lá ở hai góc dưới, đốm sáng bay lên. */
export const lotusScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let moon: HTMLCanvasElement | null = null;
  let sprite: HTMLCanvasElement | null = null;
  let cluster: HTMLCanvasElement | null = null;
  let clusterSize = { w: 1, h: 1 };
  let motes: Mote[] = [];
  let ripples: Array<{ x: number; y: number; len: number; phase: number; speed: number }> = [];

  /** Cụm sen góc trái dưới (góc phải lật gương); gốc toạ độ ở góc dưới trái của cụm */
  const paintCluster = (ctx: Ctx) => {
    const at = (x: number, y: number, paint: () => void, rotate = 0) => {
      ctx.save();
      ctx.translate(x * u, clusterSize.h - y * u);
      ctx.rotate(rotate);
      paint();
      ctx.restore();
    };
    const stem = (x0: number, y0: number, x1: number, y1: number, bend: number) => {
      ctx.strokeStyle = "#2c6b52";
      ctx.lineWidth = 8 * u;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0 * u, clusterSize.h - y0 * u);
      ctx.quadraticCurveTo((x0 + bend) * u, clusterSize.h - ((y0 + y1) / 2) * u, x1 * u, clusterSize.h - y1 * u);
      ctx.stroke();
    };
    at(430, 70, () => lotusLeaf(ctx, 190 * u, 46 * u, "#0f4038", "#2b7a5c"));
    stem(120, 0, 70, 330, -26);
    at(70, 338, () => lotusLeaf(ctx, 180 * u, 62 * u, "#124a3d", "#348a66"), -0.12);
    stem(230, 0, 262, 236, 22);
    at(262, 232, () => lotusFlower(ctx, 172 * u, 1), 0.06);
    stem(395, 0, 432, 168, 14);
    at(432, 160, () => lotusFlower(ctx, 96 * u, 0.42), 0.1);
    at(150, 60, () => lotusLeaf(ctx, 215 * u, 58 * u, "#0d3a33", "#2f8161"));
    at(96, 96, () => lotusFlower(ctx, 128 * u, 0.86), -0.12);
    at(560, 34, () => lotusLeaf(ctx, 120 * u, 28 * u, "#0d3a33", "#256b52"));
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = unit(w, h);
      moon ??= glowSprite("255,232,205", 256);
      sprite ??= glowSprite("255,226,160");
      clusterSize = { w: 720 * u, h: 450 * u };
      cluster = layer(clusterSize.w, clusterSize.h, LAYER_SCALE, paintCluster);
      motes = makeMotes(Math.min(130, Math.round((w * h) / (30000 * u * u))), w, h, u, [1.2, 3.6], [8, 26]);
      ripples = Array.from({ length: Math.min(150, Math.round(w / (14 * u))) }, () => {
        const depth = random();
        return {
          x: random() * w,
          y: h * (0.77 + 0.23 * depth),
          len: rand(40, 150) * u * (0.4 + depth),
          phase: random() * TAU,
          speed: rand(0.5, 1.3),
        };
      });
    },
    draw(ctx, t, dt) {
      if (!moon || !sprite || !cluster) return;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0a2530");
      sky.addColorStop(0.5, "#14444a");
      sky.addColorStop(0.77, "#2a6560");
      sky.addColorStop(0.775, "#123f43");
      sky.addColorStop(1, "#08262c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.35);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.24 + 0.05 * pulse;
      ctx.drawImage(moon, w / 2 - h * 0.85, h * 0.4 - h * 0.85, h * 1.7, h * 1.7);
      // Bóng trăng trên mặt nước
      ctx.globalAlpha = 0.2;
      ctx.drawImage(moon, w / 2 - h * 0.6, h * 0.78, h * 1.2, h * 0.3);
      ctx.strokeStyle = "#cdeee0";
      ctx.lineCap = "round";
      for (const r of ripples) {
        const near = 1 - Math.min(1, Math.abs(r.x - w / 2) / (w * 0.5));
        ctx.globalAlpha = (0.05 + 0.22 * near) * (0.5 + 0.5 * Math.sin(t * r.speed + r.phase));
        ctx.lineWidth = 1.6 * u;
        const x = r.x + Math.sin(t * 0.3 + r.phase) * 12 * u;
        ctx.beginPath();
        ctx.moveTo(x - r.len / 2, r.y);
        ctx.quadraticCurveTo(x, r.y - 3 * u, x + r.len / 2, r.y);
        ctx.stroke();
      }
      ctx.restore();
      const sway = Math.sin(t * 0.55) * 0.012;
      for (const side of [1, -1]) {
        ctx.save();
        ctx.translate(side > 0 ? 0 : w, h + 6 * u);
        ctx.scale(side, 1);
        // Nghiêng nhẹ quanh gốc như có gió, không để hở mép dưới
        ctx.transform(1, 0, -(sway + side * 0.004), 1, 0, 0);
        ctx.drawImage(cluster, -24 * u, -clusterSize.h, clusterSize.w, clusterSize.h);
        ctx.restore();
      }
      drawMotes(ctx, motes, sprite, w, h, t, dt, 0.8);
    },
  };
};

/* ---------------------------------------------------------------------- */
/* Hoa đào                                                                  */
/* ---------------------------------------------------------------------- */

const blossom = (ctx: Ctx, r: number, tone: number) => {
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate((i / 5) * TAU);
    const g = ctx.createRadialGradient(0, 0, 0, 0, -r * 0.6, r);
    g.addColorStop(0, tone > 0.5 ? "#e2557f" : "#ea6f93");
    g.addColorStop(0.5, tone > 0.5 ? "#f393b0" : "#f7a9c0");
    g.addColorStop(1, tone > 0.5 ? "#fac3d3" : "#fddbe4");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.78, -r * 0.3, -r * 0.6, -r * 1.08, -r * 0.08, -r * 0.98);
    ctx.lineTo(0, -r * 0.88);
    ctx.lineTo(r * 0.08, -r * 0.98);
    ctx.bezierCurveTo(r * 0.6, -r * 1.08, r * 0.78, -r * 0.3, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = "#c23a63";
  ctx.fillStyle = "#f6cf5e";
  ctx.lineWidth = r * 0.035;
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * TAU + 0.2;
    const len = r * (0.34 + 0.12 * ((i * 7) % 3));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(Math.cos(a) * len, Math.sin(a) * len, r * 0.05, 0, TAU);
    ctx.fill();
  }
};

/** Nền giấy hồng kem, cành đào vươn vào từ hai góc trên, cánh đào bay chéo theo gió. */
export const peachScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let branches: Array<{ canvas: HTMLCanvasElement; width: number; height: number; flip: boolean; phase: number }> = [];
  let petals: Array<{ x: number; y: number; size: number; vx: number; vy: number; rot: number; spin: number; flip: number; phase: number; color: string }> = [];
  let glow: HTMLCanvasElement | null = null;
  const colors = ["#f394b1", "#f7aec4", "#ee7c9e", "#fbcdd9"];

  const paintBranch = (ctx: Ctx) => {
    const flowers: Array<{ x: number; y: number; r: number; rot: number; tone: number }> = [];
    /** Hoa chỉ nở trong tam giác góc trên: giữa khung và hàng tên phải thoáng */
    const inside = (x: number, y: number) => x < 760 * u && y < (400 - (x / u) * 0.36) * u;
    /** Cành gãy khúc như cành đào thật: mỗi đốt đổi hướng, mọc nhánh con so le */
    const grow = (x: number, y: number, angle: number, length: number, width: number, depth: number, side: number) => {
      const joints = depth === 0 ? 7 : 4;
      let turn = side;
      for (let i = 0; i < joints; i += 1) {
        const step = (length / joints) * rand(0.8, 1.2);
        const bent = angle + turn * rand(0.08, 0.3);
        const nx = x + Math.cos(bent) * step;
        const ny = y + Math.sin(bent) * step;
        if (!inside(nx, ny)) return;
        const taper = 1 - (i / joints) * 0.75;
        ctx.strokeStyle = "#5b3a33";
        ctx.lineWidth = width * taper;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo((x + nx) / 2 + rand(-4, 4) * u, (y + ny) / 2 + rand(-4, 4) * u, nx, ny);
        ctx.stroke();
        ctx.strokeStyle = "rgba(150,104,88,0.55)";
        ctx.lineWidth = width * taper * 0.28;
        ctx.beginPath();
        ctx.moveTo(x, y - width * taper * 0.2);
        ctx.lineTo(nx, ny - width * taper * 0.2);
        ctx.stroke();
        x = nx;
        y = ny;
        turn = -turn;
        if (depth < 2 && i > 0) grow(x, y, angle + turn * rand(0.5, 0.95), length * rand(0.32, 0.46), width * taper * 0.55, depth + 1, turn);
        if (depth > 0 || i > 1) {
          const count = depth === 2 && random() < 0.5 ? 2 : 1;
          for (let k = 0; k < count; k += 1) {
            flowers.push({ x: x + rand(-14, 14) * u, y: y + rand(-14, 14) * u, r: rand(15, 29) * u, rot: random() * TAU, tone: random() });
          }
        }
      }
    };
    grow(-10 * u, 60 * u, 0.16, 640 * u, 22 * u, 0, 1);
    grow(-10 * u, 190 * u, 0.42, 300 * u, 15 * u, 1, -1);
    for (const f of flowers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      // Bông nhỏ là nụ
      if (f.r < 18 * u) {
        ctx.fillStyle = "#e2557f";
        ctx.beginPath();
        ctx.ellipse(0, 0, f.r * 0.42, f.r * 0.55, 0, 0, TAU);
        ctx.fill();
      } else blossom(ctx, f.r, f.tone);
      ctx.restore();
    }
  };

  const makePetal = (start: boolean) => ({
    x: rand(-0.1, 1.05) * w,
    y: start ? random() * h : -30 * u,
    size: rand(8, 17) * u,
    vx: rand(-34, -10) * u,
    vy: rand(38, 82) * u,
    rot: random() * TAU,
    spin: rand(-1.1, 1.1),
    flip: rand(0.7, 1.8),
    phase: random() * TAU,
    color: colors[Math.floor(random() * colors.length)],
  });

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = unit(w, h);
      glow ??= glowSprite("255,255,255", 256);
      const size = { width: 860 * u, height: 620 * u };
      branches = [false, true].map((flip, i) => ({ canvas: layer(size.width, size.height, LAYER_SCALE, paintBranch), ...size, flip, phase: i * 1.3 }));
      petals = Array.from({ length: Math.min(110, Math.round((w * h) / (34000 * u * u))) }, () => makePetal(true));
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#fbdfe2");
      bg.addColorStop(0.55, "#fff1ea");
      bg.addColorStop(1, "#f9d5d6");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (glow) {
        ctx.globalAlpha = 0.75 + 0.1 * Math.sin(t * 0.4);
        ctx.drawImage(glow, w / 2 - h * 0.95, h * 0.52 - h * 0.7, h * 1.9, h * 1.4);
        ctx.globalAlpha = 1;
      }
      for (const b of branches) {
        ctx.save();
        if (b.flip) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        ctx.rotate(Math.sin(t * 0.6 + b.phase) * 0.012);
        ctx.drawImage(b.canvas, -14 * u, -34 * u, b.width, b.height);
        ctx.restore();
      }
      for (const p of petals) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        if (p.y > h + 30 * u) Object.assign(p, makePetal(false));
        const s = p.size;
        ctx.save();
        ctx.translate(p.x + Math.sin(t * 0.8 + p.phase) * 26 * u, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * p.flip + p.phase)));
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.95, -s * 0.5, s * 0.7, s * 0.75, 0, s);
        ctx.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.95, -s * 0.5, 0, -s);
        ctx.fill();
        ctx.restore();
      }
    },
  };
};

/* ---------------------------------------------------------------------- */
/* Đèn lồng                                                                 */
/* ---------------------------------------------------------------------- */

const LANTERN_TINTS = [
  { mid: "#ff8a4c", edge: "#a81d22", glow: "255,120,70" },
  { mid: "#ffc05a", edge: "#b5541a", glow: "255,180,90" },
  { mid: "#ff7a72", edge: "#8d1430", glow: "255,100,90" },
];

/** Đèn lồng lụa hình bầu; gốc ở điểm treo trên đỉnh, r là nửa bề ngang */
const paintLantern = (ctx: Ctx, r: number, tint: (typeof LANTERN_TINTS)[number]) => {
  const ry = r * 0.86;
  const cy = r * 0.16 + ry;
  const g = ctx.createRadialGradient(0, cy + ry * 0.15, 0, 0, cy, r * 1.05);
  g.addColorStop(0, "#fff0c2");
  g.addColorStop(0.35, tint.mid);
  g.addColorStop(1, tint.edge);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, cy, r, ry, 0, 0, TAU);
  ctx.fill();
  // Nan đèn
  ctx.strokeStyle = "rgba(90,16,12,0.34)";
  ctx.lineWidth = r * 0.02;
  for (const k of [0.25, 0.55, 0.82]) {
    ctx.beginPath();
    ctx.ellipse(0, cy, r * k, ry, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = "#d8a748";
  const cap = r * 0.42;
  for (const y of [cy - ry - r * 0.05, cy + ry - r * 0.07]) ctx.fillRect(-cap, y, cap * 2, r * 0.13);
  ctx.strokeStyle = "#d8a748";
  ctx.lineWidth = r * 0.028;
  const bottom = cy + ry + r * 0.06;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.045, bottom);
    ctx.lineTo(i * r * 0.07, bottom + r * 0.75);
    ctx.stroke();
  }
};

/** Phố đêm đèn lồng: đèn treo thưa dần về giữa, hoa đăng trôi lên phía xa, đốm sáng ấm phía dưới. */
export const lanternScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let art: HTMLCanvasElement[] = [];
  let glows: HTMLCanvasElement[] = [];
  let hanging: Array<{ x: number; len: number; r: number; tint: number; phase: number; speed: number }> = [];
  let floating: Array<{ x: number; y: number; r: number; vy: number; phase: number }> = [];
  let motes: Mote[] = [];
  const ART = 130;
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = unit(w, h);
      if (!art.length) {
        art = LANTERN_TINTS.map((tint) =>
          layer(ART * 2.2, ART * 3, 1.6, (ctx) => {
            ctx.translate(ART * 1.1, 4);
            paintLantern(ctx, ART, tint);
          }),
        );
        glows = LANTERN_TINTS.map((tint) => glowSprite(tint.glow, 128));
      }
      const slots = Math.max(6, Math.round(w / (190 * u)));
      hanging = Array.from({ length: slots }, (_, i) => {
        const x = ((i + 0.5) / slots) * w + rand(-18, 18) * u;
        const edge = Math.abs(x / w - 0.5) * 2;
        return {
          x,
          // Giữa treo cao và nhỏ để chừa chỗ cho chữ, hai bên thấp dần
          len: h * (0.01 + 0.36 * Math.pow(edge, 2.6) * rand(0.45, 1.1)),
          r: rand(40, 58) * u * (0.72 + 0.45 * edge),
          tint: i % LANTERN_TINTS.length,
          phase: random() * TAU,
          speed: rand(0.6, 1),
        };
      });
      floating = Array.from({ length: Math.round(w / (90 * u)) }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(5, 15) * u,
        vy: rand(7, 20) * u,
        phase: random() * TAU,
      }));
      motes = makeMotes(Math.min(70, Math.round(w / (28 * u))), w, h, u, [1, 2.6], [8, 24]);
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#160a26");
      bg.addColorStop(0.55, "#33122f");
      bg.addColorStop(1, "#5e1f2c");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (!art.length) return;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.3;
      ctx.drawImage(glows[1], w / 2 - w * 0.55, h * 0.72, w * 1.1, h * 0.6);
      for (const f of floating) {
        f.y -= f.vy * dt;
        if (f.y < -f.r * 4) {
          f.y = h + f.r * 4;
          f.x = random() * w;
        }
        const x = f.x + Math.sin(t * 0.3 + f.phase) * 16 * u;
        ctx.globalAlpha = 0.34 + 0.12 * Math.sin(t * 1.4 + f.phase);
        ctx.drawImage(glows[1], x - f.r * 3, f.y - f.r * 3, f.r * 6, f.r * 6);
        ctx.fillStyle = "#ffcf86";
        ctx.beginPath();
        ctx.moveTo(x - f.r * 0.62, f.y - f.r * 0.8);
        ctx.quadraticCurveTo(x, f.y - f.r * 1.25, x + f.r * 0.62, f.y - f.r * 0.8);
        ctx.lineTo(x + f.r * 0.42, f.y + f.r * 0.7);
        ctx.lineTo(x - f.r * 0.42, f.y + f.r * 0.7);
        ctx.fill();
      }
      ctx.restore();
      drawMotes(ctx, motes, glows[1], w, h, t, dt, 0.7);
      for (const l of hanging) {
        ctx.save();
        ctx.translate(l.x, -8 * u);
        ctx.rotate(Math.sin(t * l.speed + l.phase) * 0.045);
        ctx.strokeStyle = "rgba(216,167,72,0.55)";
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, l.len + 10 * u);
        ctx.stroke();
        const flicker = 0.42 + 0.08 * Math.sin(t * 1.7 + l.phase);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = flicker;
        ctx.drawImage(glows[l.tint], -l.r * 3, l.len + l.r - l.r * 3, l.r * 6, l.r * 6);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        const k = l.r / ART;
        ctx.drawImage(art[l.tint], -ART * 1.1 * k, l.len, ART * 2.2 * k, ART * 3 * k);
        ctx.restore();
      }
    },
  };
};
