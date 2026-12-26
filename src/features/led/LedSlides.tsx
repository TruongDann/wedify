"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LED_PAGE_SECONDS, type LedScreenData, type LedTransition } from "./led";
import { backgroundKey, LED_TRANSITION_MS, layerMotion, pageViews, type LayerKind, type LayerRole } from "./ledPages";
import { LedStage } from "./LedStage";

// Phát lần lượt các trang của màn hình LED. Màn hình một trang vẽ như LedStage thường.

const STEPS = 24;
const FILL: React.CSSProperties = { width: "100%", height: "100%", aspectRatio: "auto" };

const Layer: React.FC<{ transition: LedTransition; role: LayerRole | null; layer: LayerKind; children: React.ReactNode }> = ({
  transition,
  role,
  layer,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!role || !ref.current) return;
    const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
      const { opacity, x, scale } = layerMotion(transition, role, layer, step / STEPS);
      return { opacity, transform: `translateX(${x * 100}%) scale(${scale})` };
    });
    const animation = ref.current.animate(frames, { duration: LED_TRANSITION_MS, fill: "both" });
    return () => animation.cancel();
  }, [transition, role, layer]);
  return (
    <div ref={ref} className="absolute inset-0">
      {children}
    </div>
  );
};

interface LedSlidesProps {
  screen: LedScreenData;
  /** Trang phát đầu tiên */
  start?: number;
  /** Phím mũi tên, PageUp / PageDown (bút trình chiếu) để chuyển trang */
  keys?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const LedSlides: React.FC<LedSlidesProps> = ({ screen, start = 0, keys = false, className = "", style }) => {
  const pages = useMemo(() => pageViews(screen), [screen]);
  const count = pages.length;
  // turn: số lần đã chuyển, làm key của lớp chữ để hiệu ứng xuất hiện của chữ chạy lại mỗi lượt
  const [state, setState] = useState<{ index: number; from: number | null; turn: number }>({ index: start, from: null, turn: 0 });
  const index = state.index % count;
  const seconds = pages[index].content.duration ?? LED_PAGE_SECONDS;

  useEffect(() => {
    if (count < 2) return;
    const timer = window.setTimeout(() => setState((now) => ({ index: (now.index + 1) % count, from: now.index % count, turn: now.turn + 1 })), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [count, seconds, state.turn]);

  useEffect(() => {
    if (state.from === null) return;
    const timer = window.setTimeout(() => setState((now) => ({ ...now, from: null })), LED_TRANSITION_MS);
    return () => window.clearTimeout(timer);
  }, [state.from, state.turn]);

  useEffect(() => {
    if (!keys || count < 2) return;
    const onKey = (event: KeyboardEvent) => {
      const step = ["ArrowRight", "ArrowDown", "PageDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key) ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      setState((now) => ({ index: (now.index + step + count) % count, from: now.index % count, turn: now.turn + 1 }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keys, count]);

  if (count < 2) return <LedStage screen={screen} className={className} style={style} />;

  const transition = screen.content.transition ?? "fade";
  const page = pages[index];
  const previous = state.from === null ? null : (pages[state.from] ?? null);
  const pageKey = backgroundKey(page);
  const previousKey = previous && backgroundKey(previous);
  const newBackground = previousKey !== null && previousKey !== pageKey;

  return (
    <div
      data-led-slides={index}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ aspectRatio: `${screen.width} / ${screen.height}`, ...style }}
    >
      {previous && newBackground && (
        <Layer key={previousKey} transition={transition} role="leave" layer="background">
          <LedStage screen={previous} layer="background" style={FILL} />
        </Layer>
      )}
      <Layer key={pageKey} transition={transition} role={newBackground ? "enter" : null} layer="background">
        <LedStage screen={page} layer="background" style={FILL} />
      </Layer>
      {previous && (
        <Layer key={`text-${state.turn - 1}`} transition={transition} role="leave" layer="text">
          <LedStage screen={previous} layer="text" style={FILL} />
        </Layer>
      )}
      <Layer key={`text-${state.turn}`} transition={transition} role={previous ? "enter" : null} layer="text">
        <LedStage screen={page} layer="text" style={FILL} />
      </Layer>
    </div>
  );
};
