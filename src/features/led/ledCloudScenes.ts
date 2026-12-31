import { TAU, glowSprite, rand, random, sequence, type Scene } from "./sceneKit";

// Cảnh minh hoạ phẳng nhiều lớp mây: mỗi dải mây là một tấm vẽ sẵn (viền trắng, vân cong bên trong), cao ở hai mép,
// thấp dần vào giữa để chừa chỗ cho chữ. Lúc chạy các tấm trôi lệch nhau theo chiều sâu.
// "candy": trời hồng, đồi sóng hồng uốn lượn, bóng bay và thư tình · "sea": mặt trời trên biển mây xanh lam.

type Ctx = CanvasRenderingContext2D;
export type CloudLook = "candy" | "sea";

/** Mặt trời của cảnh biển mây (% chiều cao khung) */
export const seaSun = (ratio: number) => ({ y: 39, radius: Math.min(31, 44 * ratio) });

interface Bank {
  canvas: HTMLCanvasElement;
  y: number;
  height: number;
  depth: number;
  phase: number;
}

interface BankSpec {
  /** Đỉnh dải mây ở mép và ở giữa khung (% chiều cao, 1 = đáy) */
  edge: number;
  middle: number;
  /** Đoạn dốc từ mép vào (u); xa hơn thì phẳng ở mức giữa */
  reach: number;
  puff: number;
  colors: [string, string];
  line: string;
  /** Vân cung tròn trong từng cụm mây */
  arcs: number;
  depth: number;
  shine?: number;
}

const BANKS: Record<CloudLook, BankSpec[]> = {
  candy: [
    { edge: 0.16, middle: 0.6, reach: 860, puff: 84, colors: ["#dfc5ea", "#fbdde6"], line: "rgba(255,255,255,0.9)", arcs: 1, depth: 0.2, shine: 0.4 },
    { edge: 0.3, middle: 0.68, reach: 780, puff: 78, colors: ["#b4dcf0", "#e3f3ea"], line: "rgba(255,255,255,0.95)", arcs: 1, depth: 0.36, shine: 0.45 },
    { edge: 0.42, middle: 0.74, reach: 640, puff: 70, colors: ["#8ecbea", "#c5e6f3"], line: "rgba(255,255,255,0.95)", arcs: 2, depth: 0.52, shine: 0.4 },
    { edge: 0.58, middle: 0.82, reach: 520, puff: 58, colors: ["#6db4d8", "#a4d5e9"], line: "rgba(255,255,255,0.9)", arcs: 1, depth: 0.7, shine: 0.3 },
  ],
  sea: [
    { edge: 0.1, middle: 0.69, reach: 720, puff: 104, colors: ["#fffaee", "#f3ecdc"], line: "rgba(255,255,255,0)", arcs: 0, depth: 0.2 },
    { edge: 0.3, middle: 0.72, reach: 700, puff: 82, colors: ["#d9e9ea", "#94c1ce"], line: "rgba(255,255,255,0.9)", arcs: 2, depth: 0.32 },
  ],
};
/** Các dải nằm trước mặt biển */
const SEA_FRONT: BankSpec[] = [
  { edge: 0.46, middle: 1.12, reach: 640, puff: 66, colors: ["#27477f", "#1a3365"], line: "rgba(255,255,255,0)", arcs: 0, depth: 0.5 },
  { edge: 0.6, middle: 0.93, reach: 760, puff: 92, colors: ["#5f88be", "#3a609c"], line: "rgba(255,255,255,0.92)", arcs: 3, depth: 0.75 },
  { edge: 0.74, middle: 1.16, reach: 520, puff: 88, colors: ["#fff8e8", "#f1e2c8"], line: "rgba(255,255,255,0)", arcs: 0, depth: 1.05 },
  { edge: 0.86, middle: 0.99, reach: 700, puff: 72, colors: ["#1f3c72", "#122a58"], line: "rgba(255,255,255,0)", arcs: 0, depth: 1.4 },
];

/** Đồi sóng hồng: mức nền, biên độ, màu, nhịp chạy */
const DUNES: Array<{ base: number; amp: number; colors: [string, string]; speed: number; length: number }> = [
  { base: 0.735, amp: 26, colors: ["#fbc4bb", "#f59bb0"], speed: 0.1, length: 980 },
  { base: 0.79, amp: 40, colors: ["#f9a9b9", "#ef7f9f"], speed: -0.13, length: 1240 },
  { base: 0.86, amp: 44, colors: ["#fbc2b8", "#f492a8"], speed: 0.16, length: 1080 },
  { base: 0.93, amp: 38, colors: ["#f58fab", "#e8688f"], speed: -0.2, length: 1420 },
];

export const cloudScene = (look: CloudLook) => (): Scene => {
  const candy = look === "candy";
  let w = 0;
  let h = 0;
  let u = 1;
  let scale = 1;
  let sky: HTMLCanvasElement | null = null;
  let glow: HTMLCanvasElement | null = null;
  let dustSprite: HTMLCanvasElement | null = null;
  let back: Bank[] = [];
  let front: Bank[] = [];
  let wisps: Array<{ canvas: HTMLCanvasElement; x: number; y: number; w: number; h: number; phase: number; speed: number; dir: number }> = [];
  let balloons: HTMLCanvasElement | null = null;
  let letter: HTMLCanvasElement | null = null;
  let blossoms: HTMLCanvasElement | null = null;
  let wheel: HTMLCanvasElement | null = null;
  let hearts: Array<{ x: number; y: number; size: number; speed: number; phase: number; color: string }> = [];
  let petals: Array<{ x: number; y: number; size: number; speed: number; phase: number; color: string }> = [];
  let dust: Array<{ x: number; y: number; r: number; speed: number; phase: number; tw: number }> = [];
  let glints: Array<{ x: number; y: number; len: number; phase: number; speed: number }> = [];

  const paint = (width: number, height: number, draw: (ctx: Ctx) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(width * scale));
    canvas.height = Math.max(1, Math.ceil(height * scale));
    const ctx = canvas.getContext("2d") as Ctx;
    ctx.scale(scale, scale);
    draw(ctx);
    return canvas;
  };
  const vertical = (ctx: Ctx, y0: number, y1: number, stops: string[]) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    return g;
  };
  /** Lề hai bên của tấm mây để khi trôi không hở mép */
  const margin = () => 90 * u;

  const makeBank = (spec: BankSpec, next: () => number): Bank => {
    const m = margin();
    const reach = Math.min(spec.reach * u, w * 0.5);
    // Khung dọc: phần giữa hẹp nên mây mép thấp xuống cho đỡ lấn chữ
    const edge = w >= h ? spec.edge : spec.edge + (spec.middle - spec.edge) * 0.45;
    const topAt = (x: number) => {
      const d = Math.min(1, Math.max(0, Math.min(x, w - x)) / reach);
      return h * (edge + (spec.middle - edge) * d ** 0.8);
    };
    const puffs: Array<{ x: number; y: number; r: number }> = [];
    for (let x = -m; x < w + m; ) {
      const r = spec.puff * u * (0.66 + next() * 0.72);
      puffs.push({ x, y: topAt(x) + r * (0.7 + next() * 0.35), r });
      x += r * (1.05 + next() * 0.35);
    }
    const top = Math.max(-40 * u, Math.min(...puffs.map((p) => p.y - p.r)) - 34 * u);
    const height = h - top + 50 * u;
    const canvas = paint(w + m * 2, height, (ctx) => {
      ctx.translate(m, -top);
      const path = new Path2D();
      path.moveTo(-m, h + 60 * u);
      for (const p of puffs) path.lineTo(p.x, p.y);
      path.lineTo(w + m, puffs[puffs.length - 1].y);
      path.lineTo(w + m, h + 60 * u);
      path.closePath();
      for (const p of puffs) {
        path.moveTo(p.x + p.r, p.y);
        path.arc(p.x, p.y, p.r, 0, TAU);
      }
      ctx.save();
      // Bóng không theo tỉ lệ của ctx nên phải nhân tay
      ctx.shadowColor = candy ? "rgba(120,70,130,0.22)" : "rgba(14,34,74,0.3)";
      ctx.shadowBlur = 30 * u * scale;
      ctx.shadowOffsetY = -4 * u * scale;
      ctx.lineJoin = "round";
      ctx.lineWidth = 6 * u;
      ctx.strokeStyle = spec.line;
      ctx.stroke(path);
      ctx.restore();
      ctx.fillStyle = vertical(ctx, h * edge, h * Math.min(1, spec.middle + 0.12), spec.colors);
      ctx.fill(path);
      ctx.save();
      ctx.clip(path);
      if (spec.shine) {
        // Mỗi cụm mây hứng sáng phía trên bên trong
        for (const p of puffs) {
          const g = ctx.createRadialGradient(p.x - p.r * 0.2, p.y - p.r * 0.35, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(255,255,255,${spec.shine})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
      }
      // Vân cung tròn lồng nhau, chỉ vẽ nửa trên của cụm
      ctx.lineCap = "round";
      ctx.strokeStyle = spec.line;
      for (const [i, p] of puffs.entries()) {
        for (let k = 1; k <= spec.arcs; k += 1) {
          if (spec.arcs < 3 && (i + k) % 2 === 0) continue;
          const r = p.r * (1 - k * 0.2);
          ctx.globalAlpha = 0.85 - k * 0.14;
          ctx.lineWidth = (spec.arcs === 3 ? 4 : 3.2) * u;
          const from = Math.PI * (1.08 + next() * 0.12);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, from, from + Math.PI * (0.45 + next() * 0.35));
          ctx.stroke();
        }
      }
      // Cụm mây nhỏ rải trong thân dải cho đỡ trống
      if (spec.arcs) {
        const count = Math.round((w + m * 2) / (150 * u));
        for (let i = 0; i < count; i += 1) {
          const x = -m + ((i + next()) / count) * (w + m * 2);
          const y = topAt(x) + (150 + next() * 260) * u;
          const r = spec.puff * u * (0.5 + next() * 0.5);
          ctx.lineWidth = 3 * u;
          for (let k = 0; k < Math.min(3, spec.arcs + 1); k += 1) {
            ctx.globalAlpha = 0.5 - k * 0.12;
            ctx.beginPath();
            ctx.arc(x, y, r * (1 - k * 0.26), Math.PI * 1.05, Math.PI * 1.9);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    });
    return { canvas, y: top, height, depth: spec.depth, phase: next() * TAU };
  };

  const paintSky = (next: () => number) =>
    paint(w, h, (ctx) => {
      if (candy) {
        ctx.fillStyle = vertical(ctx, 0, h * 0.72, ["#f8b9cb", "#fbd0d2", "#fdf0cd"]);
        ctx.fillRect(0, 0, w, h);
        // Vòm nét mảnh như cầu vồng phía chân trời
        ctx.strokeStyle = "#ffffff";
        for (let i = 0; i < 13; i += 1) {
          const r = (470 + i * 26 + next() * 14) * u;
          ctx.globalAlpha = 0.1 + next() * 0.32;
          ctx.lineWidth = (1.4 + next() * 2.6) * u;
          const from = Math.PI * (1.08 + next() * 0.16);
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.66, r * 1.3, r, 0, from, Math.PI * (1.76 + next() * 0.16));
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = vertical(ctx, 0, h * 0.72, ["#83b9cf", "#a3cedb", "#cfe5e4"]);
        ctx.fillRect(0, 0, w, h);
        // Mây nét: vài cung trắng nối nhau
        ctx.strokeStyle = "#fffdf4";
        ctx.lineCap = "round";
        const groups = Math.max(5, Math.round(w / (380 * u)));
        for (let i = 0; i < groups; i += 1) {
          let x = ((i + next() * 0.6) / groups) * w;
          const y = (50 + next() * 190) * u;
          ctx.globalAlpha = 0.5 + next() * 0.4;
          ctx.lineWidth = (3 + next() * 2) * u;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let j = 0; j < 3 + Math.floor(next() * 3); j += 1) {
            const step = (46 + next() * 92) * u;
            ctx.quadraticCurveTo(x + step / 2, y - step * 0.42, x + step, y + (next() - 0.5) * 8 * u);
            x += step;
          }
          ctx.stroke();
        }
      }
    });

  const heartPath = (ctx: Ctx, s: number) => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.8, -s * 1.1, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.8, -s * 1.1, s * 1.5, -s * 0.1, 0, s * 0.9);
    ctx.closePath();
  };

  const makeBalloons = () =>
    paint(330 * u, 640 * u, (ctx) => {
      ctx.scale(u, u);
      const items: Array<[number, number, number, string, string]> = [
        [198, 100, 72, "#ff9fb6", "#ee6c8f"],
        [104, 190, 78, "#ffb3c1", "#f07a98"],
        [232, 214, 74, "#ffa3b4", "#e65f86"],
      ];
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      for (const [x, y, r] of items) {
        ctx.beginPath();
        ctx.moveTo(x, y + r * 1.2);
        ctx.bezierCurveTo(x + 10, y + 190, 140, 360, 172, 440);
        ctx.quadraticCurveTo(190, 520, 168, 610);
        ctx.stroke();
      }
      for (const [x, y, r, light, dark] of items) {
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.25);
        g.addColorStop(0, light);
        g.addColorStop(1, dark);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, y + r * 1.16);
        ctx.bezierCurveTo(x - r * 0.7, y + r * 0.9, x - r * 1.02, y + r * 0.2, x - r * 0.96, y - r * 0.2);
        ctx.bezierCurveTo(x - r * 0.86, y - r * 1.3, x + r * 0.86, y - r * 1.3, x + r * 0.96, y - r * 0.2);
        ctx.bezierCurveTo(x + r * 1.02, y + r * 0.2, x + r * 0.7, y + r * 0.9, x, y + r * 1.16);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x, y + r * 1.12);
        ctx.lineTo(x - 11, y + r * 1.32);
        ctx.lineTo(x + 11, y + r * 1.32);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath();
        ctx.ellipse(x + r * 0.5, y - r * 0.42, r * 0.11, r * 0.3, 0.5, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = "#ffd66e";
      ctx.beginPath();
      ctx.arc(172, 440, 9, 0, TAU);
      ctx.fill();
    });

  const makeLetter = () =>
    paint(190 * u, 160 * u, (ctx) => {
      ctx.scale(u, u);
      ctx.translate(95, 84);
      ctx.shadowColor = "rgba(150,60,100,0.3)";
      ctx.shadowBlur = 14 * u * scale;
      ctx.shadowOffsetY = 6 * u * scale;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-70, -40, 140, 92, 10);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#fbd3dc";
      ctx.beginPath();
      ctx.moveTo(-66, -38);
      ctx.lineTo(0, 22);
      ctx.lineTo(66, -38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f3a9bc";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.fillStyle = "#ee5f86";
      ctx.translate(0, 8);
      heartPath(ctx, 24);
      ctx.fill();
    });

  /** Chùm hoa đào phẳng và lá, đặt ở mép dải mây */
  const makeBlossoms = (next: () => number) =>
    paint(430 * u, 330 * u, (ctx) => {
      ctx.scale(u, u);
      const leaf = (x: number, y: number, rot: number, size: number, color: string) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(size * 0.5, -size * 0.34, size, 0);
        ctx.quadraticCurveTo(size * 0.5, size * 0.26, 0, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(size * 0.08, 0);
        ctx.lineTo(size * 0.86, -1);
        ctx.stroke();
        ctx.restore();
      };
      for (const [x, y, rot, size] of [
        [130, 150, -2.5, 120],
        [250, 120, -0.7, 130],
        [300, 200, 0.2, 120],
        [160, 230, 2.5, 120],
        [240, 250, 1.1, 90],
      ])
        leaf(x, y, rot, size, next() > 0.5 ? "#4f7480" : "#6d9196");
      const flower = (x: number, y: number, r: number, petal: string, core: string) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(next() * TAU);
        for (let i = 0; i < 5; i += 1) {
          ctx.rotate(TAU / 5);
          ctx.fillStyle = petal;
          ctx.strokeStyle = "rgba(255,255,255,0.85)";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.56, r * 0.44, r * 0.52, 0, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.26, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#fff4d8";
        for (let i = 0; i < 6; i += 1) {
          ctx.beginPath();
          ctx.arc(Math.cos((i / 6) * TAU) * r * 0.4, Math.sin((i / 6) * TAU) * r * 0.4, r * 0.05, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      };
      flower(118, 110, 50, "#fbd0b0", "#e58f62");
      flower(320, 130, 46, "#fff4e2", "#eab35f");
      flower(140, 214, 56, "#fff4e2", "#eab35f");
      flower(292, 224, 54, "#f8b48f", "#d9764c");
      flower(212, 156, 72, "#f9bd98", "#dd7d50");
      flower(214, 256, 40, "#fbd0b0", "#e58f62");
    });

  /** Bánh xe hoa văn nan vàng, quay chậm sau lớp mây */
  const makeWheel = () =>
    paint(420 * u, 420 * u, (ctx) => {
      ctx.scale(u, u);
      ctx.translate(210, 210);
      ctx.fillStyle = "rgba(250,222,174,0.35)";
      ctx.strokeStyle = "#f2c98d";
      ctx.lineCap = "round";
      for (const [r, width] of [
        [190, 10],
        [152, 6],
        [104, 6],
        [58, 8],
      ]) {
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, TAU);
        if (r === 190) ctx.fill();
        ctx.stroke();
      }
      for (let i = 0; i < 28; i += 1) {
        const a = (i / 28) * TAU;
        ctx.lineWidth = i % 2 ? 4 : 7;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 58, Math.sin(a) * 58);
        ctx.lineTo(Math.cos(a) * (i % 2 ? 190 : 204), Math.sin(a) * (i % 2 ? 190 : 204));
        ctx.stroke();
      }
    });

  /** Đám mây nhỏ bay ngang trời */
  const makeWisp = (width: number, next: () => number) =>
    paint(width + 20 * u, width * 0.4 + 20 * u, (ctx) => {
      ctx.translate(10 * u, 10 * u);
      const base = width * 0.32;
      const path = new Path2D();
      path.ellipse(width / 2, base, width / 2, width * 0.045, 0, 0, TAU);
      for (let i = 0; i < 5; i += 1) {
        const r = width * (0.07 + 0.075 * Math.sin(((i + 0.8) / 5.6) * Math.PI) + next() * 0.02);
        const x = width * (0.2 + i * 0.15);
        path.moveTo(x + r, base - r * 0.6);
        path.arc(x, base - r * 0.6, r, 0, TAU);
      }
      ctx.lineWidth = 6 * u;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke(path);
      ctx.fillStyle = vertical(ctx, 0, base, candy ? ["#ffffff", "#cfe9f3"] : ["#fffaf0", "#f6e3cb"]);
      ctx.fill(path);
    });

  const build = () => {
    const next = sequence(20261224);
    sky = paintSky(next);
    back = BANKS[look].map((spec) => makeBank(spec, next));
    front = candy ? [] : SEA_FRONT.map((spec) => makeBank(spec, next));
    if (candy) {
      balloons = makeBalloons();
      letter = makeLetter();
    } else {
      blossoms = makeBlossoms(next);
      wheel = makeWheel();
    }
    const spread = Math.min(w * 0.34, 700 * u);
    wisps = [
      [-1, 0.13, 210],
      [0.82, 0.1, 240],
      [1.16, 0.24, 170],
      [-0.72, 0.27, 150],
    ].map(([x, y, size], i) => {
      const width = Math.min(size * u, w * 0.2);
      const canvas = makeWisp(width, next);
      return { canvas, x: w / 2 + x * spread, y: h * y * (w >= h ? 1 : 0.4), w: canvas.width / scale, h: canvas.height / scale, phase: i * 1.7, speed: 0.11 + i * 0.02, dir: i % 2 ? -1 : 1 };
    });
    glints = Array.from({ length: Math.min(90, Math.round(w / (24 * u))) }, () => ({
      x: next(),
      y: next(),
      len: (50 + next() * 170) * u,
      phase: next() * TAU,
      speed: 0.4 + next() * 0.8,
    }));
  };

  /** Đường sống của đồi sóng tại hoành độ x */
  const duneAt = (index: number, x: number, t: number, shift = 0) => {
    const dune = DUNES[index];
    const k = TAU / (dune.length * u);
    const lift = index === 0 ? 0.6 : 1;
    return (
      h * dune.base +
      shift * u +
      dune.amp * u * lift * (Math.sin(x * k + t * dune.speed * 2 + index * 1.9 + shift * 0.006) + 0.42 * Math.sin(x * k * 2.3 - t * dune.speed * 1.6 + index + shift * 0.011))
    );
  };

  const drawDunes = (ctx: Ctx, t: number, camY: number) => {
    const step = Math.max(14 * u, w / 180);
    DUNES.forEach((dune, index) => {
      ctx.save();
      ctx.translate(0, camY * (0.8 + index * 0.25));
      ctx.beginPath();
      ctx.moveTo(-step, h + 60 * u);
      for (let x = -step; x <= w + step; x += step) ctx.lineTo(x, duneAt(index, x, t));
      ctx.lineTo(w + step, h + 60 * u);
      ctx.closePath();
      ctx.fillStyle = vertical(ctx, h * dune.base - dune.amp * u, h * Math.min(1.04, dune.base + 0.17), dune.colors);
      ctx.fill();
      // Mép sóng sáng và các đường vân chạy theo thân sóng
      ctx.strokeStyle = "#ffffff";
      ctx.lineCap = "round";
      for (const [shift, alpha, width] of [
        [2, 0.85, 4],
        [30, 0.4, 2.4],
        [54, 0.26, 2],
        [92, 0.32, 2.4],
      ]) {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width * u;
        ctx.beginPath();
        for (let x = -step; x <= w + step; x += step) {
          const y = duneAt(index, x, t, shift);
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    });
  };

  const colors = candy ? ["#f59bb4", "#ffffff", "#fbc0cc"] : ["#f8b48f", "#fff4e2", "#fbd0b0"];

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      // Khung nhỏ vẽ gấp đôi cho nét; màn lớn vẽ đúng cỡ để không tốn bộ nhớ
      scale = Math.max(1, Math.min(2, 2560 / w));
      glow ??= glowSprite(candy ? "255,246,214" : "255,226,160", 256);
      dustSprite ??= glowSprite("255,255,240");
      build();
      const area = (w * h) / (u * u);
      hearts = Array.from({ length: candy ? Math.min(26, Math.round(area / 90000)) : 0 }, () => ({
        x: random(),
        y: random(),
        size: rand(7, 19) * u,
        speed: rand(0.02, 0.045),
        phase: random() * TAU,
        color: random() > 0.5 ? "#ef6f92" : "#f8a3b8",
      }));
      petals = Array.from({ length: Math.min(40, Math.round(area / 64000)) }, () => ({
        x: random(),
        y: random(),
        size: rand(8, 17) * u,
        speed: rand(0.03, 0.06),
        phase: random() * TAU,
        color: colors[Math.floor(random() * colors.length)],
      }));
      dust = Array.from({ length: Math.min(140, Math.round(area / 24000)) }, () => ({
        x: random(),
        y: random(),
        r: rand(1, 3) * u,
        speed: rand(0.006, 0.02),
        phase: random() * TAU,
        tw: rand(0.7, 2.2),
      }));
    },
    draw(ctx, t) {
      if (!sky || !glow || !dustSprite) return;
      const camX = Math.sin(t * 0.16) * 26 * u;
      const camY = Math.sin(t * 0.12 + 1) * 8 * u;
      const m = margin();
      const putBank = (bank: Bank) =>
        ctx.drawImage(bank.canvas, -m + camX * bank.depth + Math.sin(t * 0.19 + bank.phase) * 22 * u, bank.y + camY * bank.depth + Math.sin(t * 0.34 + bank.phase) * 5 * u, w + m * 2, bank.height);

      ctx.drawImage(sky, 0, 0, w, h);
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.5);

      if (candy) {
        const r = Math.min(w * 0.42, 760 * u);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.34 + 0.1 * pulse;
        ctx.drawImage(glow, w / 2 - r, h * 0.52 - r * 0.62, r * 2, r * 1.24);
        ctx.restore();
      } else {
        const sun = seaSun(w / h);
        const r = (h * sun.radius) / 100;
        const cx = w / 2 + camX * 0.12;
        const cy = (h * sun.y) / 100 + camY * 0.12;
        for (const [k, color] of [
          [1.3 + 0.015 * Math.sin(t * 0.5), "rgba(255,240,206,0.28)"],
          [1.15 + 0.012 * Math.sin(t * 0.5 + 0.8), "rgba(255,238,200,0.5)"],
          [1, "#fce3ae"],
        ] as Array<[number, string]>) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, r * k, 0, TAU);
          ctx.fill();
        }
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.12 * pulse;
        ctx.drawImage(glow, cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      }

      for (const c of wisps) {
        ctx.save();
        ctx.translate(c.x + Math.sin(t * c.speed + c.phase) * 60 * u + camX * 0.3, c.y + Math.sin(t * 0.4 + c.phase) * 6 * u);
        ctx.scale(c.dir, 1);
        ctx.drawImage(c.canvas, -c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      for (const bank of back) putBank(bank);

      if (candy) {
        const side = Math.min(w * 0.36, 900 * u);
        // Khung dọc: chùm bóng bay lên trên dòng đầu để không che tên
        const lift = w >= h ? 0 : 0.21;
        if (balloons) {
          for (const [x, y, k, phase] of [
            [-1, 0.36, 1, 0],
            [1.02, 0.4, 0.8, 2.1],
          ]) {
            const width = Math.min(230 * u, w * 0.17) * k;
            const height = (width * balloons.height) / balloons.width;
            ctx.save();
            ctx.translate(w / 2 + x * side + camX * 0.8 + Math.sin(t * 0.3 + phase) * 16 * u, h * (y - lift) + camY + Math.sin(t * 0.55 + phase) * 20 * u);
            ctx.rotate(0.05 * Math.sin(t * 0.5 + phase));
            ctx.drawImage(balloons, -width / 2, -height / 2, width, height);
            ctx.restore();
          }
        }
        drawDunes(ctx, t, camY);
        if (letter) {
          for (const [x, y, k, phase] of [
            [-0.78, 0.68, 1, 0.6],
            [0.8, 0.64, 1.1, 2.6],
            [-1.18, 0.56, 0.7, 4],
          ]) {
            const width = Math.min(150 * u, w * 0.13) * k;
            const height = (width * letter.height) / letter.width;
            ctx.save();
            ctx.translate(w / 2 + x * side + camX * 1.1, h * y + Math.sin(t * 0.7 + phase) * 18 * u);
            ctx.rotate(0.16 * Math.sin(t * 0.6 + phase) - 0.1 * Math.sign(x));
            ctx.drawImage(letter, -width / 2, -height / 2, width, height);
            ctx.restore();
          }
        }
        for (const p of hearts) {
          const y = (((p.y - t * p.speed) % 1.1) + 1.1) % 1.1;
          ctx.save();
          ctx.translate(w * p.x + Math.sin(t * 0.8 + p.phase) * 30 * u, h * (y - 0.05));
          ctx.rotate(0.3 * Math.sin(t * 0.9 + p.phase));
          ctx.globalAlpha = 0.9 * Math.min(1, y * 5);
          ctx.fillStyle = p.color;
          heartPath(ctx, p.size);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Mặt biển: các vệt màu phẳng, vệt nắng ở giữa
        const top = h * 0.735 + camY * 0.4;
        ctx.fillStyle = vertical(ctx, top, h, ["#3f6ca6", "#5d86b5", "#c8bfae"]);
        ctx.fillRect(0, top, w, h - top);
        ctx.strokeStyle = "#ffffff";
        ctx.lineCap = "round";
        for (const g of glints) {
          const x = g.x * w + Math.sin(t * 0.3 + g.phase) * 20 * u;
          const y = top + (h - top) * (0.04 + g.y * 0.7);
          const near = 1 - Math.min(1, Math.abs(x - w / 2) / (560 * u));
          ctx.globalAlpha = (0.16 + 0.6 * near) * (0.45 + 0.55 * Math.sin(t * g.speed + g.phase) ** 2);
          ctx.lineWidth = 3.4 * u;
          ctx.beginPath();
          ctx.moveTo(x - g.len / 2, y);
          ctx.quadraticCurveTo(x - g.len / 4, y - 6 * u, x, y);
          ctx.quadraticCurveTo(x + g.len / 4, y + 6 * u, x + g.len / 2, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Chim vàng bay quanh mặt trời
        const sun = seaSun(w / h);
        ctx.strokeStyle = "#f0c27c";
        for (const [x, y, k, phase] of [
          [-1.36, -0.52, 1, 0],
          [-1.62, -0.36, 0.7, 1],
          [1.4, -0.62, 0.9, 2.2],
        ]) {
          const r = (h * sun.radius) / 100;
          const s = 34 * u * k;
          const flap = Math.sin(t * 2.4 + phase) * 0.5;
          ctx.save();
          ctx.translate(w / 2 + x * r + Math.sin(t * 0.24 + phase) * 50 * u, (h * sun.y) / 100 + y * r + Math.sin(t * 0.5 + phase) * 12 * u);
          ctx.rotate(-0.12);
          ctx.lineWidth = 9 * u * k;
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(-s, -s * (0.35 + flap));
          ctx.quadraticCurveTo(-s * 0.4, -s * (0.4 + flap * 0.4), 0, 0);
          ctx.quadraticCurveTo(s * 0.4, -s * (0.4 + flap * 0.4), s, -s * (0.35 + flap));
          ctx.stroke();
          ctx.restore();
        }

        const both = (draw: (side: number) => void) => {
          for (const side of [1, -1]) {
            ctx.save();
            if (side < 0) {
              ctx.translate(w, 0);
              ctx.scale(-1, 1);
            }
            draw(side);
            ctx.restore();
          }
        };
        front.forEach((bank, index) => {
          if (index === 2 && wheel) {
            const size = Math.min(380 * u, w * 0.26);
            const sprite = wheel;
            both((side) => {
              ctx.translate(Math.min(400 * u, w * 0.24) + camX * side * 0.9, h * 0.93 + camY);
              ctx.rotate(t * 0.06);
              ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
            });
          }
          putBank(bank);
          if (index === 0 && blossoms) {
            const width = Math.min(400 * u, w * 0.3);
            const height = (width * blossoms.height) / blossoms.width;
            const sprite = blossoms;
            const low = w >= h ? 0.47 : 0.7;
            both((side) => {
              ctx.translate(width * 0.36 + camX * side * 0.6, h * low + camY * 0.6 + Math.sin(t * 0.5 + side) * 5 * u);
              ctx.rotate(0.03 * Math.sin(t * 0.6 + side));
              ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
            });
          }
        });
      }

      for (const p of petals) {
        const y = (((p.y + t * p.speed) % 1.1) + 1.1) % 1.1;
        const s = p.size;
        ctx.save();
        ctx.translate(w * p.x + Math.sin(t * 0.7 + p.phase) * 46 * u + camX * 1.4, h * (y - 0.05));
        ctx.rotate(t * 0.6 + p.phase);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.2 + p.phase)));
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
        const y = (((d.y - t * d.speed) % 1) + 1) % 1;
        ctx.globalAlpha = 0.7 * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * d.tw + d.phase)));
        ctx.drawImage(dustSprite, w * d.x - d.r * 3, h * y - d.r * 3, d.r * 6, d.r * 6);
      }
      ctx.restore();
    },
  };
};
