"use client";

import React, { useEffect, useRef } from "react";
import { loadGoogleFonts } from "@/utils/fontLoader";
import { LED_FONTS, monogramLetters, type LedContent, type LedScreenData } from "./led";
import { LedBackground } from "./LedBackground";

// Một khung trình chiếu: nền động + chữ, giữ đúng tỉ lệ width/height của màn hình.
// Cỡ chữ theo đơn vị container (cqh / cqw) nên khung xem trước nhỏ và vách LED 4K trông giống hệt nhau.
// Ba bố cục chữ theo các màn LED tiệc cưới phổ biến: tên viết tay, chữ lồng (monogram), chữ in có chân.

let fontsRequested = false;

interface LedStageProps {
  screen: Pick<LedScreenData, "width" | "height" | "theme" | "content">;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Trang sửa: kéo khối chữ để đổi vị trí (giá trị % tâm khối chữ) */
  onMoveText?: (x: number, y: number) => void;
}

/** Cỡ chữ: lấy giá trị nhỏ hơn giữa % chiều cao và % chiều ngang, nhân hệ số người dùng chọn. */
const size = (cqh: number, cqw: number, scale: number) => `calc(min(${cqh}cqh, ${cqw}cqw) * ${scale})`;

const font = {
  label: `"${LED_FONTS.label}", sans-serif`,
  names: `"${LED_FONTS.names}", cursive`,
  date: `"${LED_FONTS.date}", serif`,
  serif: `"${LED_FONTS.serif}", serif`,
};

const Eyebrow: React.FC<{ content: LedContent; scale: number }> = ({ content, scale }) =>
  content.eyebrow ? (
    <div
      style={{
        fontFamily: font.label,
        fontSize: size(4.2, 2.4, scale),
        letterSpacing: "0.38em",
        textTransform: "uppercase",
        color: content.accentColor,
        marginBottom: size(2.5, 1.4, scale),
      }}
    >
      {content.eyebrow}
    </div>
  ) : null;

const Divider: React.FC<{ color: string; scale: number }> = ({ color, scale }) => (
  <div
    style={{
      width: size(14, 8, scale),
      height: "max(1px, 0.25cqh)",
      margin: `${size(3, 1.7, scale)} 0`,
      background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
    }}
  />
);

const DateLine: React.FC<{ content: LedContent; scale: number; divider?: boolean }> = ({ content, scale, divider = true }) =>
  content.date ? (
    <>
      {divider && <Divider color={content.accentColor} scale={scale} />}
      <div style={{ fontFamily: font.date, fontSize: size(6.5, 3.6, scale), letterSpacing: "0.16em", marginTop: divider ? 0 : size(2, 1.1, scale) }}>
        {content.date}
      </div>
    </>
  ) : null;

const Footer: React.FC<{ content: LedContent; scale: number }> = ({ content, scale }) =>
  content.footer ? (
    <div
      style={{
        fontFamily: font.label,
        fontSize: size(3.6, 2, scale),
        letterSpacing: "0.12em",
        marginTop: size(4.5, 2.5, scale),
        opacity: 0.85,
      }}
    >
      {content.footer}
    </div>
  ) : null;

/** Tên viết tay: "Quốc Bảo & Lan Chi" cỡ lớn. */
const ScriptNames: React.FC<{ content: LedContent; scale: number; cqh?: number; cqw?: number }> = ({
  content,
  scale,
  cqh = 19,
  cqw = 10.5,
}) =>
  content.groom || content.bride ? (
    <div
      className="flex flex-wrap items-baseline justify-center"
      style={{ fontFamily: font.names, fontSize: size(cqh, cqw, scale), lineHeight: 1.15, columnGap: "0.25em" }}
    >
      {content.groom && <span>{content.groom}</span>}
      {content.groom && content.bride && content.joiner && (
        <span style={{ color: content.accentColor, fontSize: "0.6em" }}>{content.joiner}</span>
      )}
      {content.bride && <span>{content.bride}</span>}
    </div>
  ) : null;

/** Chữ lồng: hai chữ cái đầu lệch chéo, gạch mảnh ở giữa, trong vòng tròn mảnh màu nhấn. */
const Monogram: React.FC<{ content: LedContent; scale: number }> = ({ content, scale }) => {
  const [first, second] = monogramLetters(content);
  const ring = size(36, 20, scale);
  return (
    <div
      className="relative grid shrink-0 place-items-center rounded-full"
      style={{
        width: ring,
        height: ring,
        border: `max(1px, ${size(0.35, 0.2, scale)}) solid ${content.accentColor}`,
        boxShadow: `0 0 ${size(3, 1.6, scale)} color-mix(in srgb, ${content.accentColor} 35%, transparent)`,
        fontFamily: font.serif,
        fontStyle: "italic",
        fontSize: size(17, 9.5, scale),
        lineHeight: 1,
      }}
    >
      <span className="absolute" style={{ transform: "translate(-26%, -16%)" }}>
        {first}
      </span>
      <span
        className="absolute"
        style={{ width: "max(1px, 0.25cqh)", height: "58%", background: content.accentColor, transform: "rotate(24deg)", opacity: 0.85 }}
      />
      <span className="absolute" style={{ transform: "translate(26%, 16%)" }}>
        {second}
      </span>
    </div>
  );
};

/** Chữ in có chân, giãn rộng: "QUỐC BẢO & LAN CHI". */
const ClassicNames: React.FC<{ content: LedContent; scale: number }> = ({ content, scale }) =>
  content.groom || content.bride ? (
    <div
      className="flex flex-wrap items-center justify-center"
      style={{
        fontFamily: font.serif,
        fontSize: size(11, 5.6, scale),
        letterSpacing: "0.16em",
        lineHeight: 1.1,
        textTransform: "uppercase",
        columnGap: "0.45em",
      }}
    >
      {content.groom && <span>{content.groom}</span>}
      {content.groom && content.bride && content.joiner && (
        <span style={{ fontFamily: font.names, textTransform: "none", letterSpacing: 0, color: content.accentColor, fontSize: "1.25em" }}>
          {content.joiner}
        </span>
      )}
      {content.bride && <span>{content.bride}</span>}
    </div>
  ) : null;

/** Khung sau chữ: kính mờ sáng hoặc tối để chữ nổi trên ảnh nhiều chi tiết. */
const PANEL_STYLE: Record<"light" | "dark", React.CSSProperties> = {
  light: { background: "rgba(255,255,255,0.58)", boxShadow: "0 1cqh 4cqh rgba(80,40,50,0.12)" },
  dark: { background: "rgba(10,8,20,0.42)", boxShadow: "0 1cqh 4cqh rgba(0,0,0,0.25)" },
};

/** Gần đường giữa thì hít vào giữa cho dễ căn. */
const snap = (value: number) => (Math.abs(value - 50) < 1.5 ? 50 : Math.round(Math.min(100, Math.max(0, value)) * 10) / 10);

export const LedStage: React.FC<LedStageProps> = ({ screen, paused, className = "", style, onMoveText }) => {
  const { content } = screen;
  const scale = content.fontScale || 1;
  const layout = content.layout ?? "script";
  const textX = content.textX ?? 50;
  const textY = content.textY ?? 50;
  const textWidth = content.textWidth ?? 88;
  const panel = content.panel ?? "none";
  const effect = content.effect ?? "sparkle";
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; startX: number; startY: number; width: number; height: number } | null>(null);

  useEffect(() => {
    if (fontsRequested) return;
    fontsRequested = true;
    void loadGoogleFonts([LED_FONTS.label, LED_FONTS.names, LED_FONTS.date, LED_FONTS.serif]);
  }, []);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!onMoveText || !rect) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, startX: textX, startY: textY, width: rect.width, height: rect.height };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !onMoveText) return;
    onMoveText(snap(d.startX + ((event.clientX - d.x) / d.width) * 100), snap(d.startY + ((event.clientY - d.y) / d.height) * 100));
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <div
      ref={stageRef}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ aspectRatio: `${screen.width} / ${screen.height}`, containerType: "size", ...style }}
    >
      {content.backdrop ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nền tuỳ ý (có ảnh người dùng tải lên), phủ kín khung */}
          <img
            src={content.backdrop}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: `${content.backdropX ?? 50}% ${content.backdropY ?? 50}%` }}
          />
          {effect !== "none" && <LedBackground theme={screen.theme} effect={effect} paused={paused} />}
        </>
      ) : (
        <LedBackground theme={screen.theme} paused={paused} />
      )}
      <div
        className="absolute flex justify-center"
        style={{ left: `${textX}%`, top: `${textY}%`, width: `${textWidth}%`, transform: "translate(-50%, -50%)" }}
      >
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`flex max-w-full flex-col items-center text-center ${
            onMoveText ? "cursor-move touch-none outline-dashed outline-1 outline-transparent hover:outline-white/70" : ""
          }`}
          style={{
            color: content.textColor,
            textShadow: panel === "light" ? "none" : "0 0.04em 0.35em rgba(0,0,0,0.22)",
            padding: panel === "none" ? size(1.5, 0.8, 1) : `${size(4, 2.2, scale)} ${size(6, 3.4, scale)}`,
            borderRadius: size(3, 1.6, 1),
            backdropFilter: panel === "none" ? undefined : "blur(0.6cqh)",
            ...(panel === "none" ? {} : PANEL_STYLE[panel]),
          }}
        >
          <Eyebrow content={content} scale={scale} />
          {layout === "monogram" ? (
            <>
              <Monogram content={content} scale={scale} />
              <div style={{ marginTop: size(2.5, 1.4, scale) }}>
                <ScriptNames content={content} scale={scale} cqh={8.5} cqw={4.8} />
              </div>
              <DateLine content={content} scale={scale} divider={false} />
            </>
          ) : (
            <>
              {layout === "classic" ? <ClassicNames content={content} scale={scale} /> : <ScriptNames content={content} scale={scale} />}
              <DateLine content={content} scale={scale} />
            </>
          )}
          <Footer content={content} scale={scale} />
        </div>
      </div>
    </div>
  );
};
