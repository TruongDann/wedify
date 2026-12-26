"use client";

import React, { useSyncExternalStore } from "react";
import type { TextElement } from "@/types/editor";
import { curveBoxSize, curvePath } from "@/utils/textCurve";
import type { LedElement } from "./ledElements";

// Hộp văn bản của màn hình LED, vẽ y như chữ trên trang xem thiệp (features/card/components/TextView.tsx):
// cùng nền, khoảng đệm, viền, bo góc, đổ bóng và các hiệu ứng chữ bằng lớp chữ chồng nhau.
// Khác thiệp ở đơn vị: số px tính theo độ phân giải thật của màn hình rồi đổi ra cqh,
// nên khung xem trước nhỏ và vách LED 4K trông giống hệt nhau; chiều cao hộp tự theo chữ.
// Khi sửa công thức hiệu ứng ở TextView, sửa cả ở đây.

export const LED_DEFAULT_PADDING: TextElement["padding"] = { top: 0, right: 0, bottom: 0, left: 0 };
export const LED_DEFAULT_BORDER: TextElement["border"] = { width: 0, color: "#000000", style: "solid", position: "all" };
export const LED_DEFAULT_RADIUS: TextElement["borderRadius"] = { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 };
export const LED_DEFAULT_EFFECT: TextElement["textEffect"] = {
  type: "none",
  offset: 50,
  direction: -45,
  blur: 0,
  transparency: 40,
  color: "#000000",
  intensity: 50,
  spread: 50,
  roundness: 0,
  curveAmount: 0,
};
/** Màu tự chọn của chữ nổi 3D: hồng vàng cho kim loại, hồng phấn cho chữ bông */
export const LED_RAISED_COLORS = { metal: "#d08a6e", puffy: "#f5a3bd" } as const;
/** Đổ bóng khi bật lần đầu (màn hình lớn nên bóng rộng hơn thiệp) */
export const LED_DEFAULT_DROP_SHADOW: TextElement["shadow"] = { enabled: false, x: 0, y: 4, blur: 16, color: "rgba(0,0,0,0.3)" };

/** Độ lệch tối đa (em) của bóng, vọng, nhiễu khi kéo "Offset" lên 100 */
const MAX_OFFSET = { shadow: 0.2, echo: 0.16, glitch: 0.08 };

const offsetOf = (offset: number, direction: number) => {
  const radians = (direction * Math.PI) / 180;
  return { x: Math.cos(radians) * offset, y: Math.sin(radians) * offset };
};
const withAlpha = (color: string, alpha: number) =>
  alpha >= 1 ? color : `color-mix(in srgb, ${color} ${Math.max(0, alpha) * 100}%, transparent)`;

interface LayerProps {
  x?: number;
  y?: number;
  fill?: string;
  stroke?: { width: number; color: string };
  opacity?: number;
  textShadow?: string;
  /** Tô chữ bằng dải màu dọc theo từng dòng */
  gradient?: string;
  /** Độ nhoè của cả lớp (px màn hình) */
  blur?: number;
}

let ruler: CanvasRenderingContext2D | null = null;

/** Bề dài dòng chữ (px màn hình) với font đang có trên trang */
const measureText = (text: string, font: string, letterSpacing: number) => {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return text.length * letterSpacing;
  ruler.font = font;
  return ruler.measureText(text).width + Array.from(text).length * letterSpacing;
};

/** Font tải xong thì đo lại */
const onFontsReady = (notify: () => void) => {
  document.fonts.addEventListener("loadingdone", notify);
  return () => document.fonts.removeEventListener("loadingdone", notify);
};

/** Chữ cong như editor thiệp: cung dài đúng bằng dòng chữ, đặt trong hộp theo canh lề của hộp */
const CurvedText: React.FC<{ element: LedElement; color: string; fontPx: number; width: number; amount: number; filter?: string }> = ({
  element,
  color,
  fontPx,
  width,
  amount,
  filter,
}) => {
  const text = element.upper ? element.text.toLocaleUpperCase("vi") : element.text;
  const letterSpacing = element.spacing * fontPx;
  const font = `${element.italic ? "italic " : ""}${element.weight} ${fontPx}px "${element.font}"`;
  const length = useSyncExternalStore(
    onFontsReady,
    () => measureText(text, font, letterSpacing),
    () => text.length * (fontPx * 0.5 + letterSpacing),
  );
  // Dư 2% để chữ cuối dòng không bị cắt vì sai số đo
  const box = curveBoxSize(Math.max(1, length * 1.02), fontPx, amount, element.lineHeight);
  const left = element.align === "center" ? (width - box.width) / 2 : element.align === "right" ? width - box.width : 0;
  const pathId = `led-curve-${element.id}`;
  return (
    <svg data-led-ink viewBox={`0 0 ${width} ${box.height}`} style={{ display: "block", width: "100%", height: "auto", overflow: "visible", filter }}>
      <path id={pathId} d={curvePath(box.width, box.height, fontPx, amount)} transform={`translate(${left} 0)`} fill="none" />
      <text
        fill={color}
        fontFamily={`"${element.font}"`}
        fontSize={fontPx}
        fontWeight={element.weight}
        fontStyle={element.italic ? "italic" : "normal"}
        letterSpacing={letterSpacing}
        dominantBaseline="middle"
      >
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  );
};

export const LedTextInk: React.FC<{
  element: LedElement;
  color: string;
  /** Độ phân giải thật của màn hình (px) */
  screenWidth: number;
  screenHeight: number;
  /** Nội dung dòng chính (vd. tên có chữ nối tô màu nhấn); các lớp hiệu ứng dùng chữ thường */
  children?: React.ReactNode;
}> = ({ element, color, screenWidth, screenHeight, children }) => {
  /** px màn hình → cqh */
  const u = (px: number) => `${Math.round(((px * 100) / screenHeight) * 1000) / 1000}cqh`;
  const fontPx = (element.size * screenHeight) / 100;
  // Hiệu ứng tính theo em (theo cỡ chữ) và đậm hơn thiệp: thiệp đặt lệch / nhòe cỡ 1 px,
  // nhìn từ xa trên màn LED sẽ không thấy gì. em → px màn hình:
  const em = (value: number) => value * fontPx;

  const padding = element.padding ?? LED_DEFAULT_PADDING;
  const border = element.border ?? LED_DEFAULT_BORDER;
  const br = element.radius ?? LED_DEFAULT_RADIUS;
  const effect = element.effect ?? LED_DEFAULT_EFFECT;
  const hasBackground = !!element.background && element.background !== "transparent";
  const hasBorder = border.width > 0 && border.style !== "none";
  const drop = element.dropShadow;
  const shadowOn = drop ? drop.enabled : element.shadow;
  const applyShadowToBox = !!drop && drop.enabled && (hasBackground || hasBorder);
  const shadowCss = (x: number, y: number, blur: number, c: string) => `${u(x)} ${u(y)} ${u(blur)} ${c}`;
  // Chưa chỉnh đổ bóng: bóng mềm mặc định của màn LED (theo cỡ chữ)
  const textShadowNormal =
    !shadowOn || applyShadowToBox ? undefined : drop ? shadowCss(drop.x, drop.y, drop.blur, drop.color) : "0 0.04em 0.35em rgba(0,0,0,0.22)";
  const effectOpacity = 1 - effect.transparency / 100;

  const baseStyle: React.CSSProperties = {
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    textAlign: element.align,
    fontFamily: `"${element.font}", serif`,
    fontSize: `${element.size}cqh`,
    fontWeight: element.weight,
    fontStyle: element.italic ? "italic" : "normal",
    // Số 1 kiểu cổ của Cormorant, Playfair trông như chữ I: ngày cưới dùng số cao đều
    fontVariantNumeric: "lining-nums",
    textDecoration: element.decoration && element.decoration !== "none" ? element.decoration : undefined,
    lineHeight: element.lineHeight,
    letterSpacing: `${element.spacing}em`,
    // Chữ viết tay có dấu cách rất hẹp: dòng đầu nới khoảng giữa các từ để không dính nhau
    wordSpacing: element.field === "eyebrow" && !element.upper ? "0.12em" : undefined,
    // Giãn chữ thêm khoảng trống sau ký tự cuối: bù bên trái cho cân
    paddingLeft: element.spacing > 0 && element.align === "center" ? `${element.spacing}em` : undefined,
    textTransform: element.upper ? "uppercase" : "none",
  };

  // Lớp phụ cũng dựng từ nội dung dòng chính (chữ nối nhỏ hơn) để mọi lớp trùng khít, nhưng theo một màu của lớp
  const plain = React.isValidElement<{ accent?: string }>(children) ? React.cloneElement(children, { accent: "inherit" }) : element.text;

  // Chữ nổi 3D: cả dòng một chất liệu, chữ nối không tô màu nhấn
  const raised = effect.type === "metal" || effect.type === "puffy";

  const layer = (key: string, p: LayerProps) => {
    const main = key === "main";
    const body = main && !raised ? (children ?? element.text) : plain;
    return (
      <div
        key={key}
        aria-hidden={!main || undefined}
        style={{
          ...baseStyle,
          ...(main ? { position: "relative" } : { position: "absolute", inset: 0 }),
          color: p.fill ?? color,
          transform: p.x || p.y ? `translate(${u(p.x || 0)}, ${u(p.y || 0)})` : undefined,
          opacity: p.opacity,
          textShadow: p.textShadow,
          WebkitTextStroke: p.stroke ? `${u(p.stroke.width)} ${p.stroke.color}` : undefined,
          filter: p.blur ? `blur(${u(p.blur)})` : undefined,
          // Nền chỉ tô trong phạm vi hộp: nới hộp ra để nét chữ viết tay vượt dòng không bị cắt
          ...(p.gradient
            ? {
                inset: "-0.6em",
                padding: `0.6em 0.6em 0.6em calc(0.6em + ${baseStyle.paddingLeft ?? "0px"})`,
                backgroundImage: p.gradient,
                backgroundOrigin: "content-box",
                backgroundSize: `100% ${element.lineHeight}em`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }
            : {}),
        }}
      >
        {/* Khung đo khi canh chữ vào ảnh nền: ôm sát chữ nếu hộp không có nền / viền */}
        {main && !hasBackground && !hasBorder ? <span data-led-ink>{body}</span> : body}
      </div>
    );
  };

  const strokeScale = Math.max(0.3, fontPx / 60);
  const renderText = () => {
    switch (effect.type) {
      case "shadow": {
        const o = offsetOf(em((effect.offset / 100) * MAX_OFFSET.shadow), effect.direction);
        return layer("main", { textShadow: shadowCss(o.x, o.y, em((effect.blur / 100) * 0.5), withAlpha(effect.color, effectOpacity)) });
      }
      case "lift": {
        const intensity = effect.intensity / 100;
        return layer("main", { textShadow: shadowCss(0, em(0.03), em(0.05 + intensity * 0.35), withAlpha(effect.color, 0.3 + intensity * 0.7)) });
      }
      case "hollow":
        return layer("main", { fill: "transparent", stroke: { width: (0.5 + effect.intensity / 40) * strokeScale, color } });
      case "splice": {
        const o = offsetOf(em((effect.offset / 100) * MAX_OFFSET.shadow), effect.direction);
        return [
          layer("back", { x: o.x, y: o.y, fill: effect.color, opacity: effectOpacity }),
          layer("main", { fill: "transparent", stroke: { width: (0.5 + effect.intensity / 40) * strokeScale, color } }),
        ];
      }
      case "outline":
        return [
          layer("back", { fill: "transparent", stroke: { width: (0.8 + effect.intensity / 25) * strokeScale, color: effect.color } }),
          layer("main", {}),
        ];
      case "echo": {
        const o = offsetOf(em((effect.offset / 100) * MAX_OFFSET.echo), effect.direction);
        return [
          ...[3, 2, 1].map((i) => layer(`echo-${i}`, { x: o.x * i, y: o.y * i, opacity: effectOpacity * (0.6 / i) })),
          layer("main", {}),
        ];
      }
      case "glitch": {
        const o = offsetOf(em((effect.offset / 100) * MAX_OFFSET.glitch), effect.direction);
        return [
          layer("red", { x: -o.x, y: -o.y, fill: "rgba(255,40,80,0.85)", opacity: effectOpacity }),
          layer("blue", { x: o.x, y: o.y, fill: "rgba(40,200,255,0.85)", opacity: effectOpacity }),
          layer("main", {}),
        ];
      }
      case "neon": {
        // Chữ giữ màu, quầng sáng màu hiệu ứng; "Intensity" = độ rực, "Blur" = độ loang
        const glow = 0.08 + (effect.blur / 100) * 0.3;
        const strength = 0.4 + (effect.intensity / 100) * 0.6;
        return [
          ...[3, 2, 1].map((i) =>
            layer(`glow-${i}`, { fill: effect.color, opacity: effectOpacity * strength * (0.5 / i), textShadow: shadowCss(0, 0, em(glow * i * 1.5), effect.color) }),
          ),
          layer("main", {
            textShadow: [0.5, 1, 2].map((k) => shadowCss(0, 0, em(glow * k), withAlpha(effect.color, effectOpacity * strength))).join(", "),
          }),
        ];
      }
      case "metal": {
        // Chữ kim loại vát cạnh: thân chữ dày xếp nhiều lớp, viền bắt sáng phía trên, mặt chữ phản chiếu theo dòng
        const depth = em(0.02 + (effect.intensity / 100) * 0.09);
        const steps = 12;
        const tone = (percent: number, other: string) => `color-mix(in srgb, ${effect.color} ${percent}%, ${other})`;
        const side = (k: number) => `color-mix(in srgb, ${tone(58, "#2a0f08")} ${100 - k * 55}%, ${tone(30, "#1c0905")})`;
        const wall = Array.from({ length: steps }, (_, i) => {
          const k = (i + 1) / steps;
          return shadowCss(depth * 0.32 * k, depth * k, 0, side(k));
        });
        return [
          layer("wall", {
            fill: side(0),
            textShadow: [...wall, shadowCss(depth * 0.6, depth * 1.7, em(0.07), "rgba(30,8,4,0.5)"), shadowCss(depth, depth * 3, em(0.24), "rgba(30,8,4,0.32)")].join(", "),
          }),
          layer("rim", { x: -em(0.006), y: -em(0.009), fill: tone(22, "#ffffff"), stroke: { width: em(0.012), color: tone(22, "#ffffff") } }),
          layer("main", { fill: "transparent" }),
          layer("face", {
            gradient: `linear-gradient(180deg, ${tone(72, "#ffffff")} 0%, ${tone(20, "#fffaf0")} 26%, ${tone(88, "#ffffff")} 44%, ${tone(76, "#3a1408")} 55%, ${tone(94, "#ffffff")} 68%, ${tone(28, "#fffaf0")} 82%, ${tone(82, "#3a1408")} 100%)`,
          }),
        ];
      }
      case "puffy": {
        // Chữ bông: nét phồng tròn, sáng ở trên, sẫm dần ở mép dưới, như bóng bay hoặc mây
        const swell = em(0.03 + (effect.intensity / 100) * 0.1);
        const tone = (percent: number, other: string) => `color-mix(in srgb, ${effect.color} ${percent}%, ${other})`;
        const dark = tone(62, "#6b2140");
        return [
          layer("shade", {
            y: em(0.03),
            fill: dark,
            stroke: { width: swell * 1.15, color: dark },
            textShadow: [shadowCss(0, em(0.05), em(0.07), "rgba(60,16,36,0.35)"), shadowCss(0, em(0.12), em(0.26), "rgba(60,16,36,0.3)")].join(", "),
          }),
          layer("body", { fill: effect.color, stroke: { width: swell, color: effect.color } }),
          layer("light", { y: -em(0.014), blur: em(0.016), fill: tone(45, "#ffffff"), stroke: { width: swell * 0.5, color: tone(45, "#ffffff") } }),
          layer("main", { x: -em(0.006), y: -em(0.03), blur: em(0.008), fill: "#ffffff", opacity: 0.92 }),
        ];
      }
      case "curve":
        return (
          <CurvedText
            element={element}
            color={color}
            fontPx={fontPx}
            width={Math.max(1, (element.width * screenWidth) / 100 - padding.left - padding.right)}
            amount={effect.curveAmount || 0}
            filter={textShadowNormal && drop ? `drop-shadow(${u(drop.x)} ${u(drop.y)} ${u(drop.blur)} ${drop.color})` : undefined}
          />
        );
      case "none":
      default:
        return layer("main", { textShadow: textShadowNormal });
    }
  };

  const dash = border.style === "none" ? "solid" : border.style;
  const side = (s: TextElement["border"]["position"]) =>
    border.position === "all" || border.position === s ? `${u(border.width)} ${dash} ${border.color}` : undefined;
  const radius = (extra = 0) => `${u(br.topLeft + extra)} ${u(br.topRight + extra)} ${u(br.bottomRight + extra)} ${u(br.bottomLeft + extra)}`;

  return (
    <div
      data-led-ink={hasBackground || hasBorder || undefined}
      style={{
        position: "relative",
        padding: `${u(padding.top)} ${u(padding.right)} ${u(padding.bottom)} ${u(padding.left)}`,
        background: hasBackground ? element.background : undefined,
        borderRadius: radius(),
        boxShadow: applyShadowToBox && drop ? shadowCss(drop.x, drop.y, drop.blur, drop.color) : undefined,
      }}
    >
      {/* Viền nằm giữa mép khung như Konva: lấn ra ngoài nửa độ dày */}
      {hasBorder && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: `calc(${u(border.width / 2)} * -1)`,
            borderTop: side("top"),
            borderRight: side("right"),
            borderBottom: side("bottom"),
            borderLeft: side("left"),
            borderRadius: border.position === "all" ? radius(border.width / 2) : undefined,
            pointerEvents: "none",
          }}
        />
      )}
      <div style={{ position: "relative" }}>{renderText()}</div>
    </div>
  );
};
