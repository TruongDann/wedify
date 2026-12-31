"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import type { WidgetElement } from "@/types/editor";
import { HEART_PATH } from "@/features/card/utils/widgetModel";
import {
  envelopeBackSvg,
  envelopeFlapSvg,
  envelopeFrontSvg,
  envelopeLayout,
  envelopeSealSvg,
  flatFlapColor,
  widgetEnvelope,
} from "@/features/card/utils/envelope";

interface Props {
  element: WidgetElement;
  /** Ép trạng thái (xem trước trong bảng cài đặt); bỏ trống = theo cách mở đã chọn */
  forceOpen?: boolean;
}

const EASE = "cubic-bezier(0.22, 0.8, 0.3, 1)";

/** Tim bay lên khi khách chạm mở: [lệch ngang, độ cao, cỡ] theo bề ngang phong bì, [giây chờ] */
const HEARTS = [
  [-0.24, 0.92, 0.12, 0.9],
  [0.12, 1.04, 0.14, 1.15],
  [0.3, 0.84, 0.1, 1.4],
  [-0.08, 1.12, 0.13, 1.7],
  [0.22, 0.98, 0.11, 2],
  [-0.3, 1.02, 0.1, 2.25],
] as const;

/** Lớp SVG dựng sẵn: màu đã lọc chỉ còn mã hex, chữ đã thoát ký tự XML (xem utils/envelope). */
const Svg: React.FC<{ markup: string; style: React.CSSProperties }> = ({ markup, style }) => (
  <div aria-hidden style={{ position: "absolute", lineHeight: 0, ...style }} dangerouslySetInnerHTML={{ __html: markup }} />
);

/**
 * Phong bì trong thân thiệp: cuộn tới thì nắp lật lên, dấu sáp mờ đi, thiệp ảnh trượt ra.
 * Kiểu "chạm để mở": phong bì bồng bềnh chờ khách; mở ra thì dấu sáp ở lại trên túi trước và tim bay lên.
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
      flapOuter: envelopeFlapSvg(W, L.flapDepth, settings.flat ? flatFlapColor(settings.paperColor) : settings.paperColor, `o${uid}`, false, settings.flat),
      flapInner: envelopeFlapSvg(W, L.flapDepth, settings.liningColor, `i${uid}`, true, settings.flat),
      seal: envelopeSealSvg(L.seal.r, settings.sealColor, settings.sealText, element.fontFamily),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- settings là object mới mỗi lần render
    [W, L.E, L.flapDepth, L.seal.r, uid, settings.paperColor, settings.liningColor, settings.sealColor, settings.sealText, settings.flat, element.fontFamily],
  );

  const sealSize = L.seal.r * 2.3;
  const sealHidden = open && !tap;
  // Mở: nắp lật trước, thiệp trượt ra sau. Đóng: ngược lại.
  const flapTransition = open
    ? `transform 0.7s ${EASE}, z-index 0s linear 0.35s`
    : `transform 0.6s ${EASE} 0.55s, z-index 0s linear 0.85s`;
  const cardTransition = open ? `transform 0.95s ${EASE} 0.5s` : `transform 0.6s ${EASE}`;

  const envelope = (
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
      className={tap && forceOpen === undefined ? "wc-envelope-float" : undefined}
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
          opacity: sealHidden ? 0 : 1,
          transform: `scale(${sealHidden ? 0.6 : 1})`,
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
            bottom: L.E * 1.09,
            zIndex: 5,
            textAlign: "center",
            fontSize: Math.max(12, W * 0.074),
            color: element.color,
            opacity: open ? 0 : 1,
            transition: "opacity 0.3s ease",
            pointerEvents: "none",
          }}
        >
          Chạm để mở thiệp
        </div>
      )}

      {tap && opened &&
        HEARTS.map(([dx, dy, size, delay], i) => (
          <svg
            key={i}
            aria-hidden
            viewBox="0 0 1 1"
            width={W * size}
            height={W * size}
            className="wc-envelope-heart"
            style={{
              position: "absolute",
              left: W * (0.5 - size / 2),
              top: L.top + L.E * 0.2,
              zIndex: 6,
              pointerEvents: "none",
              animationDelay: `${delay}s`,
              ["--dx" as string]: `${W * dx}px`,
              ["--dy" as string]: `${-W * dy}px`,
            }}
          >
            <path d={HEART_PATH} fill="#c8102e" />
          </svg>
        ))}
    </div>
  );

  if (!tap || forceOpen !== undefined) return envelope;
  return (
    <>
      <div
        aria-hidden
        className="wc-envelope-shadow"
        style={{
          position: "absolute",
          left: "-4%",
          right: "-4%",
          top: H + L.E * 0.16,
          height: L.E * 0.16,
          background: "radial-gradient(closest-side, rgba(40,30,20,.75), rgba(40,30,20,0))",
        }}
      />
      {envelope}
    </>
  );
};

export default EnvelopeView;
