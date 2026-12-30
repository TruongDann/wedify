"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { fillGuestName, useGuestName } from "@/features/card/utils/guestName";
import type { Template } from "@/types/editor";

const PublicCanvas = dynamic(() => import("./PublicCanvas"), { ssr: false });

interface TemplatePreviewProps {
  template: Template | null;
  /** Chiều rộng khung hiển thị (px). Chiều cao tự tính theo tỉ lệ điện thoại. */
  width?: number;
  height?: number;
  /** Bỏ viền, bo góc, bóng đổ (khi đặt trong khung điện thoại khác) */
  frameless?: boolean;
  /** Tự cuộn chậm từ trên xuống rồi quay lại đầu; dừng khi người xem chạm hoặc rê chuột vào */
  autoScroll?: boolean;
  /** Ảnh đại diện của mẫu, phủ lên khung tới khi thiệp dựng xong để không có lúc nào khung trắng */
  poster?: string;
}

/** Lâu nhất ảnh phủ còn nằm trên khung (ms) */
const POSTER_MAX = 1500;

/** Phần đầu thiệp đã bắt đầu hiện hình, không còn là một màu nền. Đọc trên lưới 12×16 cho nhẹ. */
const hasPicture = (canvas: HTMLCanvasElement): boolean => {
  const context = Object.assign(document.createElement("canvas"), { width: 12, height: 16 }).getContext("2d");
  if (!canvas.width || !context) return false;
  context.drawImage(canvas, 0, 0, canvas.width, (canvas.width * 4) / 3, 0, 0, 12, 16);
  const { data } = context.getImageData(0, 0, 12, 16);
  let min = 255;
  let max = 0;
  for (let i = 0; i < data.length; i += 4) {
    min = Math.min(min, data[i]);
    max = Math.max(max, data[i]);
  }
  return max - min > 36;
};

/** Khung điện thoại xem trước thiệp, cuộn bên trong giống trang xuất bản. */
const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  width = 390,
  height = 780,
  frameless = false,
  autoScroll = false,
  poster,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const guestName = useGuestName();
  // Bản xem trước hiện "Quý khách" như trang thiệp thật, không để lộ mã {khách mời}
  const elements = useMemo(
    () => template?.elements.map((el) => (el.type === "text" ? { ...el, content: fillGuestName(el.content, guestName) } : el)) ?? [],
    [template, guestName],
  );
  // Vùng nhìn thấy cao bằng khung (prop height), nên chỉ cần lưu vị trí cuộn
  const [scrollTop, setScrollTop] = useState(0);

  // Đổi mẫu thì quay về đầu thiệp
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [template]);

  useEffect(() => {
    if (!autoScroll || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pauseUntil = performance.now() + 2500; // để khách xem phần mở đầu trước
    const timer = window.setInterval(() => {
      const node = scrollRef.current;
      if (!node || pausedRef.current || performance.now() < pauseUntil) return;
      if (node.scrollTop + node.clientHeight >= node.scrollHeight - 2) {
        node.scrollTo({ top: 0, behavior: "smooth" });
        pauseUntil = performance.now() + 3000;
        return;
      }
      node.scrollTop += 1;
    }, 28);
    return () => window.clearInterval(timer);
  }, [autoScroll, template]);

  // Ảnh phủ tan ngay khi thiệp bắt đầu hiện hình: sớm hơn thì khung nháy trắng lúc ảnh trên thiệp đang tải,
  // muộn hơn thì che mất hiệu ứng xuất hiện ở màn đầu. Tan chậm dần đều để bù lúc thiệp còn đang hiện lên
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!poster || drawn) return;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const canvas = scrollRef.current?.querySelector<HTMLCanvasElement>(".konvajs-content canvas");
      if ((canvas && hasPicture(canvas)) || performance.now() - started > POSTER_MAX) setDrawn(true);
    }, 50);
    return () => window.clearInterval(timer);
  }, [poster, drawn]);

  // Dừng tự cuộn khi người xem chạm / rê chuột vào khung
  const pauseAutoScroll = () => {
    pausedRef.current = true;
  };
  const resumeAutoScroll = () => {
    pausedRef.current = false;
  };

  return (
    <div
      className={frameless ? "overflow-hidden bg-white" : "overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_10px_40px_rgba(15,23,42,0.18)]"}
      style={{
        width,
        height,
        // Ảnh phủ ngắn hơn khung: phần dưới lấy màu nền của thiệp
        ...(poster && { position: "relative", background: template?.canvasSettings.backgroundColor }),
      }}
    >
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt=""
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 z-10 w-full transition-opacity duration-800 ease-in ${drawn ? "opacity-0" : ""}`}
        />
      )}
      <div
        ref={scrollRef}
        className="scrollbar-hide h-full w-full overflow-y-auto overflow-x-hidden"
        onPointerEnter={pauseAutoScroll}
        onPointerLeave={resumeAutoScroll}
        onTouchStart={pauseAutoScroll}
        onScroll={() => {
          const node = scrollRef.current;
          if (node) setScrollTop(node.scrollTop);
        }}
      >
        {template ? (
          <PublicCanvas
            elements={elements}
            canvasSettings={template.canvasSettings}
            displayWidth={width}
            scrollTop={scrollTop}
            viewportHeight={height}
          />
        ) : null}
      </div>
    </div>
  );
};

export default TemplatePreview;
