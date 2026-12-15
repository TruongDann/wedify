"use client";

import React, { useMemo } from "react";
import { Image as KonvaImage, Rect } from "react-konva";
import type { WidgetElement } from "@/types/editor";
import { FALLING_KINDS, buildSprites } from "@/features/card/components/FallingEffectLayer";
import { widgetParticle } from "@/features/card/utils/particle";

/** Số giả ngẫu nhiên cố định theo hạt giống, để hình xem trước không nhảy mỗi lần vẽ lại. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/**
 * Hiệu ứng hạt trên trình thiết kế: một khung hình tĩnh rải hạt trong vùng, kèm viền nét đứt
 * để thấy phạm vi. Hạt chuyển động chỉ có ở trang xem thiệp.
 */
const ParticleShape: React.FC<{ element: WidgetElement }> = ({ element }) => {
  const { width, height } = element.size;
  const s = widgetParticle(element);

  const image = useMemo(() => {
    if (typeof document === "undefined" || width < 1 || height < 1) return null;
    const base = s.color || FALLING_KINDS.find((k) => k.kind === s.kind)?.color || "#f7a8bf";
    const sprites = buildSprites(s.kind, base);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const rand = seeded(97);
    for (let i = 0; i < s.density; i++) {
      const z = rand();
      const size = 22 * (0.45 + 0.8 * z);
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.6 * z;
      ctx.translate(rand() * width, rand() * height);
      ctx.rotate(rand() * Math.PI * 2);
      const sprite = sprites[Math.floor(rand() * sprites.length)];
      ctx.drawImage(z < 0.3 ? sprite.soft : sprite.sharp, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    return canvas;
  }, [width, height, s.kind, s.color, s.density]);

  return (
    <>
      <Rect width={width} height={height} stroke="#c0394b" strokeWidth={1} dash={[6, 4]} opacity={0.35} />
      {image && <KonvaImage image={image} width={width} height={height} listening={false} />}
    </>
  );
};

export default ParticleShape;
