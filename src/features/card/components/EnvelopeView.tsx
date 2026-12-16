"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import type { WidgetElement } from "@/types/editor";
import {
  envelopeBackSvg,
  envelopeFlapSvg,
  envelopeFrontSvg,
  envelopeLayout,
  envelopeSealSvg,
  shade,
  widgetEnvelope,
} from "@/features/card/utils/envelope";

interface Props {
  element: WidgetElement;
  /** Ép trạng thái (xem trước trong bảng cài đặt); bỏ trống = theo cách mở đã chọn */
  forceOpen?: boolean;
}

const EASE = "cubic-bezier(0.22, 0.8, 0.3, 1)";

/** Lớp SVG dựng sẵn: màu đã lọc chỉ còn mã hex, chữ đã thoát ký tự XML (xem utils/envelope). */
const Svg: React.FC<{ markup: string; style: React.CSSProperties }> = ({ markup, style }) => (
  <div aria-hidden style={{ position: "absolute", lineHeight: 0, ...style }} dangerouslySetInnerHTML={{ __html: markup }} />
);

/**
 * Phong bì trong thân thiệp: cuộn tới (hoặc chạm) thì nắp lật lên, dấu sáp mờ đi, thiệp ảnh trượt ra.
 * Thứ tự lớp: lòng phong bì → (nắp đã mở) → thiệp → túi trước → (nắp đang đóng) → dấu sáp.
 */
const EnvelopeView: React.FC<Props> = ({ element, forceOpen }) => {
  const { width: W, height: H } = element.size;
  const settings = widgetEnvelope(element);
  const L = envelopeLayout(W, H);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const open = forceOpen ?? opened;
  const tap = settings.openOn === "tap";

  useEffect(() => {
    const node = ref.current;
    if (tap || forceOpen !== undefined || !node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOpened(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [tap, forceOpen]);

  const layers = useMemo(
    () => ({
      back: envelopeBackSvg(W, L.E, settings, `b${uid}`),
      front: envelopeFrontSvg(W, L.E, settings, `f${uid}`),
      flapOuter: envelopeFlapSvg(W, L.flapDepth, settings.paperColor, `o${uid}`),
      flapInner: envelopeFlapSvg(W, L.flapDepth, settings.liningColor, `i${uid}`, true),
      seal: envelopeSealSvg(L.seal.r, settings.sealColor, settings.sealText, element.fontFamily),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- settings là object mới mỗi lần render
    [W, L.E, L.flapDepth, L.seal.r, uid, settings.paperColor, settings.liningColor, settings.sealColor, settings.sealText, element.fontFamily],
  );

  const sealSize = L.seal.r * 2.3;
  // Mở: nắp lật trước, thiệp trượt ra sau. Đóng: ngược lại.
  const flapTransition = open
    ? `transform 0.7s ${EASE}, z-index 0s linear 0.35s`
    : `transform 0.6s ${EASE} 0.55s, z-index 0s linear 0.85s`;
  const cardTransition = open ? `transform 0.95s ${EASE} 0.5s` : `transform 0.6s ${EASE}`;

  return (
    <div
      ref={ref}
      role={tap ? "button" : undefined}
      tabIndex={tap ? 0 : undefined}
      aria-label={tap ? (open ? "Đóng phong bì" : "Mở phong bì") : undefined}
      onClick={tap ? () => setOpened((v) => !v) : undefined}
      onKeyDown={
        tap
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpened((v) => !v);
              }
            }
          : undefined
      }
      style={{ position: "absolute", inset: 0, perspective: W * 3, cursor: tap ? "pointer" : undefined }}
    >
      <Svg markup={layers.back} style={{ left: 0, top: L.top, width: W, height: L.E, zIndex: 1 }} />

      {/* Thiệp ảnh */}
      <div
        style={{
          position: "absolute",
          left: L.card.x,
          top: 0,
          width: L.card.width,
          height: L.card.height,
          zIndex: 2,
          padding: Math.max(4, L.card.width * 0.03),
          background: "#ffffff",
          borderRadius: 4,
          boxShadow: "0 4px 14px rgba(0,0,0,0.18)",
          transform: `translateY(${open ? L.card.openY : L.card.closedY}px)`,
          transition: cardTransition,
        }}
      >
        {settings.image && (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh người dùng, kích thước tuỳ ý
          <img
            src={settings.image}
            alt=""
            draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 2, display: "block" }}
          />
        )}
      </div>

      <Svg markup={layers.front} style={{ left: 0, top: L.top, width: W, height: L.E, zIndex: 3 }} />

      {/* Nắp: lật quanh mép trên thân phong bì; mặt trong là màu lót */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: L.top,
          width: W,
          height: L.flapDepth,
          transformOrigin: "50% 0",
          transformStyle: "preserve-3d",
          transform: `rotateX(${open ? 180 : 0}deg)`,
          zIndex: open ? 0 : 4,
          transition: flapTransition,
          filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.12))",
        }}
      >
        <Svg markup={layers.flapOuter} style={{ inset: 0, backfaceVisibility: "hidden" }} />
        <Svg
          markup={layers.flapInner}
          style={{ inset: 0, backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
        />
      </div>

      {/* Dấu sáp */}
      <Svg
        markup={layers.seal}
        style={{
          left: W / 2 - sealSize / 2,
          top: L.seal.cy - sealSize / 2,
          width: sealSize,
          height: sealSize,
          zIndex: 5,
          opacity: open ? 0 : 1,
          transform: `scale(${open ? 0.6 : 1})`,
          transition: open ? "opacity 0.3s ease, transform 0.3s ease" : "opacity 0.3s ease 0.9s, transform 0.3s ease 0.9s",
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.25))",
        }}
      />

      {tap && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: L.E * 0.1,
            zIndex: 5,
            textAlign: "center",
            fontSize: Math.max(11, W * 0.036),
            letterSpacing: 0.5,
            color: shade(settings.paperColor, -0.55),
            opacity: open ? 0 : 0.85,
            transition: "opacity 0.3s ease",
            pointerEvents: "none",
          }}
        >
          Chạm để mở thiệp
        </div>
      )}
    </div>
  );
};

export default EnvelopeView;
