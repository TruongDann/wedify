"use client";

import React, { useEffect, useState } from "react";
import type { IntroSettings, IntroStyle } from "@/types/editor";
import layout from "../gateLayout.json";
import "./card.css";

/**
 * Màn mở thiệp dựng từ các lớp ảnh có sẵn (không vẽ bằng CSS/canvas):
 * con dấu sáp (ảnh nền trong suốt) tách đôi rơi xuống, rồi hai cánh (ảnh đã xoá con dấu) mở ra như cửa.
 * Ảnh và các lớp do scripts/intro-images.mjs tạo; vị trí con dấu nằm trong gateLayout.json.
 */
type GateStyle = Extract<IntroStyle, `gate-${string}`>;
type Frame = "mobile" | "desktop";

const DIR = "/assets/images/intro";

export const GATE_INTROS: ReadonlyArray<{
  style: GateStyle;
  label: string;
  /** Ảnh dọc nhỏ: ô chọn trong editor + dự phòng cuối cùng */
  image: string;
  /** Đường nối hai cánh của ảnh nhỏ, theo bề ngang ảnh (0..1); ảnh theo khung luôn nối ở giữa */
  seam: number;
  /** Màu nền quanh khung dọc trên màn hình rộng, lấy theo tông ảnh */
  backdrop: string;
  /** Màu chữ nhãn "Mở thiệp" cho dễ đọc trên ảnh */
  ink: string;
}> = (
  [
    ["gate-ivory", "Nơ ngà", 0.5, "#e9e4db", "#6b5a48"],
    ["gate-floral", "Hoa nổi", 0.5, "#d6cab9", "#5e4a38"],
    ["gate-olive", "Phong bì rêu", 0.5, "#4f533c", "#f4efe3"],
    ["gate-lace", "Ren rêu", 0.5, "#4c4c36", "#f4efe3"],
  ] as const
).map(([style, label, seam, backdrop, ink]) => ({ style, label, image: `${DIR}/${style}.webp`, seam, backdrop, ink }));

export const isGateIntro = (style?: string | null) => GATE_INTROS.some((g) => g.style === style);

/** Màn hình rộng nằm ngang thì dùng khung ngang phủ kín, còn lại dùng khung dọc */
const WIDE_QUERY = "(min-width: 1024px) and (min-aspect-ratio: 1/1)";
const THUMB_RATIO = 0.55;
const EASE = "cubic-bezier(.65,0,.35,1)";

/** Bộ ảnh đang dùng: theo khung (có thể kèm lớp con dấu) hoặc ảnh nhỏ dự phòng */
type Scene = {
  frame: Frame | null;
  panel: string;
  ratio: number;
  seam: number;
  seal?: { src: string; x: number; y: number; d: number };
};

const loadImage = (src: string) =>
  new Promise<boolean>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });

/** Thử lần lượt: hai cánh + con dấu → ảnh đầy đủ theo khung → ảnh nhỏ */
async function resolveScene(style: GateStyle, frame: Frame, fallback: Scene): Promise<Scene> {
  const base = `${DIR}/${style}-${frame}`;
  const { width, height } = layout.frames[frame];
  const ratio = width / height;
  const seal = (layout.seals as Record<string, Record<Frame, number[]> | undefined>)[style]?.[frame];
  if (seal) {
    const [panelOk, sealOk] = await Promise.all([loadImage(`${base}-panel.webp`), loadImage(`${base}-seal.webp`)]);
    if (panelOk && sealOk) {
      return { frame, panel: `${base}-panel.webp`, ratio, seam: 0.5, seal: { src: `${base}-seal.webp`, x: seal[0], y: seal[1], d: seal[2] } };
    }
  }
  if (await loadImage(`${base}.webp`)) return { frame, panel: `${base}.webp`, ratio, seam: 0.5 };
  return fallback;
}

export const GateIntro: React.FC<{ intro: IntroSettings; preview?: boolean; onDone?: () => void }> = ({
  intro,
  preview = false,
  onDone,
}) => {
  const gate = GATE_INTROS.find((g) => g.style === intro.style) ?? GATE_INTROS[0];
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const [reduced, setReduced] = useState(false);
  const [scene, setScene] = useState<Scene>({ frame: null, panel: gate.image, ratio: THUMB_RATIO, seam: gate.seam });

  // Chọn bộ ảnh theo khung màn hình; đổi lại khi xoay máy / đổi cỡ cửa sổ
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const fallback: Scene = { frame: null, panel: gate.image, ratio: THUMB_RATIO, seam: gate.seam };
    let cancelled = false;
    const pick = () => {
      const frame: Frame = !preview && mq.matches ? "desktop" : "mobile";
      void resolveScene(gate.style, frame, fallback).then((next) => !cancelled && setScene(next));
    };
    pick();
    mq.addEventListener("change", pick);
    return () => {
      cancelled = true;
      mq.removeEventListener("change", pick);
    };
  }, [gate, preview]);

  useEffect(() => {
    if (preview || phase === "gone") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase, preview]);

  // Mốc thời gian (giây) của từng lớp
  const T = reduced
    ? { seal: 0, doors: 0, doorDur: 0, bg: 0, fade: 0, done: 350 }
    : scene.seal
      ? { seal: 0.22, doors: 0.5, doorDur: 1.5, bg: 0.7, fade: 1.8, done: 2350 }
      : { seal: 0, doors: 0.05, doorDur: 1.5, bg: 0.3, fade: 1.35, done: 1900 };

  useEffect(() => {
    if (phase !== "opening") return;
    const timer = setTimeout(() => {
      setPhase("gone");
      onDone?.();
    }, T.done);
    return () => clearTimeout(timer);
  }, [phase, onDone, T.done]);

  if (phase === "gone") return null;
  const opening = phase === "opening";
  const open = () => {
    if (phase !== "closed") return;
    // Người dùng bật "giảm chuyển động" thì chỉ mờ đi, không xoay/rơi
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setPhase("opening");
  };

  // Ảnh dọc trên màn hình rộng: đặt trong khung như điện thoại; còn lại phủ kín
  const boxed = !preview && scene.frame !== "desktop";
  const { seam, seal } = scene;

  // Mỗi cánh chứa nguyên tấm ảnh (rộng bằng cả sân khấu), chỉ để lộ phần của mình
  const door = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    [side]: 0,
    width: `${(side === "left" ? seam : 1 - seam) * 100}%`,
    overflow: "hidden",
    transformOrigin: `${side} center`,
    transition: `transform ${T.doorDur}s ${EASE} ${T.doors}s, filter ${T.doorDur}s ${EASE} ${T.doors}s`,
    transform: opening ? `rotateY(${side === "left" ? -100 : 100}deg)` : "none",
    filter: opening ? "brightness(0.8)" : "none",
    willChange: "transform",
  });
  const doorImage = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    [side]: 0,
    width: `${100 / (side === "left" ? seam : 1 - seam)}%`,
    backgroundImage: `url(${scene.panel})`,
    backgroundSize: "100% 100%",
  });
  // Bóng tối dần ở mép cánh khi cánh xoay ra xa
  const doorShade = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    inset: 0,
    background: `linear-gradient(${side === "left" ? "to left" : "to right"}, rgba(0,0,0,.45), rgba(0,0,0,0) 70%)`,
    opacity: opening ? 1 : 0,
    transition: `opacity ${T.doorDur * 0.6}s ease ${T.doors}s`,
  });
  // Nửa con dấu: tách ra hai bên, xoay và rơi xuống
  const sealHalf = (side: "left" | "right"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    bottom: 0,
    [side]: 0,
    width: "50%",
    overflow: "hidden",
    transformOrigin: side === "left" ? "100% 100%" : "0% 100%",
    transition: `transform .85s cubic-bezier(.55,0,.85,.35) ${T.seal}s, opacity .4s ease ${T.seal + 0.4}s`,
    transform: opening ? `translate(${side === "left" ? -28 : 28}%, 170%) rotate(${side === "left" ? -32 : 32}deg)` : "none",
    opacity: opening ? 0 : 1,
  });

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={intro.buttonText || "Mở thiệp"}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      style={{
        position: preview ? "absolute" : "fixed",
        inset: 0,
        zIndex: 50,
        overflow: "hidden",
        cursor: opening ? "default" : "pointer",
        pointerEvents: opening ? "none" : "auto",
        // Nền quanh khung mờ dần để thấy thiệp phía sau khi cửa mở
        background: opening ? "transparent" : gate.backdrop,
        transition: `background .6s ease ${T.bg}s, opacity .5s ease ${T.fade}s`,
        opacity: opening ? 0 : 1,
        outline: "none",
      }}
    >
      {/* Khung: phủ kín, hoặc khung dọc giữa màn hình rộng khi chỉ có ảnh dọc */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: boxed ? "min(100vw, 500px, 56.25dvh)" : "100%",
          overflow: "hidden",
          containerType: "size",
        }}
      >
        {/* Sân khấu đúng tỉ lệ ảnh, phủ kín khung (như background-size: cover) để các lớp khớp nhau */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: `max(100cqw, calc(100cqh * ${scene.ratio}))`,
            height: `max(100cqh, calc(100cqw / ${scene.ratio}))`,
            perspective: 2000,
          }}
        >
          <div style={door("left")}>
            <div style={doorImage("left")} />
            <div style={doorShade("left")} />
          </div>
          <div style={door("right")}>
            <div style={doorImage("right")} />
            <div style={doorShade("right")} />
          </div>

          {seal ? (
            <div
              className={opening && !reduced ? "wc-gate-press" : undefined}
              style={{
                position: "absolute",
                left: `${seal.x * 100}%`,
                top: `${seal.y * 100}%`,
                width: `${seal.d * 104}%`,
                aspectRatio: "1",
                transform: "translate(-50%, -50%)",
                filter: "drop-shadow(0 6px 10px rgba(0,0,0,.25))",
              }}
            >
              {(["left", "right"] as const).map((side) => (
                <div key={side} style={sealHalf(side)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={seal.src}
                    alt=""
                    draggable={false}
                    style={{ position: "absolute", top: 0, [side]: 0, width: "200%", height: "100%", maxWidth: "none" }}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div
          className={opening ? undefined : "wc-gate-hint"}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "max(36px, calc(env(safe-area-inset-bottom) + 24px))",
            display: "flex",
            justifyContent: "center",
            transition: "opacity .3s ease",
            opacity: opening ? 0 : 1,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              padding: "9px 22px",
              borderRadius: 999,
              border: `1px solid color-mix(in srgb, ${gate.ink} 45%, transparent)`,
              background: `color-mix(in srgb, ${gate.backdrop} 55%, transparent)`,
              backdropFilter: "blur(6px)",
              color: gate.ink,
              fontFamily: '"Cormorant Garamond", "Prata", serif',
              fontSize: 13,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {intro.buttonText || "Mở thiệp"}
          </span>
        </div>
      </div>
    </div>
  );
};
