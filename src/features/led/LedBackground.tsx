"use client";

import React, { useEffect, useRef } from "react";
import type { LedTheme } from "./led";
import type { Led3DTheme } from "./LedScene3D";
import { TAU, glowSprite, rand, random, seededScene, type Scene } from "./sceneKit";
import { cloudScene } from "./ledCloudScenes";
import { fanScene } from "./ledFanScene";
import { layeredScene } from "./ledLayeredScenes";
import { paperScene } from "./ledPaperScenes";
import { lanternScene, lotusScene, peachScene, songhyScene } from "./ledTraditionalScenes";

/** Nền vẽ bằng canvas 2D (nền 3D nằm ở LedScene3D) */
export type LedCanvasTheme = Exclude<LedTheme, Led3DTheme>;
/** Hiệu ứng canvas phủ lên ảnh nền (hiệu ứng hạt nằm ở LedParticles) */
export type LedCanvasEffect = "sparkle" | "petals" | "bokeh";

// Phông nền động của màn hình LED, vẽ bằng canvas 2D. Mỗi cảnh tự dựng lại hạt khi đổi kích thước;
// đơn vị `u` = cạnh ngắn / 1080 nên cảnh trông giống nhau từ khung xem trước nhỏ tới vách LED 4K.

/** Trời đêm: sao nhấp nháy + sao băng thỉnh thoảng vụt qua. */
const starsScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let stars: Array<{ x: number; y: number; r: number; phase: number; speed: number }> = [];
  let meteors: Array<{ x: number; y: number; vx: number; vy: number; life: number; max: number; len: number }> = [];
  let nextMeteor = 0.6;
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      const count = Math.min(700, Math.round((w * h) / (2600 * u * u)));
      stars = Array.from({ length: count }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(0.6, 2.2) * u,
        phase: random() * TAU,
        speed: rand(0.6, 2.2),
      }));
      meteors = [];
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#03061a");
      bg.addColorStop(0.6, "#0b1338");
      bg.addColorStop(1, "#1a1f4f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (const star of stars) {
        ctx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * star.speed + star.phase));
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        const speed = rand(900, 1400) * u;
        const angle = rand(2.55, 2.75); // xuống chéo về bên trái
        meteors.push({
          x: rand(w * 0.3, w * 1.05),
          y: rand(-h * 0.05, h * 0.35),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed, // y canvas hướng xuống
          life: 0,
          max: rand(0.9, 1.4),
          len: rand(160, 280) * u,
        });
        nextMeteor = rand(0.7, 2.2);
      }
      meteors = meteors.filter((m) => m.life < m.max);
      for (const m of meteors) {
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        const fade = Math.sin((m.life / m.max) * Math.PI);
        const norm = Math.hypot(m.vx, m.vy);
        const tx = m.x - (m.vx / norm) * m.len;
        const ty = m.y - (m.vy / norm) * m.len;
        const trail = ctx.createLinearGradient(m.x, m.y, tx, ty);
        trail.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`);
        trail.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = trail;
        ctx.lineWidth = 2.2 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
      }
    },
  };
};

/** Ngân hà: các đám tinh vân trôi chậm + bụi sao xoay quanh tâm theo ba nhánh. */
const galaxyScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let dust: Array<{ r: number; a: number; size: number; speed: number; tint: string }> = [];
  const clouds = [
    { color: "109,59,210", kx: 0.031, ky: 0.023, phase: 0 },
    { color: "43,89,195", kx: 0.022, ky: 0.037, phase: 2.1 },
    { color: "194,65,122", kx: 0.027, ky: 0.019, phase: 4.2 },
    { color: "60,160,200", kx: 0.017, ky: 0.029, phase: 5.3 },
  ];
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      const maxR = Math.hypot(w, h) * 0.55;
      const count = Math.min(900, Math.round((w * h) / (2200 * u * u)));
      dust = Array.from({ length: count }, () => {
        const arm = Math.floor(random() * 3);
        const r = Math.pow(random(), 1.4) * maxR;
        return {
          r,
          a: arm * (TAU / 3) + r / (380 * u) + rand(-0.35, 0.35),
          size: rand(0.5, 1.9) * u,
          speed: 0.02 + 18 / (r / u + 120),
          tint: random() < 0.7 ? "255,255,255" : random() < 0.5 ? "214,190,255" : "180,215,255",
        };
      });
    },
    draw(ctx, t, dt) {
      ctx.fillStyle = "#05040f";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const radius = Math.max(w, h) * 0.42;
      for (const cloud of clouds) {
        const cx = w * (0.5 + 0.32 * Math.sin(t * cloud.kx + cloud.phase));
        const cy = h * (0.5 + 0.3 * Math.cos(t * cloud.ky + cloud.phase));
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, `rgba(${cloud.color},0.42)`);
        g.addColorStop(0.5, `rgba(${cloud.color},0.12)`);
        g.addColorStop(1, `rgba(${cloud.color},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      const cx = w / 2;
      const cy = h / 2;
      for (const d of dust) {
        d.a += d.speed * dt * 0.15;
        const x = cx + Math.cos(d.a) * d.r;
        const y = cy + Math.sin(d.a) * d.r * 0.42;
        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
        ctx.fillStyle = `rgba(${d.tint},${0.35 + 0.4 * Math.sin(t * 1.3 + d.r)})`;
        ctx.fillRect(x, y, d.size, d.size);
      }
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

/** Lụa đỏ: các dải lụa vàng uốn lượn (nhiều sợi mảnh chồng lên nhau) + kim tuyến bay lên. */
const silkScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let glitter: Array<{ x: number; y: number; r: number; vy: number; phase: number }> = [];
  const ribbons = [
    { base: 0.28, amp: 0.1, k: 1.6, speed: 0.35, phase: 0 },
    { base: 0.62, amp: 0.13, k: 1.15, speed: -0.28, phase: 1.7 },
    { base: 0.85, amp: 0.08, k: 2.1, speed: 0.22, phase: 3.4 },
  ];
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      const count = Math.min(160, Math.round((w * h) / (16000 * u * u)));
      glitter = Array.from({ length: count }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(0.8, 2.4) * u,
        vy: rand(10, 35) * u,
        phase: random() * TAU,
      }));
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#4a0710");
      bg.addColorStop(0.5, "#8c1324");
      bg.addColorStop(1, "#560915");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
      glow.addColorStop(0, "rgba(255,140,120,0.18)");
      glow.addColorStop(1, "rgba(255,140,120,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.4 * u;
      const steps = 72;
      const span = Math.max(w, h);
      for (const ribbon of ribbons) {
        for (let line = 0; line < 22; line += 1) {
          const offset = (line - 11) * 4.2 * u;
          ctx.strokeStyle = `rgba(242,196,107,${0.05 + 0.06 * Math.sin((line / 22) * Math.PI)})`;
          ctx.beginPath();
          for (let i = 0; i <= steps; i += 1) {
            const x = (i / steps) * w;
            const p = (x / span) * TAU;
            const twist = Math.sin(p * 0.9 + t * 0.3 + ribbon.phase) * (1 + line * 0.06);
            const y =
              h * ribbon.base +
              h * ribbon.amp * Math.sin(p * ribbon.k + t * ribbon.speed + ribbon.phase) +
              offset * twist;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      for (const g of glitter) {
        g.y -= g.vy * dt;
        if (g.y < -5) {
          g.y = h + 5;
          g.x = random() * w;
        }
        ctx.fillStyle = `rgba(255,214,140,${0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + g.phase))})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

/** Hoa rơi: nền kem sáng, đốm sáng mờ và cánh hoa vừa rơi vừa lật. */
/** `withBackground = false`: chỉ vẽ cánh hoa trên nền trong suốt (hiệu ứng phủ lên ảnh nền). */
const petalsScene = (withBackground = true) => (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  const colors = ["#f4a7b9", "#f7c1cc", "#eb8fa6", "#fbd3dc"];
  let petals: Array<{
    x0: number;
    y: number;
    size: number;
    rot: number;
    spin: number;
    flip: number;
    vy: number;
    sway: number;
    swayK: number;
    phase: number;
    color: string;
  }> = [];
  let bokeh: Array<{ x: number; y: number; r: number; phase: number }> = [];
  const makePetal = (y: number) => ({
    x0: random() * w,
    y,
    size: rand(10, 22) * u,
    rot: random() * TAU,
    spin: rand(-1.2, 1.2),
    flip: rand(0.8, 2.2),
    vy: rand(40, 90) * u,
    sway: rand(20, 60) * u,
    swayK: rand(0.4, 1.1),
    phase: random() * TAU,
    color: colors[Math.floor(random() * colors.length)],
  });
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      const count = Math.min(140, Math.round((w * h) / (26000 * u * u)));
      petals = Array.from({ length: count }, () => makePetal(random() * h));
      bokeh = Array.from({ length: 10 }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(80, 220) * u,
        phase: random() * TAU,
      }));
    },
    draw(ctx, t, dt) {
      if (!withBackground) ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#fffaf5");
      bg.addColorStop(1, "#fbe3e8");
      ctx.fillStyle = bg;
      if (withBackground) ctx.fillRect(0, 0, w, h);
      for (const b of withBackground ? bokeh : []) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, `rgba(244,167,185,${0.1 + 0.05 * Math.sin(t * 0.4 + b.phase)})`);
        g.addColorStop(1, "rgba(244,167,185,0)");
        ctx.fillStyle = g;
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      for (const p of petals) {
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        if (p.y > h + p.size * 2) Object.assign(p, makePetal(-p.size * 2));
        const x = p.x0 + Math.sin(t * p.swayK + p.phase) * p.sway;
        const s = p.size;
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * p.flip + p.phase)));
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s);
        ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
};

interface StagePalette {
  top: string;
  bottom: string;
  beam: string;
  dust: string;
  floor: string;
}

const STAGE_SILVER: StagePalette = { top: "#020309", bottom: "#0b1220", beam: "205,222,255", dust: "235,242,255", floor: "185,208,255" };
const STAGE_GOLD: StagePalette = { top: "#050302", bottom: "#181006", beam: "255,212,150", dust: "255,220,150", floor: "255,192,105" };

/** Sân khấu: đèn chiếu rọi từ trên đung đưa chậm, kim tuyến rơi, sàn hạt sáng lấp lánh. */
const stageScene = (pal: StagePalette) => (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let sprite: HTMLCanvasElement | null = null;
  let dust: Array<{ x: number; y: number; vy: number; vx: number; r: number; phase: number; tw: number }> = [];
  let floor: Array<{ x: number; y: number; r: number; phase: number; base: number }> = [];
  const beams = [0.1, 0.28, 0.5, 0.72, 0.9].map((x, i) => ({ x, phase: i * 1.7, speed: 0.16 + i * 0.03, spread: 0.11 + (i % 2) * 0.05 }));
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      sprite ??= glowSprite(pal.dust);
      const dustCount = Math.min(520, Math.round((w * h) / (4200 * u * u)));
      dust = Array.from({ length: dustCount }, () => ({
        x: random() * w,
        y: random() * h,
        vy: rand(16, 60) * u,
        vx: rand(-5, 5) * u,
        r: rand(0.6, 2.1) * u,
        phase: random() * TAU,
        tw: rand(1, 3.2),
      }));
      const floorCount = Math.min(800, Math.round(w / (2 * u)));
      floor = Array.from({ length: floorCount }, () => {
        const a = random() * TAU;
        const d = Math.sqrt(random());
        return {
          x: w / 2 + Math.cos(a) * d * w * 0.5,
          y: h * 0.94 + Math.sin(a) * d * h * 0.07,
          r: rand(0.5, 1.9) * u,
          phase: random() * TAU,
          base: 1 - d * 0.7,
        };
      });
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, pal.top);
      bg.addColorStop(1, pal.bottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const len = h * 1.2;
      for (const beam of beams) {
        const angle = Math.sin(t * beam.speed + beam.phase) * 0.22;
        ctx.save();
        ctx.translate(beam.x * w, -h * 0.04);
        ctx.rotate(angle);
        const g = ctx.createLinearGradient(0, 0, 0, len);
        g.addColorStop(0, `rgba(${pal.beam},0.3)`);
        g.addColorStop(0.55, `rgba(${pal.beam},0.07)`);
        g.addColorStop(1, `rgba(${pal.beam},0)`);
        ctx.fillStyle = g;
        const spread = Math.tan(beam.spread) * len;
        ctx.beginPath();
        ctx.moveTo(-3 * u, 0);
        ctx.lineTo(3 * u, 0);
        ctx.lineTo(spread, len);
        ctx.lineTo(-spread, len);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        if (sprite) {
          ctx.globalAlpha = 0.7;
          ctx.drawImage(sprite, beam.x * w - 40 * u, -40 * u, 80 * u, 80 * u);
          ctx.globalAlpha = 1;
        }
      }
      const haze = ctx.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, Math.max(w, h) * 0.5);
      haze.addColorStop(0, `rgba(${pal.beam},0.07)`);
      haze.addColorStop(1, `rgba(${pal.beam},0)`);
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h * 0.95);
      ctx.scale(1, 0.16);
      const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.55);
      pool.addColorStop(0, `rgba(${pal.floor},0.4)`);
      pool.addColorStop(1, `rgba(${pal.floor},0)`);
      ctx.fillStyle = pool;
      ctx.fillRect(-w, -w, w * 2, w * 2);
      ctx.restore();
      if (sprite) {
        for (const p of floor) {
          ctx.globalAlpha = p.base * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.phase)));
          ctx.drawImage(sprite, p.x - p.r * 3, p.y - p.r * 3, p.r * 6, p.r * 6);
        }
        for (const p of dust) {
          p.y += p.vy * dt;
          p.x += p.vx * dt;
          if (p.y > h * 0.96) {
            p.y = -5;
            p.x = random() * w;
          }
          ctx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * p.tw + p.phase));
          ctx.drawImage(sprite, p.x - p.r * 2.5, p.y - p.r * 2.5, p.r * 5, p.r * 5);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

/** Rèm đèn: dây đèn vàng buông từ trên (ngắn ở giữa để chừa chỗ cho chữ), đốm sáng mờ phía dưới. */
const curtainScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let sprite: HTMLCanvasElement | null = null;
  let strands: Array<{ x: number; len: number; phase: number; bulbs: Array<{ d: number; r: number; phase: number }> }> = [];
  let bokeh: Array<{ x: number; y: number; r: number; phase: number; vx: number }> = [];
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      sprite ??= glowSprite("255,206,135");
      const gap = 30 * u;
      strands = Array.from({ length: Math.ceil(w / gap) + 1 }, (_, i) => {
        const x = i * gap + rand(-6, 6) * u;
        const edge = Math.abs(x / w - 0.5) * 2;
        // Giữa ngắn (≤ ~20% chiều cao) để chừa chỗ cho chữ, hai bên dài dần
        const len = Math.min(h * 0.85, h * rand(0.08, 0.4) * (0.5 + 1.1 * edge * edge));
        const bulbs: Array<{ d: number; r: number; phase: number }> = [];
        for (let d = rand(6, 20) * u; d < len; d += rand(18, 30) * u) {
          bulbs.push({ d, r: rand(1.1, 2.5) * u, phase: random() * TAU });
        }
        return { x, len, phase: random() * TAU, bulbs };
      });
      bokeh = Array.from({ length: 14 }, () => ({
        x: random() * w,
        y: h * rand(0.6, 1),
        r: rand(30, 95) * u,
        phase: random() * TAU,
        vx: rand(-8, 8) * u,
      }));
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#03071a");
      bg.addColorStop(0.6, "#0b1636");
      bg.addColorStop(1, "#111d42");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const band = ctx.createLinearGradient(0, 0, 0, h * 0.3);
      band.addColorStop(0, "rgba(255,196,120,0.1)");
      band.addColorStop(1, "rgba(255,196,120,0)");
      ctx.fillStyle = band;
      ctx.fillRect(0, 0, w, h * 0.3);
      ctx.lineWidth = 0.8 * u;
      ctx.strokeStyle = "rgba(255,214,150,0.12)";
      for (const s of strands) {
        const sway = Math.sin(t * 0.5 + s.phase) * 3 * u;
        ctx.beginPath();
        ctx.moveTo(s.x, 0);
        ctx.quadraticCurveTo(s.x, s.len * 0.6, s.x + sway, s.len);
        ctx.stroke();
        if (!sprite) continue;
        for (const b of s.bulbs) {
          const k = b.d / s.len;
          ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + b.phase));
          ctx.drawImage(sprite, s.x + sway * k * k - b.r * 5, b.d - b.r * 5, b.r * 10, b.r * 10);
        }
      }
      if (sprite) {
        for (const b of bokeh) {
          b.x += b.vx * dt;
          if (b.x < -b.r) b.x = w + b.r;
          if (b.x > w + b.r) b.x = -b.r;
          ctx.globalAlpha = 0.07 + 0.06 * Math.sin(t * 0.5 + b.phase);
          ctx.drawImage(sprite, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

/** Hoàng hôn: trời chiều tím → hồng → cam, mây mềm trôi ngang, vài ngôi sao đầu tối, đốm sáng bay lên. */
const duskScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let cloudImg: HTMLCanvasElement | null = null;
  let sprite: HTMLCanvasElement | null = null;
  let clouds: Array<{ x: number; y: number; cw: number; speed: number; alpha: number }> = [];
  let orbs: Array<{ x: number; y: number; r: number; vy: number; phase: number }> = [];
  let stars: Array<{ x: number; y: number; r: number; phase: number }> = [];
  const makeCloud = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 180;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    for (let i = 0; i < 9; i += 1) {
      const x = 70 + (i / 8) * 372 + rand(-20, 20);
      const y = 105 + rand(-25, 15) - Math.sin((i / 8) * Math.PI) * 30;
      const r = rand(45, 75) * (0.7 + 0.5 * Math.sin((i / 8) * Math.PI));
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,236,240,0.55)");
      g.addColorStop(1, "rgba(255,236,240,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return canvas;
  };
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      cloudImg ??= makeCloud();
      sprite ??= glowSprite("255,200,150");
      clouds = Array.from({ length: 8 }, () => ({
        x: random() * w,
        y: h * rand(0.08, 0.62),
        cw: Math.max(w, h) * rand(0.3, 0.6),
        speed: rand(5, 14) * u,
        alpha: rand(0.3, 0.65),
      }));
      orbs = Array.from({ length: 40 }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(2, 5) * u,
        vy: rand(8, 22) * u,
        phase: random() * TAU,
      }));
      stars = Array.from({ length: 110 }, () => ({
        x: random() * w,
        y: random() * h * 0.38,
        r: rand(0.5, 1.5) * u,
        phase: random() * TAU,
      }));
    },
    draw(ctx, t, dt) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1a1f50");
      bg.addColorStop(0.3, "#4a3777");
      bg.addColorStop(0.56, "#b2638a");
      bg.addColorStop(0.8, "#e08a86");
      bg.addColorStop(1, "#f2b48c");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      const sun = ctx.createRadialGradient(w / 2, h * 1.02, 0, w / 2, h * 1.02, Math.max(w, h) * 0.55);
      sun.addColorStop(0, "rgba(255,220,175,0.6)");
      sun.addColorStop(1, "rgba(255,220,175,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (const s of stars) {
        ctx.globalAlpha = (1 - s.y / (h * 0.38)) * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase)));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }
      if (cloudImg) {
        for (const c of clouds) {
          c.x += c.speed * dt;
          if (c.x > w) c.x = -c.cw;
          ctx.globalAlpha = c.alpha;
          ctx.drawImage(cloudImg, c.x, c.y - c.cw * 0.18, c.cw, c.cw * 0.35);
        }
      }
      if (sprite) {
        ctx.globalCompositeOperation = "lighter";
        for (const o of orbs) {
          o.y -= o.vy * dt;
          if (o.y < -10) {
            o.y = h + 10;
            o.x = random() * w;
          }
          ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.2 + o.phase));
          ctx.drawImage(sprite, o.x + Math.sin(t * 0.6 + o.phase) * 10 * u - o.r * 3, o.y - o.r * 3, o.r * 6, o.r * 6);
        }
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = 1;
    },
  };
};

/** Rèm nhung: hai cánh rèm đỏ có nếp gấp vén ngang hông, diềm rèm phía trên, đèn chùm pha lê, bụi vàng ấm. */
const velvetScene = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let sprite: HTMLCanvasElement | null = null;
  let sparks: Array<{ x: number; y: number; r: number; vy: number; phase: number }> = [];
  let chandeliers: Array<{ x: number; scale: number }> = [];

  const panel = (ctx: CanvasRenderingContext2D, side: -1 | 1, t: number) => {
    const pw = Math.min(w * 0.2, h * 0.42);
    const tieY = h * 0.64;
    const sway = Math.sin(t * 0.4) * 3 * u;
    const inner = (y: number) => {
      const k = Math.exp(-Math.pow((y - tieY) / (h * 0.2), 2));
      return pw * (1 - 0.45 * k) + (y / h) * sway;
    };
    const x0 = side < 0 ? 0 : w - pw;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side < 0 ? 0 : w, 0);
    for (let i = 0; i <= 40; i += 1) {
      const y = (i / 40) * h;
      ctx.lineTo(side < 0 ? inner(y) : w - inner(y), y);
    }
    ctx.lineTo(side < 0 ? 0 : w, h);
    ctx.closePath();
    ctx.clip();
    const folds = 7;
    const g = ctx.createLinearGradient(x0, 0, x0 + pw, 0);
    for (let i = 0; i < folds; i += 1) {
      g.addColorStop(i / folds, "#2a0306");
      g.addColorStop((i + 0.45) / folds, "#86121f");
      g.addColorStop((i + 0.6) / folds, "#a3202d");
    }
    g.addColorStop(1, "#2a0306");
    ctx.fillStyle = g;
    ctx.fillRect(x0 - 10, 0, pw + 20, h);
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "rgba(0,0,0,0.45)");
    shade.addColorStop(0.35, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = shade;
    ctx.fillRect(x0 - 10, 0, pw + 20, h);
    ctx.restore();
    // Dây vén rèm màu vàng
    const tx = side < 0 ? inner(tieY) : w - inner(tieY);
    ctx.strokeStyle = "rgba(233,194,122,0.85)";
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.ellipse(tx - side * 10 * u, tieY, 14 * u, 6 * u, 0, 0, TAU);
    ctx.stroke();
  };

  const chandelier = (ctx: CanvasRenderingContext2D, cx: number, s: number, t: number) => {
    const cy = h * 0.15;
    ctx.strokeStyle = "rgba(233,194,122,0.5)";
    ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - 10 * s);
    ctx.stroke();
    if (!sprite) return;
    ctx.globalCompositeOperation = "lighter";
    for (let tier = 0; tier < 4; tier += 1) {
      const rx = (12 + tier * 11) * s;
      const y = cy + tier * 10 * s;
      const n = 7 + tier * 4;
      for (let i = 0; i <= n; i += 1) {
        const a = (i / n) * Math.PI;
        const x = cx + Math.cos(a) * rx;
        const yy = y + Math.sin(a) * rx * 0.22;
        const r = (1.4 + 0.4 * tier) * s;
        ctx.globalAlpha = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.5 + i * 1.3 + tier));
        ctx.drawImage(sprite, x - r * 4, yy - r * 4, r * 8, r * 8);
        if (tier === 3 && i % 2 === 0) {
          ctx.drawImage(sprite, x - r * 3, yy + 9 * s - r * 3, r * 6, r * 6);
        }
      }
    }
    ctx.globalAlpha = 0.5;
    ctx.drawImage(sprite, cx - 70 * s, cy - 40 * s, 140 * s, 140 * s);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      sprite ??= glowSprite("255,214,150");
      sparks = Array.from({ length: Math.min(160, Math.round((w * h) / (14000 * u * u))) }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(0.8, 2.2) * u,
        vy: rand(6, 22) * u,
        phase: random() * TAU,
      }));
      const ratio = w / h;
      // Đèn chùm dạt ra hai bên, chừa khoảng giữa cho chữ
      const xs = ratio >= 2.5 ? [0.27, 0.4, 0.6, 0.73] : ratio >= 1.3 ? [0.3, 0.7] : [0.5];
      chandeliers = xs.map((x) => ({ x, scale: ratio >= 1.3 ? 0.9 : 0.75 }));
    },
    draw(ctx, t, dt) {
      ctx.fillStyle = "#0d0203";
      ctx.fillRect(0, 0, w, h);
      const spot = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.55);
      spot.addColorStop(0, "rgba(128,38,26,0.6)");
      spot.addColorStop(0.5, "rgba(60,10,10,0.35)");
      spot.addColorStop(1, "rgba(20,3,4,0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
      for (const c of chandeliers) chandelier(ctx, c.x * w, c.scale * u, t);
      if (sprite) {
        ctx.globalCompositeOperation = "lighter";
        for (const p of sparks) {
          p.y -= p.vy * dt;
          if (p.y < -5) {
            p.y = h + 5;
            p.x = random() * w;
          }
          ctx.globalAlpha = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + p.phase));
          ctx.drawImage(sprite, p.x - p.r * 3, p.y - p.r * 3, p.r * 6, p.r * 6);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
      panel(ctx, -1, t);
      panel(ctx, 1, t);
      // Diềm rèm: các vòng võng nối nhau, viền tua vàng
      const swags = Math.max(3, Math.round(w / (h * 0.55)));
      const depth = h * 0.11;
      const sw = w / swags;
      for (let i = 0; i < swags; i += 1) {
        const xa = i * sw;
        const xb = xa + sw;
        const g = ctx.createLinearGradient(0, 0, 0, depth);
        g.addColorStop(0, "#3a0509");
        g.addColorStop(0.6, "#8f1524");
        g.addColorStop(1, "#5e0a14");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(xa - 2, 0);
        ctx.lineTo(xb + 2, 0);
        ctx.quadraticCurveTo((xa + xb) / 2, depth * 2, xa - 2, 0);
        ctx.fill();
        ctx.strokeStyle = "rgba(233,194,122,0.75)";
        ctx.lineWidth = 2 * u;
        ctx.beginPath();
        ctx.moveTo(xb, 0);
        ctx.quadraticCurveTo((xa + xb) / 2, depth * 2, xa, 0);
        ctx.stroke();
      }
      const floorGlow = ctx.createLinearGradient(0, h * 0.8, 0, h);
      floorGlow.addColorStop(0, "rgba(255,170,110,0)");
      floorGlow.addColorStop(1, "rgba(255,170,110,0.12)");
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
    },
  };
};


/** Kim tuyến phủ lên ảnh: hạt vàng nhạt rơi chậm, lấp lánh; nền trong suốt. */
const sparkleEffect = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let sprite: HTMLCanvasElement | null = null;
  let dots: Array<{ x: number; y: number; vy: number; r: number; phase: number; tw: number }> = [];
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      sprite ??= glowSprite("255,236,190");
      dots = Array.from({ length: Math.min(260, Math.round((w * h) / (9000 * u * u))) }, () => ({
        x: random() * w,
        y: random() * h,
        vy: rand(10, 40) * u,
        r: rand(0.8, 2.6) * u,
        phase: random() * TAU,
        tw: rand(1.2, 3),
      }));
    },
    draw(ctx, t, dt) {
      ctx.clearRect(0, 0, w, h);
      if (!sprite) return;
      ctx.globalCompositeOperation = "lighter";
      for (const d of dots) {
        d.y += d.vy * dt;
        if (d.y > h + 5) {
          d.y = -5;
          d.x = random() * w;
        }
        ctx.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * d.tw + d.phase));
        ctx.drawImage(sprite, d.x - d.r * 3, d.y - d.r * 3, d.r * 6, d.r * 6);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

/** Đốm sáng phủ lên ảnh: vòng sáng mềm to nhỏ trôi lên chậm, như ánh nắng qua ống kính. */
const bokehEffect = (): Scene => {
  let w = 0;
  let h = 0;
  let u = 1;
  let sprite: HTMLCanvasElement | null = null;
  let orbs: Array<{ x: number; y: number; r: number; vy: number; phase: number; alpha: number }> = [];
  return {
    resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w, h) / 1080;
      sprite ??= glowSprite("255,246,235");
      orbs = Array.from({ length: 34 }, () => ({
        x: random() * w,
        y: random() * h,
        r: rand(8, 46) * u,
        vy: rand(6, 18) * u,
        phase: random() * TAU,
        alpha: rand(0.12, 0.35),
      }));
    },
    draw(ctx, t, dt) {
      ctx.clearRect(0, 0, w, h);
      if (!sprite) return;
      ctx.globalCompositeOperation = "lighter";
      for (const o of orbs) {
        o.y -= o.vy * dt;
        if (o.y < -o.r) {
          o.y = h + o.r;
          o.x = random() * w;
        }
        ctx.globalAlpha = o.alpha * (0.6 + 0.4 * Math.sin(t * 0.7 + o.phase));
        ctx.drawImage(sprite, o.x + Math.sin(t * 0.4 + o.phase) * 14 * u - o.r, o.y - o.r, o.r * 2, o.r * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

const EFFECTS: Record<LedCanvasEffect, () => Scene> = {
  sparkle: sparkleEffect,
  petals: petalsScene(false),
  bokeh: bokehEffect,
};

const SCENES: Record<LedCanvasTheme, () => Scene> = {
  stage: stageScene(STAGE_SILVER),
  gold: stageScene(STAGE_GOLD),
  curtain: curtainScene,
  dusk: duskScene,
  velvet: velvetScene,
  stars: starsScene,
  galaxy: galaxyScene,
  silk: silkScene,
  petals: petalsScene(true),
  songhy: songhyScene,
  lotus: lotusScene,
  peach: peachScene,
  lantern: lanternScene,
  garden: layeredScene("garden"),
  meadow: layeredScene("meadow"),
  swan: layeredScene("swan"),
  spring: layeredScene("spring"),
  "garden-aisle": layeredScene("garden-aisle"),
  "beach-vow": layeredScene("beach-vow"),
  "evening-party": layeredScene("evening-party"),
  "silk-hall": layeredScene("silk-hall"),
  "glass-house": layeredScene("glass-house"),
  "family-rite": layeredScene("family-rite"),
  chapel: layeredScene("chapel"),
  "hoi-an": layeredScene("hoi-an"),
  ballroom: layeredScene("ballroom"),
  boho: layeredScene("boho"),
  "fan-moon": fanScene,
  "cloud-candy": cloudScene("candy"),
  "cloud-sea": cloudScene("sea"),
  "paper-pink": paperScene("pink"),
  "paper-red": paperScene("red"),
  "paper-moon": paperScene("moon"),
};

/** Cảnh vẽ lặp lại được từ một seed (xuất video): nền động, hoặc hiệu ứng trong suốt phủ lên ảnh nền */
export const createLedScene = (source: { theme: LedCanvasTheme } | { effect: LedCanvasEffect }, seed: number): Scene =>
  seededScene("effect" in source ? EFFECTS[source.effect] : SCENES[source.theme], seed);

/** Giới hạn số điểm ảnh của canvas (~4K) để vách LED lớn vẫn chạy mượt. */
const MAX_PIXELS = 3840 * 2160;

interface LedBackgroundProps {
  theme: LedCanvasTheme;
  /** Có hiệu ứng: vẽ hiệu ứng trong suốt (phủ lên ảnh nền) thay cho nền động `theme` */
  effect?: LedCanvasEffect;
  /** Vẽ một khung hình tĩnh (thumbnail, danh sách) thay vì chạy liên tục */
  paused?: boolean;
  className?: string;
}

export const LedBackground: React.FC<LedBackgroundProps> = ({ theme, effect, paused = false, className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const scene = effect ? EFFECTS[effect]() : SCENES[theme]();
    const still = paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    let time = 0;

    const fit = () => {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(1, rect.width);
      const cssH = Math.max(1, rect.height);
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cssW * cssH * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (cssW * cssH));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize(cssW, cssH);
      if (still) drawStill();
    };
    // Khung tĩnh: chạy vài bước để sao băng / cánh hoa đã vào vị trí
    const drawStill = () => {
      for (let i = 0; i < 24; i += 1) scene.draw(ctx, 2 + i * 0.05, 0.05);
    };
    // Cảnh dùng ảnh: ảnh về thì vẽ lại khung tĩnh. Lỗi tải: giữ màu nền của cảnh
    let disposed = false;
    scene.ready?.then(() => !disposed && still && drawStill()).catch(() => undefined);

    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    fit();

    if (!still) {
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt;
        scene.draw(ctx, time, dt);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    }
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [theme, effect, paused]);

  return <canvas ref={canvasRef} aria-hidden className={`absolute inset-0 block size-full ${className}`} />;
};
