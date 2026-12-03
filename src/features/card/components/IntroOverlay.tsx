"use client";

import React from "react";
import type { IntroSettings, IntroStyle } from "@/types/editor";
import { GateIntro, isGateIntro } from "./GateIntro";

export const DEFAULT_INTRO: IntroSettings = {
  style: "gate-ivory",
  title: "Minh Anh & Hoàng Nam",
  subtitle: "Trân trọng kính mời",
  buttonText: "Mở thiệp",
  color: "#f3e3d8",
  textColor: "#5b3a2e",
};

// Thiệp cũ lưu kiểu phong bì / rèm vẽ bằng CSS (đã bỏ): hiển thị bằng màn mở cửa dùng ảnh gần giống nhất
const LEGACY_STYLE: Partial<Record<IntroStyle, IntroStyle>> = {
  envelope: "gate-ivory",
  curtain: "gate-floral",
};

export const normalizeIntroStyle = (style?: IntroStyle | null): IntroStyle =>
  style && isGateIntro(style) ? style : (style && LEGACY_STYLE[style]) || DEFAULT_INTRO.style;

/**
 * Màn chào khách trước khi vào thiệp: khách chạm thì hai cánh (ảnh) mở ra.
 * Lần chạm này cũng là "tương tác đầu tiên" nên nhạc nền bắt đầu phát luôn.
 * `preview` = hiển thị trong khung nhỏ của editor (không khoá cuộn trang).
 */
export const IntroOverlay: React.FC<{ intro: IntroSettings; preview?: boolean; onDone?: () => void }> = ({ intro, ...rest }) => (
  <GateIntro intro={{ ...intro, style: normalizeIntroStyle(intro.style) }} {...rest} />
);
