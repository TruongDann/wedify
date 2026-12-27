"use client";

import React, { useEffect, useState } from "react";
import type { IntroSettings, IntroStyle } from "@/types/editor";
import { loadGoogleFont } from "@/utils/fontLoader";
import { letterTitle, type LetterCover } from "../utils/letterCover";
import "./card.css";

/**
 * Màn mở thiệp kiểu phong thư: phong bì khép kín có dấu sáp, ảnh cưới kẹp nghiêng bên cạnh và hai bó hoa.
 * Khách chạm thì cả cảnh trôi nhẹ lên rồi mờ đi, nhường chỗ cho thiệp phía sau.
 */
type LetterStyle = Extract<IntroStyle, `letter-${string}`>;
/** [trái, trên, rộng, xoay] theo khung 500 × 560 */
type Spot = readonly [number, number, number, number];

const DIR = "/assets/images/intro";
const SCRIPT = "FTV VIP Brotherside Signature";
const LABEL = "Open Sans Semi Condensed";
const STAGE = { width: 500, height: 560 };

export const LETTER_INTROS: ReadonlyArray<{
  style: LetterStyle;
  label: string;
  seal: string;
  flower: string;
  /** Bó hoa góc trên bên trái và góc dưới bên phải phong bì */
  spots: readonly [Spot, Spot];
}> = [
  {
    style: "letter-calla",
    label: "Thư hoa calla",
    seal: "letter-seal-butterfly",
    flower: "letter-flower-orchid",
    spots: [
      [2, 4, 100, 0],
      [392, 206, 102, 0],
    ],
  },
  {
    style: "letter-rose",
    label: "Thư hoa hồng",
    seal: "letter-seal-gold",
    flower: "letter-flower-rose-paint",
    spots: [
      [2, 50, 128, -14],
      [384, 268, 114, 6],
    ],
  },
  {
    style: "letter-daisy",
    label: "Thư hoa cúc",
    seal: "letter-seal-daisy",
    flower: "letter-flower-daisy",
    spots: [
      [0, 40, 128, -16],
      [378, 286, 122, 14],
    ],
  },
];

export const isLetterIntro = (style?: string | null) => LETTER_INTROS.some((l) => l.style === style);

/** px trong khung 500 → đơn vị theo bề ngang sân khấu, để cảnh co giãn nguyên khối */
const u = (px: number) => `${px / (STAGE.width / 100)}cqw`;

const Layer: React.FC<{ name: string; spot: Spot; shadow?: string }> = ({ name, spot: [left, top, width, rotate], shadow }) => (
  // eslint-disable-next-line @next/next/no-img-element -- lớp ảnh trang trí, kích thước theo khung
  <img
    src={`${DIR}/${name}.webp`}
    alt=""
    draggable={false}
    style={{
      position: "absolute",
      left: u(left),
      top: u(top),
      width: u(width),
      maxWidth: "none",
      height: "auto",
      rotate: `${rotate}deg`,
      filter: shadow,
    }}
  />
);

/** Cảnh phong thư khép kín; dùng cho màn mở và cho ô chọn trong trình thiết kế. */
export const LetterScene: React.FC<{ style: IntroStyle; title: string; hint?: string; subtitle?: string; photo?: string }> = ({
  style,
  title,
  hint = "Nhấp để mở",
  subtitle = "Thiệp mời",
  photo,
}) => {
  const letter = LETTER_INTROS.find((l) => l.style === style) ?? LETTER_INTROS[0];
  useEffect(() => {
    void loadGoogleFont(SCRIPT);
    void loadGoogleFont(LABEL);
  }, []);

  const line = (top: number, size: number, font: string): React.CSSProperties => ({
    position: "absolute",
    left: u(16),
    right: u(16),
    top: u(top),
    margin: 0,
    textAlign: "center",
    fontFamily: `"${font}", sans-serif`,
    fontSize: u(size),
    lineHeight: 1.25,
    color: "#1d1a1a",
  });

  return (
    <div style={{ position: "absolute", inset: 0, containerType: "size", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          flexShrink: 0,
          width: `min(100cqw, ${(STAGE.width / STAGE.height) * 100}cqh)`,
          aspectRatio: `${STAGE.width} / ${STAGE.height}`,
          containerType: "inline-size",
        }}
      >
        <p style={line(26, 42, SCRIPT)}>{hint}</p>
        <Layer name={letter.flower} spot={letter.spots[0]} />
        <Layer name="letter-envelope" spot={[64, 122, 384, 0]} shadow="drop-shadow(0 3px 6px rgba(60,45,30,.16))" />
        <Layer name={letter.seal} spot={[218, 256, 64, 0]} shadow="drop-shadow(0 2px 3px rgba(0,0,0,.25))" />
        {photo && (
          <div
            style={{
              position: "absolute",
              left: u(27),
              top: u(207),
              width: u(172),
              height: u(234),
              boxSizing: "border-box",
              padding: `${u(8)} ${u(8)} ${u(34)}`,
              background: "#f8f6f2",
              boxShadow: "0 3px 10px rgba(40,30,20,.28)",
              rotate: "-8deg",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh người dùng, kích thước tuỳ ý */}
            <img src={photo} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
        <Layer name={letter.flower} spot={letter.spots[1]} />
        <p style={line(446, 42, SCRIPT)}>{subtitle}</p>
        <p style={{ ...line(500, 27, LABEL), textTransform: "uppercase", textWrap: "balance" }}>{title}</p>
      </div>
    </div>
  );
};

/** Giây: cảnh mờ đi, rồi nền trắng mờ đi để thiệp hiện ra */
const FADE = { scene: 0.55, sceneDelay: 0.15, cover: 0.45, coverDelay: 0.6, done: 1100 };

export const LetterIntro: React.FC<{ intro: IntroSettings; cover: LetterCover; preview?: boolean; onDone?: () => void }> = ({
  intro,
  cover,
  preview = false,
  onDone,
}) => {
  const [phase, setPhase] = useState<"closed" | "opening" | "gone">("closed");
  const opening = phase === "opening";

  useEffect(() => {
    if (preview || phase === "gone") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase, preview]);

  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(() => {
      setPhase("gone");
      onDone?.();
    }, FADE.done);
    return () => clearTimeout(timer);
  }, [opening, onDone]);

  if (phase === "gone") return null;
  const open = () => setPhase((p) => (p === "closed" ? "opening" : p));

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
        background: "#ffffff",
        cursor: opening ? "default" : "pointer",
        pointerEvents: opening ? "none" : "auto",
        opacity: opening ? 0 : 1,
        transition: `opacity ${FADE.cover}s ease ${FADE.coverDelay}s`,
        outline: "none",
      }}
    >
      <div className={opening ? "wc-letter wc-letter-open" : "wc-letter"} style={{ transitionDuration: `${FADE.scene}s`, transitionDelay: `${FADE.sceneDelay}s` }}>
        <LetterScene
          style={intro.style}
          title={letterTitle(intro.title, cover)}
          hint={intro.buttonText}
          subtitle={intro.subtitle}
          photo={cover.photo}
        />
      </div>
    </div>
  );
};
