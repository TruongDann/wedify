"use client";

import React, { useEffect, useRef } from "react";
import type { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import type { LedParticleEffect } from "./led";
import { sequence } from "./sceneKit";

// Hiệu ứng hạt của màn hình LED (tsParticles): pháo hoa, tim bay, giấy màu, tuyết, bong bóng, đom đóm.
// Thư viện chỉ tải khi màn hình có dùng hiệu ứng hạt. Cỡ và tốc độ tính theo `u` = chiều cao / 1080,
// số hạt theo tỉ lệ khung, nên khung xem trước nhỏ và vách LED 4K trông giống nhau.

let enginePromise: Promise<Engine> | null = null;

const loadEngine = () =>
  (enginePromise ??= (async () => {
    const [engine, slim, heart, tilt, roll, wobble] = await Promise.all([
      import("@tsparticles/engine"),
      import("@tsparticles/slim"),
      import("@tsparticles/shape-heart"),
      import("@tsparticles/updater-tilt"),
      import("@tsparticles/updater-roll"),
      import("@tsparticles/updater-wobble"),
    ]);
    const { tsParticles } = engine;
    await slim.loadSlim(tsParticles, false);
    await heart.loadHeartShape(tsParticles, false);
    await tilt.loadTiltUpdater(tsParticles, false);
    await roll.loadRollUpdater(tsParticles, false);
    await wobble.loadWobbleUpdater(tsParticles, false);
    return tsParticles;
  })());

const FESTIVE = ["#ff6b8b", "#ffd166", "#7bdff2", "#b8f2a0", "#ffffff", "#c3a6ff"];

interface Scale {
  /** px màn hình theo chiều cao 1080 */
  u: number;
  /** Số hạt nhân theo độ rộng khung so với 16:9 */
  n: (count: number) => number;
}

const optionsFor = (effect: LedParticleEffect, accent: string, { u, n }: Scale): ISourceOptions => {
  const base: ISourceOptions = {
    fullScreen: { enable: false },
    background: { color: { value: "transparent" } },
    detectRetina: true,
    fpsLimit: 60,
    pauseOnBlur: false,
    pauseOnOutsideViewport: true,
  };
  switch (effect) {
    case "snow":
      return {
        ...base,
        particles: {
          number: { value: n(150) },
          color: { value: "#ffffff" },
          shape: { type: "circle" },
          opacity: { value: { min: 0.35, max: 0.95 } },
          size: { value: { min: 1.5 * u, max: 4.5 * u } },
          move: { enable: true, direction: "bottom", speed: { min: 0.6 * u, max: 1.8 * u }, straight: false, outModes: { default: "out" } },
          wobble: { enable: true, distance: 12 * u, speed: { min: 4, max: 10 } },
        },
      };
    case "hearts":
      return {
        ...base,
        particles: {
          number: { value: n(28) },
          color: { value: [accent, "#ff7aa2", "#ffb3c7", "#ffffff"] },
          shape: { type: "heart" },
          opacity: { value: { min: 0.55, max: 0.95 } },
          size: { value: { min: 7 * u, max: 16 * u } },
          rotate: { value: { min: -25, max: 25 }, animation: { enable: true, speed: 4, sync: false } },
          move: { enable: true, direction: "top", speed: { min: 0.8 * u, max: 2 * u }, straight: false, outModes: { default: "out" } },
          wobble: { enable: true, distance: 16 * u, speed: { min: 4, max: 9 } },
        },
      };
    case "confetti":
      return {
        ...base,
        particles: {
          number: { value: n(110) },
          color: { value: [accent, ...FESTIVE] },
          shape: { type: ["square", "circle"] },
          opacity: { value: 1 },
          size: { value: { min: 3 * u, max: 7 * u } },
          rotate: { value: { min: 0, max: 360 }, direction: "random", animation: { enable: true, speed: 30 } },
          tilt: { enable: true, direction: "random", value: { min: 0, max: 360 }, animation: { enable: true, speed: 60 } },
          roll: { enable: true, darken: { enable: true, value: 25 }, speed: { min: 15, max: 25 } },
          wobble: { enable: true, distance: 20 * u, speed: { min: -15, max: 15 } },
          move: { enable: true, direction: "bottom", speed: { min: 1.5 * u, max: 3.5 * u }, straight: false, outModes: { default: "out" } },
        },
      };
    case "bubbles":
      return {
        ...base,
        particles: {
          number: { value: n(34) },
          color: { value: ["#ffffff", accent] },
          shape: { type: "circle" },
          opacity: { value: { min: 0.08, max: 0.25 } },
          stroke: { width: 1.4 * u, color: { value: "#ffffff" }, opacity: 0.55 },
          size: { value: { min: 8 * u, max: 30 * u } },
          move: { enable: true, direction: "top", speed: { min: 0.4 * u, max: 1.2 * u }, straight: false, outModes: { default: "out" } },
          wobble: { enable: true, distance: 10 * u, speed: { min: 3, max: 7 } },
        },
      };
    case "fireflies":
      return {
        ...base,
        particles: {
          number: { value: n(70) },
          color: { value: [accent, "#fff1a8"] },
          shape: { type: "circle" },
          opacity: { value: { min: 0.1, max: 1 }, animation: { enable: true, speed: 0.8, sync: false } },
          size: { value: { min: 1.2 * u, max: 3.2 * u } },
          shadow: { enable: true, blur: 10 * u, color: { value: accent } },
          move: { enable: true, direction: "none", random: true, speed: { min: 0.3 * u, max: 0.9 * u }, straight: false, outModes: { default: "out" } },
        },
      };
    case "fireworks":
      // Không có hạt sẵn: mỗi chùm nổ thêm hạt tại một điểm (burst), hạt bay toả tròn, rơi theo trọng lực rồi tắt dần
      return {
        ...base,
        particles: {
          number: { value: 0 },
          color: { value: FESTIVE },
          shape: { type: "circle" },
          size: { value: { min: 1.8 * u, max: 3.8 * u } },
          // Mờ dần từ 1 về 0 rồi biến mất (min phải nhỏ hơn max, không thì hạt bị huỷ ngay)
          opacity: { value: { min: 0, max: 1 }, animation: { enable: true, speed: 0.7, startValue: "max", destroy: "min", sync: false } },
          life: { count: 1, duration: { value: { min: 1.2, max: 2 } } },
          shadow: { enable: true, blur: 6 * u, color: { value: "#ffffff" } },
          move: {
            enable: true,
            direction: "none",
            speed: { min: 8 * u, max: 20 * u },
            decay: 0.04,
            gravity: { enable: true, acceleration: 5 * u, maxSpeed: 40 * u },
            straight: false,
            outModes: { default: "destroy" },
          },
        },
      };
  }
};

type BurstContainer = Container;

/** Một chùm pháo hoa một màu ở vị trí ngẫu nhiên (nửa trên khung) */
const burst = (container: BurstContainer, accent: string, random: () => number = Math.random) => {
  const colors = [accent, ...FESTIVE];
  const color = colors[Math.floor(random() * colors.length)];
  const { width, height } = container.canvas.size;
  const position = { x: width * (0.12 + random() * 0.76), y: height * (0.12 + random() * 0.42) };
  const count = 90 + Math.round(random() * 50);
  for (let i = 0; i < count; i += 1) container.particles.addParticle(position, { color: { value: color } });
};

const widthScale = (width: number, height: number): Scale => {
  const widthFactor = Math.min(3, Math.max(0.5, width / height / (16 / 9)));
  return { u: height / 1080, n: (count) => Math.round(count * widthFactor) };
};

/** Mỗi khung hạt một id riêng: tsParticles nạp trùng id thì huỷ khung đang có (phần tử không có id bị coi là id rỗng) */
let containerCount = 0;
const nextContainerId = () => `led-particles-${(containerCount += 1)}`;

/**
 * Hạt cho file MP4: không chạy theo đồng hồ trình duyệt mà nhích từng bước `dt`, số ngẫu nhiên theo seed.
 * Hai bản cùng seed, cùng số bước vẽ ra giống hệt nhau (xem videoExport).
 */
export const createParticlePainter = async (effect: LedParticleEffect, accent: string, width: number, height: number, seed: number) => {
  const [engine, { setRandom }] = await Promise.all([loadEngine(), import("@tsparticles/engine")]);
  const next = sequence(seed);
  // Nguồn ngẫu nhiên của tsParticles là chung cho cả trang: chỉ đổi trong lúc chạy đồng bộ rồi trả lại
  const seeded = (work: () => void) => {
    setRandom(next);
    try {
      work();
    } finally {
      setRandom();
    }
  };
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;top:0;left:-20000px;width:${width}px;height:${height}px;pointer-events:none`;
  document.body.appendChild(host);
  const options = optionsFor(effect, accent, widthScale(width, height));
  const particles = options.particles as { number: { value: number } };
  const count = particles.number.value;
  const container = (await engine.load({
    id: nextContainerId(),
    element: host,
    // Bắt đầu với 0 hạt rồi tự thêm bên dưới để vị trí ban đầu theo seed
    options: { ...options, particles: { ...particles, number: { value: 0 } }, autoPlay: false, detectRetina: false, pauseOnOutsideViewport: false } as ISourceOptions,
  })) as BurstContainer | undefined;
  const canvas = container?.canvas.element;
  if (!container || !canvas) {
    host.remove();
    throw new Error("Không dựng được hiệu ứng, hãy thử lại hoặc chọn hiệu ứng khác");
  }
  seeded(() => {
    for (let i = 0; i < count; i += 1) container.particles.addParticle();
  });
  let untilBurst = 0;
  const step = (dt: number) =>
    seeded(() => {
      if (effect === "fireworks") {
        untilBurst -= dt;
        if (untilBurst <= 0) {
          burst(container, accent, next);
          untilBurst += 0.65 + next() * 0.9;
        }
      }
      container.particles.draw({ value: dt * 1000, factor: dt * 60 });
    });
  // Pháo hoa bắt đầu từ trời trống: chạy trước vài giây để khung đầu đã có chùm đang nở
  if (effect === "fireworks") for (let i = 0; i < 75; i += 1) step(1 / 30);
  return {
    canvas,
    step,
    dispose() {
      container.destroy();
      host.remove();
    },
  };
};

interface LedParticlesProps {
  effect: LedParticleEffect;
  accent: string;
  /** Khung tĩnh (thumbnail): chạy một nhịp rồi dừng */
  paused?: boolean;
}

export const LedParticles: React.FC<LedParticlesProps> = ({ effect, accent, paused = false }) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = paused || reduced;
    let container: BurstContainer | undefined;
    let disposed = false;
    let loadedHeight = 0;
    let timers: number[] = [];

    const clearTimers = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };

    const start = async () => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const engine = await loadEngine();
      if (disposed) return;
      clearTimers();
      container?.destroy();
      loadedHeight = rect.height;
      const scale = widthScale(rect.width, rect.height);
      container = (await engine.load({ id: nextContainerId(), element: host, options: optionsFor(effect, accent, scale) })) as BurstContainer | undefined;
      if (disposed) {
        container?.destroy();
        return;
      }
      if (effect === "fireworks") {
        if (still) {
          for (let i = 0; i < 3; i += 1) burst(container!, accent);
        } else {
          const next = () => {
            if (disposed || !container) return;
            burst(container, accent);
            timers.push(window.setTimeout(next, 650 + Math.random() * 900));
          };
          next();
        }
      }
      // Ảnh thu nhỏ: để hạt kịp bay vào khung rồi dừng
      if (still) timers.push(window.setTimeout(() => container?.pause(), effect === "fireworks" ? 450 : 1200));
    };

    // Khung đổi cỡ nhiều (đổi tỉ lệ, phóng to): dựng lại để cỡ hạt khớp độ phân giải mới
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      if (!loadedHeight || Math.abs(height - loadedHeight) / loadedHeight > 0.2) void start();
    });
    observer.observe(host);

    return () => {
      disposed = true;
      observer.disconnect();
      clearTimers();
      container?.destroy();
    };
  }, [effect, accent, paused]);

  return <div ref={hostRef} aria-hidden className="pointer-events-none absolute inset-0 size-full [&>canvas]:pointer-events-none" />;
};
