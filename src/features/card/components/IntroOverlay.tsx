"use client";

import React from "react";
import type { EditorElement, IntroSettings, IntroStyle } from "@/types/editor";
import { letterCover } from "../utils/letterCover";
import { GateIntro, isGateIntro } from "./GateIntro";
import { LetterIntro, isLetterIntro } from "./LetterIntro";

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
  style && (isGateIntro(style) || isLetterIntro(style)) ? style : (style && LEGACY_STYLE[style]) || DEFAULT_INTRO.style;

/**
 * Màn chào khách trước khi vào thiệp: khách chạm thì hai cánh (ảnh) mở ra, hoặc phong thư mờ đi.
 * Lần chạm này cũng là "tương tác đầu tiên" nên nhạc nền bắt đầu phát luôn.
 * `elements` = nội dung thiệp, để màn phong thư lấy ảnh và tên. `preview` = hiển thị trong khung nhỏ của editor
 * (không khoá cuộn trang).
 */
export const IntroOverlay: React.FC<{
  intro: IntroSettings;
  elements: EditorElement[];
  preview?: boolean;
  onDone?: () => void;
}> = ({ intro, elements, ...rest }) => {
  const settings = { ...intro, style: normalizeIntroStyle(intro.style) };
  return isLetterIntro(settings.style) ? (
    <LetterIntro intro={settings} cover={letterCover(elements)} {...rest} />
  ) : (
    <GateIntro intro={settings} {...rest} />
  );
};
