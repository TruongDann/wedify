"use client";

import React, { useEffect } from "react";
import { loadGoogleFonts } from "@/utils/fontLoader";
import { LED_FONTS, LED_THEMES, isParticleEffect, monogramLetters, type LedContent, type LedScreenData } from "./led";
import { elementColor, type LedElement } from "./ledElements";
import { LedBackground, type LedCanvasEffect, type LedCanvasTheme } from "./LedBackground";
import { LedParticles } from "./LedParticles";
import { LedScene3D, type Led3DTheme } from "./LedScene3D";
import { LedTextInk } from "./LedTextInk";
import { getAnimation } from "@/features/card/components/ElementFrame";
import "@/features/card/components/card.css";

// Một khung trình chiếu: nền động hoặc ảnh nền + chữ, giữ đúng tỉ lệ width/height của màn hình.
// Cỡ chữ theo đơn vị container (cqh / cqw) nên khung xem trước nhỏ và vách LED 4K trông giống hệt nhau.
// Chữ là các phần tử (hộp văn bản, đường kẻ, khung mờ) như editor thiệp; màn hình cũ chưa có phần tử
// thì vẽ khối chữ theo một trong ba bố cục: tên viết tay, chữ lồng (monogram), chữ in có chân.

let fontsRequested = false;

interface LedStageProps {
  screen: Pick<LedScreenData, "width" | "height" | "theme" | "content">;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Trang sửa: nhấn vào một phần tử (chọn, bắt đầu kéo) */
  onElementPointerDown?: (id: string, event: React.PointerEvent) => void;
  /** Trang sửa: nhấn vào chỗ trống (bỏ chọn, kéo vùng chọn) */
  onBackgroundPointerDown?: (event: React.PointerEvent) => void;
  /** Trang sửa: bấm đúp vào hộp văn bản để sửa chữ ngay trên khung */
  onElementDoubleClick?: (id: string) => void;
  /** Phần tử đang sửa chữ trên khung: ẩn đi để ô nhập đè lên */
  hiddenId?: string | null;
  /** text: chỉ chữ trên nền trong suốt · background: chỉ nền và hiệu ứng (chuyển cảnh và xuất video tách hai lớp) */
  layer?: "all" | "text" | "background";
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

/** Khối chữ của màn hình cũ (chưa có phần tử) */
const LegacyText: React.FC<{ content: LedContent }> = ({ content }) => {
  const scale = content.fontScale || 1;
  const layout = content.layout ?? "script";
  const panel = content.panel ?? "none";
  return (
    <div
      className="absolute flex justify-center"
      style={{
        left: `${content.textX ?? 50}%`,
        top: `${content.textY ?? 50}%`,
        width: `${content.textWidth ?? 88}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <div
        className="flex max-w-full flex-col items-center text-center"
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
  );
};

/** Chữ lồng trong vòng tròn: hai chữ lệch chéo, gạch mảnh ở giữa */
const RingLetters: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const [first, second] = monogramLetters({ monogram: text, groom: "", bride: "" });
  if (!second) return <>{first}</>;
  return (
    <>
      <span className="absolute" style={{ transform: "translate(-26%, -16%)" }}>
        {first}
      </span>
      <span
        className="absolute"
        style={{ width: "max(1px, 0.25cqh)", height: "58%", background: accent, transform: "rotate(24deg)", opacity: 0.85 }}
      />
      <span className="absolute" style={{ transform: "translate(26%, 16%)" }}>
        {second}
      </span>
    </>
  );
};

/** Dòng tên: ký tự nối màu nhấn, nhỏ hơn như màn hình cũ */
const NamesText: React.FC<{ text: string; joiner: string; accent: string }> = ({ text, joiner, accent }) => {
  // Chữ nối đứng giữa hai tên, cách bằng dấu cách hoặc xuống dòng (tên xếp nhiều dòng)
  const gaps = joiner ? [` ${joiner} `, `\n${joiner} `, `\n${joiner}\n`] : [];
  const mark = gaps.find((gap) => text.includes(gap));
  if (!mark) return <>{text}</>;
  const at = text.indexOf(mark);
  return (
    <>
      {text.slice(0, at)}
      {mark[0]}
      <span style={{ color: accent, fontSize: "0.6em" }}>{joiner}</span>
      {mark.at(-1)}
      {text.slice(at + mark.length)}
    </>
  );
};

/** Phần nhìn thấy của một phần tử (đo khung này khi canh chữ vào vùng trống của ảnh nền) */
const ElementInk: React.FC<{ element: LedElement; content: LedContent; screenWidth: number; screenHeight: number }> = ({
  element,
  content,
  screenWidth,
  screenHeight,
}) => {
  const color = elementColor(element, content);
  if (element.kind === "line") {
    return (
      <div
        data-led-ink
        style={{ height: `max(1px, ${element.size}cqh)`, background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
      />
    );
  }
  if (element.kind === "panel") {
    return (
      <div
        data-led-ink
        style={{
          height: `${element.size}cqh`,
          borderRadius: "2.5cqh",
          backdropFilter: "blur(0.6cqh)",
          ...PANEL_STYLE[element.box === "dark" ? "dark" : "light"],
        }}
      />
    );
  }
  const ring = element.box === "ring";
  const boxed = element.box === "light" || element.box === "dark";
  // Hộp văn bản thường: vẽ như chữ trên thiệp (nền, viền, bóng, hiệu ứng chữ)
  if (!ring && !boxed) {
    return (
      <LedTextInk element={element} color={color} screenWidth={screenWidth} screenHeight={screenHeight}>
        {element.field === "names" ? <NamesText text={element.text} joiner={content.joiner} accent={content.accentColor} /> : undefined}
      </LedTextInk>
    );
  }
  const style: React.CSSProperties = {
    display: ring ? "inline-grid" : "inline-block",
    maxWidth: "100%",
    verticalAlign: "top",
    fontFamily: `"${element.font}", serif`,
    fontSize: `${element.size}cqh`,
    fontWeight: element.weight,
    fontStyle: element.italic ? "italic" : "normal",
    letterSpacing: `${element.spacing}em`,
    // Giãn chữ thêm khoảng trống sau ký tự cuối: bù bên trái cho cân
    paddingLeft: !ring && !boxed && element.spacing > 0 && element.align === "center" ? `${element.spacing}em` : undefined,
    lineHeight: element.lineHeight,
    textTransform: element.upper ? "uppercase" : "none",
    color,
    textShadow: element.shadow ? "0 0.04em 0.35em rgba(0,0,0,0.22)" : "none",
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    ...(boxed
      ? { padding: "0.3em 0.7em", borderRadius: "0.35em", backdropFilter: "blur(0.6cqh)", ...PANEL_STYLE[element.box as "light" | "dark"] }
      : {}),
    ...(ring
      ? {
          position: "relative",
          placeItems: "center",
          width: "2.1em",
          height: "2.1em",
          borderRadius: "9999px",
          lineHeight: 1,
          border: `max(1px, 0.02em) solid ${content.accentColor}`,
          boxShadow: `0 0 0.18em color-mix(in srgb, ${content.accentColor} 35%, transparent)`,
          letterSpacing: 0,
        }
      : {}),
  };
  return (
    <span data-led-ink style={style}>
      {ring && element.field === "monogram" ? (
        <RingLetters text={element.text} accent={content.accentColor} />
      ) : element.field === "names" ? (
        <NamesText text={element.text} joiner={content.joiner} accent={content.accentColor} />
      ) : (
        element.text
      )}
    </span>
  );
};

/** Hiệu ứng xuất hiện / lặp như trên thiệp (keyframes wc-* trong card.css); dừng ở ảnh thu nhỏ */
const ElementMotion: React.FC<{ element: LedElement; paused?: boolean; children: React.ReactNode }> = ({ element, paused, children }) => {
  const motion = paused ? null : getAnimation(element.animation);
  if (!motion) return <>{children}</>;
  return (
    <div className="wc-anim" style={{ animation: motion.css, transformOrigin: "50% 50%" }}>
      {children}
    </div>
  );
};

export const LedStage: React.FC<LedStageProps> = ({
  screen,
  paused,
  className = "",
  style,
  onElementPointerDown,
  onBackgroundPointerDown,
  onElementDoubleClick,
  hiddenId = null,
  layer = "all",
}) => {
  const { content } = screen;
  const effect = content.effect ?? "sparkle";
  const elements = Array.isArray(content.texts) ? content.texts : null;
  const editable = Boolean(onElementPointerDown);

  useEffect(() => {
    if (fontsRequested) return;
    fontsRequested = true;
    void loadGoogleFonts([LED_FONTS.label, LED_FONTS.names, LED_FONTS.date, LED_FONTS.serif]);
  }, []);

  // Tải font của các hộp văn bản (cả trang trình chiếu)
  const fontKey = elements ? Array.from(new Set(elements.filter((el) => el.kind === "text").map((el) => el.font))).join("|") : "";
  useEffect(() => {
    if (fontKey) void loadGoogleFonts(fontKey.split("|"));
  }, [fontKey]);

  return (
    <div
      data-led-stage
      onPointerDown={onBackgroundPointerDown}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ aspectRatio: `${screen.width} / ${screen.height}`, containerType: "size", ...style }}
    >
      {layer === "text" ? null : content.backdrop ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nền tuỳ ý (có ảnh người dùng tải lên), phủ kín khung */}
          <img
            src={content.backdrop}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: `${content.backdropX ?? 50}% ${content.backdropY ?? 50}%` }}
          />
          {effect !== "none" && !isParticleEffect(effect) && (
            <LedBackground theme="stage" effect={effect as LedCanvasEffect} paused={paused} />
          )}
        </>
      ) : LED_THEMES[screen.theme]?.webgl ? (
        <LedScene3D theme={screen.theme as Led3DTheme} paused={paused} />
      ) : (
        <LedBackground theme={screen.theme as LedCanvasTheme} paused={paused} />
      )}
      {/* Hiệu ứng hạt chạy trên mọi nền (ảnh nền, nền động, nền 3D) */}
      {layer !== "text" && isParticleEffect(effect) && <LedParticles effect={effect} accent={content.accentColor} paused={paused} />}

      {layer === "background" ? null : elements ? (
        elements.map((element) => (
            <div
              key={element.id}
              data-led-el={element.id}
              onPointerDown={
                onElementPointerDown
                  ? (event) => {
                      event.stopPropagation();
                      onElementPointerDown(element.id, event);
                    }
                  : undefined
              }
              onDoubleClick={onElementDoubleClick && element.kind === "text" ? () => onElementDoubleClick(element.id) : undefined}
              className={`absolute ${
                editable ? `touch-none outline-1 outline-transparent hover:outline-primary/70 ${element.locked ? "" : "cursor-move"}` : ""
              }`}
              style={{
                left: `${element.x}%`,
                top: `${element.y}%`,
                width: `${element.width}%`,
                transform: `translate(-50%, -50%)${element.rotation ? ` rotate(${element.rotation}deg)` : ""}`,
                textAlign: element.align,
                opacity: element.opacity,
                outlineStyle: editable ? "solid" : undefined,
                visibility: element.id === hiddenId ? "hidden" : undefined,
              }}
            >
              <ElementMotion element={element} paused={paused}>
                <ElementInk element={element} content={content} screenWidth={screen.width} screenHeight={screen.height} />
              </ElementMotion>
            </div>
        ))
      ) : (
        <LegacyText content={content} />
      )}
    </div>
  );
};
