import { loadLayer } from "./ledLayeredScenes";
import { TAU, glowSprite, rand, random, sequence, type Scene } from "./sceneKit";

// Cảnh "Đêm trăng quạt lụa": trăng tròn, các vòng hồi văn vàng xoay chậm, núi xanh, sóng vảy cá phát sáng
// và quạt lụa hoa mai. Trời núi và quạt là ảnh, còn lại vẽ bằng code nên nét ở mọi độ phân giải.

type Ctx = CanvasRenderingContext2D;

/** Trăng (% chiều cao khung). Khung dọc: trăng nhỏ lại, nằm gọn trong vòng hồi văn đầu tiên */
const fanMoon = (ratio: number) => (ratio >= 1 ? { y: 18.5, radius: 13.5 } : { y: 50.5 - 32 * ratio, radius: 13 * ratio });

/** Một ô hồi văn trên lưới 0–1: nét xoắn vuông rồi nối sang ô sau */
const KEY: Array<[number, number]> = [
  [0, 0.86],
  [0, 0.14],
  [0.76, 0.14],
  [0.76, 0.66],
  [0.38, 0.66],
  [0.38, 0.42],
  [0.56, 0.42],
];

export const fanScene = (): Scene => {
  const images = new Map<string, HTMLImageElement>();
  const ready = Promise.all(["fan-sky", "fan-navy"].map((name) => loadLayer(name).then((image) => images.set(name, image)))).then(() => undefined);
  // Lỗi tải ảnh: người gọi `ready` tự báo; khung xem vẫn có trăng, sóng và hồi văn
  ready.catch(() => undefined);

  let w = 0;
  let h = 0;
  let u = 1;
  let scale = 1;
  let glow: HTMLCanvasElement | null = null;
  let blue: HTMLCanvasElement | null = null;
  let moon: HTMLCanvasElement | null = null;
  let rings: Array<{ canvas: HTMLCanvasElement; radius: number; size: number; speed: number }> = [];
  let rows: Array<{ canvas: HTMLCanvasElement; y: number; w: number; h: number; period: number; speed: number; phase: number; depth: number }> = [];
  let crest: HTMLCanvasElement | null = null;
  let crests: Array<{ row: number; x: number; size: number; phase: number; dir: number }> = [];
  let fans: Array<{ row: number; x: number; size: number; tilt: number; phase: number; dim: number; flip: number }> = [];
  let stars: Array<{ x: number; y: number; r: number; phase: number; tw: number }> = [];
  let meteors: Array<{ x: number; y: number; length: number; delay: number; every: number }> = [];
  let dust: Array<{ x: number; y: number; r: number; speed: number; phase: number; tw: number }> = [];
  let glints: Array<{ x: number; y: number; len: number; phase: number; speed: number }> = [];

  const paint = (width: number, height: number, k: number, draw: (ctx: Ctx) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(width * k));
    canvas.height = Math.max(1, Math.ceil(height * k));
    const ctx = canvas.getContext("2d") as Ctx;
    ctx.scale(k, k);
    draw(ctx);
    return canvas;
  };

  const makeMoon = (r: number) => {
    const next = sequence(77);
    return paint(r * 2, r * 2, scale, (ctx) => {
      ctx.translate(r, r);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.985, 0, TAU);
      ctx.clip();
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, "#fffdf0");
      g.addColorStop(0.62, "#fdf2c4");
      g.addColorStop(1, "#f0d58c");
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      // Vùng tối mờ trên mặt trăng
      for (let i = 0; i < 26; i += 1) {
        const a = next() * TAU;
        const d = Math.sqrt(next()) * r * 0.86;
        const s = r * (0.08 + next() * 0.26);
        const x = Math.cos(a) * d;
        const y = Math.sin(a) * d;
        const spot = ctx.createRadialGradient(x, y, 0, x, y, s);
        spot.addColorStop(0, `rgba(205,170,96,${0.08 + next() * 0.13})`);
        spot.addColorStop(1, "rgba(205,170,96,0)");
        ctx.fillStyle = spot;
        ctx.fillRect(x - s, y - s, s * 2, s * 2);
      }
    });
  };

  /** Vòng hồi văn vàng có bề dày: nét tối lệch xuống, nét vàng, vệt sáng lệch lên */
  const makeRing = (radius: number, band: number) => {
    const size = (radius + band) * 2 + 20 * u;
    const k = Math.min(scale, 2400 / size);
    const canvas = paint(size, size, k, (ctx) => {
      ctx.translate(size / 2, size / 2);
      const cells = Math.max(12, Math.round((TAU * radius) / (band * 1.16)));
      const path = new Path2D();
      const at = (cell: number, x: number, y: number): [number, number] => {
        const a = ((cell + x) / cells) * TAU;
        const r = radius + band * (0.5 - y);
        return [Math.cos(a) * r, Math.sin(a) * r];
      };
      for (let i = 0; i < cells; i += 1) {
        KEY.forEach(([x, y], j) => {
          const [px, py] = at(i, x, y);
          if (j === 0) path.moveTo(px, py);
          else path.lineTo(px, py);
        });
        // Chân nối sang ô kế bên
        const [ax, ay] = at(i, 0, 0.86);
        const [bx, by] = at(i, 1, 0.86);
        path.moveTo(ax, ay);
        path.lineTo(bx, by);
      }
      ctx.lineJoin = "miter";
      ctx.lineCap = "square";
      const line = band * 0.125;
      ctx.lineWidth = line * 1.25;
      ctx.strokeStyle = "rgba(20,10,4,0.65)";
      ctx.save();
      ctx.translate(line * 0.35, line * 0.55);
      ctx.stroke(path);
      ctx.restore();
      ctx.lineWidth = line * 1.15;
      ctx.strokeStyle = "#8a5a22";
      ctx.stroke(path);
      const gold = ctx.createLinearGradient(0, -radius, 0, radius);
      for (const [stop, color] of [
        [0, "#fbe2a0"],
        [0.3, "#d79c45"],
        [0.55, "#f6d68c"],
        [0.8, "#b87a30"],
        [1, "#f2cd80"],
      ] as Array<[number, string]>)
        gold.addColorStop(stop, color);
      ctx.lineWidth = line * 0.82;
      ctx.strokeStyle = gold;
      ctx.stroke(path);
      ctx.translate(-line * 0.12, -line * 0.18);
      ctx.lineWidth = line * 0.22;
      ctx.strokeStyle = "rgba(255,250,224,0.8)";
      ctx.stroke(path);
    });
    return { canvas, size };
  };

  /** Hàng sóng vảy cá: vảy xanh đậm, các vòng nét sáng như đèn */
  const makeRow = (r: number, y: number, tone: number) => {
    const period = r * 2;
    const width = w + period * 3;
    const height = Math.min(h - y + r + 60 * u, r * 4.2);
    const canvas = paint(width, height, scale, (ctx) => {
      const columns = Math.ceil(width / period) + 1;
      for (let line = 0; line < 3; line += 1) {
        const cy = r * (1.06 + line * 0.52);
        for (let i = -1; i < columns; i += 1) {
          const cx = i * period + r + (line % 2 ? r : 0);
          const fill = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
          fill.addColorStop(0, tone > 0.5 ? "#2f6fd0" : "#24519f");
          fill.addColorStop(1, tone > 0.5 ? "#143a86" : "#0e2963");
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, TAU);
          ctx.fill();
          for (const [k, alpha, thick] of [
            [0.97, 1, 5],
            [0.76, 0.85, 3.6],
            [0.55, 0.72, 3.2],
            [0.34, 0.6, 3],
          ]) {
            ctx.globalAlpha = alpha * (0.6 + 0.4 * tone);
            ctx.strokeStyle = "#a9d3ff";
            ctx.lineWidth = thick * u * (r / (60 * u));
            ctx.beginPath();
            ctx.arc(cx, cy, r * k, Math.PI, TAU);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      // Chân sóng tan vào mặt nước
      ctx.globalCompositeOperation = "destination-in";
      const fade = ctx.createLinearGradient(0, 0, 0, height);
      fade.addColorStop(0, "#000");
      fade.addColorStop(0.32, "#000");
      fade.addColorStop(0.54, "rgba(0,0,0,0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);
    });
    return { canvas, w: width, h: height, period };
  };

  /** Ngọn sóng bạc đầu cuộn lên giữa các vảy */
  const makeCrest = () => {
    const s = 170 * u;
    return paint(s, s, scale, (ctx) => {
      ctx.scale(s / 170, s / 170);
      const body = ctx.createLinearGradient(0, 20, 0, 170);
      body.addColorStop(0, "#ffffff");
      body.addColorStop(0.5, "#cfe6ff");
      body.addColorStop(1, "rgba(94,156,232,0.2)");
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(8, 168);
      ctx.bezierCurveTo(24, 120, 20, 70, 62, 38);
      ctx.bezierCurveTo(96, 12, 142, 26, 146, 64);
      ctx.bezierCurveTo(148, 84, 128, 96, 114, 86);
      ctx.bezierCurveTo(128, 78, 124, 58, 104, 60);
      ctx.bezierCurveTo(78, 62, 74, 104, 100, 126);
      ctx.bezierCurveTo(116, 140, 142, 142, 164, 168);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(74,136,214,0.75)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      for (const k of [0, 1, 2]) {
        ctx.beginPath();
        ctx.moveTo(32 + k * 15, 162);
        ctx.bezierCurveTo(38 + k * 13, 124, 38 + k * 12, 86, 70 + k * 7, 60 + k * 7);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      for (const [x, y, r] of [
        [52, 34, 7],
        [84, 14, 6],
        [122, 16, 8],
        [154, 44, 6],
        [158, 78, 8],
        [140, 100, 5],
        [104, 6, 3.5],
        [36, 54, 4],
      ]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    });
  };

  const build = () => {
    const next = sequence(20261225);
    const disc = fanMoon(w / h);
    moon = makeMoon((h * disc.radius) / 100);
    crest = makeCrest();

    // Vòng hồi văn: thêm vòng ngoài cho tới khi phủ hết bề ngang vách LED dài
    rings = [];
    const limit = Math.min(w * 0.56, 1900 * u) + 160 * u;
    const first = Math.min(640 * u, w * 0.45);
    for (let i = 0, radius = first; i < 5 && (i === 0 || radius < limit); i += 1) {
      const band = (58 + i * 14) * u;
      rings.push({ ...makeRing(radius, band), radius, speed: (i % 2 ? -1 : 1) * (0.032 - i * 0.004) });
      radius += (240 + i * 34) * u;
    }

    const top = w >= h ? 0.725 : 0.74;
    rows = [0, 1, 2, 3].map((i) => {
      const r = (40 + i * 15) * u;
      const y = h * (top + [0, 0.05, 0.105, 0.165][i]);
      return { ...makeRow(r, y, 0.25 + i * 0.25), y: y - r, speed: (i % 2 ? -1 : 1) * (9 + i * 4), phase: i * 1.6, depth: 0.5 + i * 0.3 };
    });
    crests = [];
    rows.forEach((_, row) => {
      const count = Math.max(2, Math.round(w / ((620 - row * 60) * u)));
      for (let i = 0; i < count; i += 1) {
        const x = (i + 0.2 + next() * 0.6) / count;
        // Hai hàng xa nằm ngay dưới lời nhắn: chừa phần giữa
        if (row < 2 && Math.abs(x - 0.5) * w < 480 * u) continue;
        crests.push({ row, x, size: (84 + row * 24) * (0.8 + next() * 0.4) * u, phase: next() * TAU, dir: next() > 0.5 ? 1 : -1 });
      }
    });

    // Quạt đứng giữa các hàng sóng, thưa dần vào giữa để chừa chỗ cho chữ
    const side = (x: number) => Math.min(w * 0.5, x * u);
    fans = [];
    for (const s of [-1, 1]) {
      const push = (row: number, x: number, size: number, dim: number, tilt = 0) =>
        fans.push({ row, x: w / 2 + s * x, size: Math.min(size * u, w * 0.4), tilt: tilt * s, phase: next() * TAU, dim, flip: s });
      push(0, side(500), 230, 0.42);
      push(0, side(860), 330, 0.36, 0.05);
      push(1, side(330), 210, 0.34);
      push(2, w >= h ? side(740) : w * 0.36, 590, 0, 0.03);
      // Vách dài: rải thêm quạt ra tới mép
      for (let x = 1180; x * u < w / 2 + 120 * u; x += 420) push(x % 840 === 340 ? 0 : 2, x * u, x % 840 === 340 ? 340 : 560, x % 840 === 340 ? 0.36 : 0);
    }

    stars = Array.from({ length: Math.min(260, Math.round((w * h) / (9000 * u * u))) }, () => ({
      x: next(),
      y: next() ** 1.2 * 0.66,
      r: (0.8 + next() * 2) * u,
      phase: next() * TAU,
      tw: 0.6 + next() * 1.8,
    }));
    glints = Array.from({ length: Math.min(110, Math.round(w / (20 * u))) }, () => ({
      x: next(),
      y: next(),
      len: (40 + next() * 190) * u,
      phase: next() * TAU,
      speed: 0.4 + next(),
    }));
  };

  const drawFan = (ctx: Ctx, fan: (typeof fans)[number], t: number, camX: number, camY: number) => {
    const image = images.get("fan-navy");
    if (!image) return;
    const row = rows[fan.row];
    const height = (fan.size * image.naturalHeight) / image.naturalWidth;
    ctx.save();
    ctx.translate(fan.x + camX * row.depth, row.y + row.h * 0.34 + camY * row.depth + Math.sin(t * 0.6 + fan.phase) * 6 * u);
    ctx.rotate(fan.tilt + 0.022 * Math.sin(t * 0.45 + fan.phase));
    // Quạt khẽ khép mở
    ctx.scale(fan.flip * (1 + 0.018 * Math.sin(t * 0.5 + fan.phase)), 1);
    if (blue && !fan.dim) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.34;
      ctx.drawImage(blue, -fan.size * 0.75, -height * 1.25, fan.size * 1.5, height * 1.6);
      ctx.restore();
    }
    // Quạt xa chìm trong sương đêm
    if (fan.dim) ctx.filter = `brightness(${1 - fan.dim})`;
    ctx.drawImage(image, -fan.size / 2, -height, fan.size, height);
    ctx.restore();
  };

  return {
    ready,
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      // Khung nhỏ vẽ gấp đôi cho nét; màn lớn vẽ đúng cỡ để không tốn bộ nhớ
      scale = Math.max(1, Math.min(2, 2560 / w));
      glow ??= glowSprite("255,236,178", 256);
      blue ??= glowSprite("86,156,255", 256);
      build();
      meteors = Array.from({ length: Math.max(4, Math.round(w / (420 * u))) }, (_, i) => ({
        x: random(),
        y: rand(0.04, 0.36),
        length: rand(90, 190) * u,
        delay: i * 1.3 + random() * 2,
        every: rand(6, 11),
      }));
      dust = Array.from({ length: Math.min(130, Math.round((w * h) / (26000 * u * u))) }, () => ({
        x: random(),
        y: random(),
        r: rand(1, 3.2) * u,
        speed: rand(0.006, 0.02),
        phase: random() * TAU,
        tw: rand(0.7, 2.2),
      }));
    },
    draw(ctx, t) {
      if (!glow || !blue || !moon || !crest || !rows.length) return;
      const camX = Math.sin(t * 0.16) * 24 * u;
      const camY = Math.sin(t * 0.12 + 1) * 8 * u;
      const water = rows[0].y + 40 * u;
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.5);

      const base = ctx.createLinearGradient(0, 0, 0, h);
      base.addColorStop(0, "#020b30");
      base.addColorStop(0.68, "#1a57ad");
      base.addColorStop(1, "#06143c");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const sky = images.get("fan-sky");
      if (sky) {
        // Chân núi luôn nằm ngay trên mặt nước
        const bottom = water + 46 * u;
        const k = Math.max((w + 60 * u) / sky.naturalWidth, (bottom + 20 * u) / sky.naturalHeight);
        ctx.drawImage(sky, (w - sky.naturalWidth * k) / 2 + camX * 0.12, bottom - sky.naturalHeight * k + camY * 0.12, sky.naturalWidth * k, sky.naturalHeight * k);
      }

      ctx.fillStyle = "#ffffff";
      for (const s of stars) {
        ctx.globalAlpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.tw + s.phase));
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const m of meteors) {
        const life = (((t + m.delay) % m.every) + m.every) % m.every;
        if (life > 1.5) continue;
        const k = life / 1.5;
        const x = w * m.x - k * 420 * u;
        const y = h * m.y + k * 250 * u;
        const tail = m.length * Math.sin(k * Math.PI);
        const g = ctx.createLinearGradient(x, y, x + tail, y - tail * 0.6);
        g.addColorStop(0, `rgba(255,255,255,${0.95 * Math.sin(k * Math.PI)})`);
        g.addColorStop(1, "rgba(160,205,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 3 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + tail, y - tail * 0.6);
        ctx.stroke();
      }

      // Trăng và quầng sáng
      const disc = fanMoon(w / h);
      const r = (h * disc.radius) / 100;
      const mx = w / 2 + camX * 0.15;
      const my = (h * disc.y) / 100 + camY * 0.15;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.42 + 0.1 * pulse;
      ctx.drawImage(glow, mx - r * 3, my - r * 3, r * 6, r * 6);
      ctx.restore();
      ctx.drawImage(moon, mx - r, my - r, r * 2, r * 2);

      // Vòng hồi văn quay quanh một tâm, vòng xen kẽ ngược chiều
      const cy = h * (w >= h ? 0.52 : 0.46);
      rings.forEach((ring, i) => {
        ctx.save();
        ctx.translate(w / 2 + camX * (0.25 + i * 0.12), cy + camY * (0.25 + i * 0.12));
        ctx.rotate(t * ring.speed + i * 0.4);
        ctx.drawImage(ring.canvas, -ring.size / 2, -ring.size / 2, ring.size, ring.size);
        ctx.restore();
      });

      // Mặt nước
      const sea = ctx.createLinearGradient(0, water, 0, h);
      sea.addColorStop(0, "#1d5cb4");
      sea.addColorStop(0.45, "#0d2f74");
      sea.addColorStop(1, "#050f33");
      ctx.fillStyle = sea;
      ctx.fillRect(0, water + camY * 0.4, w, h - water + 20 * u);

      rows.forEach((row, i) => {
        for (const fan of fans) if (fan.row === i) drawFan(ctx, fan, t, camX, camY);
        const run = (((t * row.speed * u) % row.period) + row.period) % row.period;
        const dy = Math.sin(t * 0.8 + row.phase) * 5 * u + camY * row.depth;
        // Ngọn sóng nhô lên sau hàng vảy
        for (const c of crests) {
          if (c.row !== i || !crest) continue;
          const beat = t * 0.9 + c.phase;
          const s = c.size * (0.9 + 0.16 * Math.sin(beat));
          ctx.save();
          ctx.translate(c.x * w + Math.sin(t * 0.3 + c.phase) * 26 * u + camX * row.depth, row.y + s * 0.42 + dy);
          ctx.rotate(0.08 * Math.sin(beat));
          ctx.scale(c.dir, 1);
          ctx.drawImage(crest, -s / 2, -s, s, s);
          ctx.restore();
        }
        ctx.drawImage(row.canvas, run - row.period * 1.5 + camX * row.depth, row.y + dy, row.w, row.h);
        // Dải sáng xanh ở chân sóng
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.22 + 0.06 * Math.sin(t * 0.7 + i);
        ctx.drawImage(blue as HTMLCanvasElement, -w * 0.1, row.y + row.h * 0.42 + dy, w * 1.2, 90 * u);
        ctx.restore();
      });

      // Mặt nước gần: vệt trăng lấp lánh
      const near = rows[3].y + rows[3].h * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.3 + 0.08 * pulse;
      ctx.drawImage(glow, w / 2 - 460 * u, near - 50 * u, 920 * u, (h - near) * 1.4 + 60 * u);
      ctx.strokeStyle = "#d8ebff";
      ctx.lineCap = "round";
      ctx.lineWidth = 2.4 * u;
      for (const g of glints) {
        const x = g.x * w + Math.sin(t * 0.3 + g.phase) * 16 * u;
        const y = near + 30 * u + g.y * Math.max(0, h - near - 40 * u);
        const center = 1 - Math.min(1, Math.abs(x - w / 2) / (620 * u));
        ctx.globalAlpha = (0.1 + 0.5 * center) * (0.5 + 0.5 * Math.sin(t * g.speed + g.phase));
        ctx.beginPath();
        ctx.moveTo(x - g.len / 2, y);
        ctx.lineTo(x + g.len / 2, y);
        ctx.stroke();
      }
      for (const d of dust) {
        const y = (((d.y - t * d.speed) % 1) + 1) % 1;
        ctx.globalAlpha = 0.7 * (0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * d.tw + d.phase)));
        ctx.drawImage(glow, w * d.x - d.r * 3, h * y - d.r * 3, d.r * 6, d.r * 6);
      }
      ctx.restore();
    },
  };
};
