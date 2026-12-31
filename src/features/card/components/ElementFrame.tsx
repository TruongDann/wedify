"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimationType, EditorElement, ElementAnimation, TextElement } from "@/types/editor";
import { DEFAULT_APPEAR_DURATION } from "@/constants/animation";
import { OPEN_GIFT_EVENT, getClickAction, scrollToElement } from "../utils/clickAction";
import { type RevealPhase, watchReveal } from "../utils/reveal";
import { safeHref } from "../utils/safeHref";

type Animation = ElementAnimation | undefined;

const BACK_EASE_OUT = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const SINE_IN_OUT = "cubic-bezier(0.37, 0, 0.63, 1)";
const SINE_OUT = "cubic-bezier(0.61, 1, 0.88, 1)";
// Expo-out: vào nhanh, dừng lại rất êm
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** keyframes + easing của hiệu ứng xuất hiện (xem useElementAnimation trong editor). */
const APPEAR: Partial<Record<AnimationType, [keyframes: string, easing: string]>> = {
  fadeIn: ["wc-fade-in", "ease-out"],
  slideIn: ["wc-slide-up", BACK_EASE_OUT],
  slideUp: ["wc-slide-up", EASE_OUT],
  slideDown: ["wc-slide-down", EASE_OUT],
  slideLeft: ["wc-slide-left", EASE_OUT],
  slideRight: ["wc-slide-right", EASE_OUT],
  zoom: ["wc-zoom-in", EASE_OUT],
  bounce: ["wc-bounce-in", "linear"],
};

/** CSS animation tương ứng với hiệu ứng Konva của phần tử. */
export const getAnimation = (animation: Animation): { css: string; appear: boolean } | null => {
  if (!animation?.enabled || animation.type === "none") return null;

  if (!animation.continuous) {
    const appear = APPEAR[animation.type];
    if (!appear) return null;
    const duration = animation.duration ?? DEFAULT_APPEAR_DURATION[animation.type] ?? 1;
    return {
      css: `${appear[0]} ${duration}s ${appear[1]} ${animation.delay ?? 0}s both`,
      appear: true,
    };
  }

  // Chu kỳ lấy từ Math.sin(frame.time * k) trong editor; delay âm để bắt đầu từ vị trí gốc
  const loop: Partial<Record<AnimationType, string>> = {
    pulse: `wc-pulse 628ms ${SINE_IN_OUT} -314ms infinite alternate`,
    shake: `wc-shake 314ms ${SINE_IN_OUT} -157ms infinite alternate`,
    bounce: `wc-float 628ms ${SINE_IN_OUT} -314ms infinite alternate`,
    fadeIn: `wc-breathe 785ms ${SINE_OUT} infinite alternate`,
  };
  const css = loop[animation.type];
  return css ? { css, appear: false } : null;
};

/** Hiệu ứng rút gọn khi khách đang lướt nhanh: cùng kiểu, không chờ, xong sớm */
const QUICK = { duration: 0.45, delay: 0 };

const LINK_STYLE: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "block",
  cursor: "pointer",
};

/** Bọc phần tử theo "Hành động khi bấm": mở liên kết, gọi điện, cuộn tới phần tử, mở hộp quà. */
const withClickAction = (element: EditorElement, children: React.ReactNode) => {
  const action = getClickAction(element);
  switch (action.type) {
    case "link": {
      const href = safeHref(action.url);
      return href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" style={LINK_STYLE}>
          {children}
        </a>
      ) : (
        children
      );
    }
    case "call": {
      const phone = action.phone.replace(/[^\d+]/g, "");
      return phone ? (
        <a href={`tel:${phone}`} style={LINK_STYLE}>
          {children}
        </a>
      ) : (
        children
      );
    }
    case "scroll":
      return (
        <a
          href={`#${action.targetId}`}
          style={LINK_STYLE}
          onClick={(e) => {
            e.preventDefault();
            scrollToElement(action.targetId);
          }}
        >
          {children}
        </a>
      );
    case "gift":
      return (
        <a
          href="#qr-mung-cuoi"
          style={LINK_STYLE}
          onClick={(e) => {
            e.preventDefault();
            window.dispatchEvent(new Event(OPEN_GIFT_EVENT));
          }}
        >
          {children}
        </a>
      );
    default:
      return children;
  }
};

interface ElementFrameProps {
  element: EditorElement;
  width: number;
  height: number;
  children: React.ReactNode;
}

/**
 * Khung chung cho mọi phần tử: vị trí, xoay (quanh góc trên-trái như Konva), độ mờ,
 * hiệu ứng xuất hiện khi cuộn tới và liên kết.
 */
export const ElementFrame: React.FC<ElementFrameProps> = ({
  element,
  width,
  height,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  // Hiệu ứng xuất hiện chỉ gắn vào phần tử trong lúc nó chạy. Trình duyệt tách mỗi phần tử có hiệu ứng thành
  // một lớp riêng trên card đồ họa, nên giữ cả trăm hiệu ứng (đang chờ, đã xong) làm cuộn nhanh bị giật.
  const [phase, setPhase] = useState<"waiting" | RevealPhase>("waiting");

  const settings = (element as TextElement).animation;
  const animation = getAnimation(settings && phase === "quick" ? { ...settings, ...QUICK } : settings);
  const appear = animation?.appear ?? false;
  const waiting = appear && phase === "waiting";

  useEffect(() => {
    const node = ref.current;
    if (!waiting || !node) return;
    return watchReveal(node, setPhase);
  }, [waiting]);

  const content = withClickAction(element, children);

  return (
    <>
      {/* Mốc vô hình để biết khi nào cuộn tới — không dùng chính phần tử vì lúc hiện
          nó bị dời chỗ, thu nhỏ theo hiệu ứng */}
      {waiting && (
        <div
          ref={ref}
          aria-hidden
          style={{
            position: "absolute",
            left: element.position.x,
            top: element.position.y,
            width,
            height,
            // Xoay như phần tử thật, nếu không chữ dọc sát mép thiệp bị coi là nằm ngoài và không bao giờ hiện
            transformOrigin: "0 0",
            transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
            visibility: "hidden",
            pointerEvents: "none",
          }}
        />
      )}
      {/* Lớp ngoài: vị trí + hiệu ứng (trong hệ toạ độ của thiệp, như node.x/y của Konva) */}
      <div
        data-el-id={element.id}
        className={animation ? `wc-anim${waiting ? " wc-waiting" : ""}` : undefined}
        onAnimationEnd={appear ? (e) => e.target === e.currentTarget && setPhase("done") : undefined}
        style={{
          position: "absolute",
          left: element.position.x,
          top: element.position.y,
          width,
          height,
          zIndex: element.zIndex,
          transformOrigin: "0 0",
          // Hiệu ứng hạt chỉ để nhìn: không chặn bấm vào phần tử bên dưới
          pointerEvents: element.type === "widget" && element.widget === "particle" ? "none" : undefined,
          animation: appear && (waiting || phase === "done") ? undefined : animation?.css,
        }}
      >
        {/* Lớp trong: xoay + độ mờ */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transformOrigin: "0 0",
            transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
            opacity: element.opacity,
          }}
        >
          {content}
        </div>
      </div>
    </>
  );
};
