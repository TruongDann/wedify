"use client";

import { useEffect } from "react";

/** Ảnh, khung vẽ, video và mọi thứ nằm trong thiệp */
const PROTECTED = "img, canvas, video, [data-card]";
/** Khách vẫn cần lưu mã QR để mở trong ứng dụng ngân hàng, và cần gõ, dán vào ô nhập */
const ALLOWED = 'input, textarea, [contenteditable="true"], [data-allow-copy], img[alt*="QR"]';

const isProtected = (target: EventTarget | null) =>
  target instanceof Element && Boolean(target.closest(PROTECTED)) && !target.closest(ALLOWED);

/**
 * Chặn các cách lưu ảnh và mẫu thiệp quen tay: chuột phải, kéo ảnh ra ngoài, giữ lâu trên điện thoại, Ctrl+S.
 * Chỉ là rào cản: người rành kỹ thuật vẫn chụp màn hình hoặc đọc được dữ liệu trang.
 * Chữ, link và ô nhập ngoài thiệp dùng bình thường.
 */
export function CopyGuard() {
  useEffect(() => {
    const block = (event: Event) => {
      if (isProtected(event.target)) event.preventDefault();
    };
    const blockSave = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "s") event.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    document.addEventListener("keydown", blockSave);
    document.body.classList.add("copy-guard");
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
      document.removeEventListener("keydown", blockSave);
      document.body.classList.remove("copy-guard");
    };
  }, []);

  return null;
}
