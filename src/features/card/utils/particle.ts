import type { FallingEffect, FallingKind, ParticleSettings, WidgetElement } from "@/types/editor";

export const DEFAULT_PARTICLE: ParticleSettings = {
  kind: "stars",
  direction: "up",
  density: 24,
  speed: 1,
  color: "",
};

const KINDS: FallingKind[] = ["petals", "hearts", "snow", "leaves", "confetti", "stars"];

export const widgetParticle = (el: WidgetElement): ParticleSettings => {
  const s = { ...DEFAULT_PARTICLE, ...el.particle };
  return {
    kind: KINDS.includes(s.kind) ? s.kind : DEFAULT_PARTICLE.kind,
    direction: s.direction === "down" ? "down" : "up",
    density: Math.min(80, Math.max(4, Number(s.density) || DEFAULT_PARTICLE.density)),
    speed: Math.min(2, Math.max(0.3, Number(s.speed) || 1)),
    color: typeof s.color === "string" && /^#[0-9a-f]{3,8}$/i.test(s.color) ? s.color : "",
  };
};

/** Thông số cho lớp hạt dùng chung với hiệu ứng rơi. */
export const particleEffect = (s: ParticleSettings): FallingEffect =>
  ({ kind: s.kind, density: s.density, speed: s.speed, color: s.color || undefined });
