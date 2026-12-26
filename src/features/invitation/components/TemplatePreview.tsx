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
}

/** Khung điện thoại xem trước thiệp, cuộn bên trong giống trang xuất bản. */
const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  width = 390,
  height = 780,
  frameless = false,
  autoScroll = false,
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
      style={{ width, height }}
    >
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
