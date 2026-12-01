"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { elementBox, unionBox } from "@/utils/elementBounds";

/** Độ dày thước (px màn hình) */
export const RULER_SIZE = 20;

// Bước chia (px thiệp) có thể dùng; chọn bước nhỏ nhất mà khoảng nhãn trên màn hình >= 56px
const STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];
const MIN_LABEL_GAP = 56;

// Màu theo token giao diện (canvas 2D không đọc được class Tailwind)
const COLORS = {
  bg: "#FFFFFF",
  line: "#E8E4F5",
  tick: "#A3A5BF",
  text: "#6B6D8C",
  highlight: "rgba(79, 91, 239, 0.12)",
  highlightEdge: "#4F5BEF",
};

interface Props {
  /** Vùng cuộn chứa canvas */
  scrollRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
}

/**
 * Thước kẻ trên + trái như Figma: gốc 0 ở mép trên-trái của thiệp, chạy theo cuộn và zoom,
 * tô vùng đang chọn trên thước. Phủ lên vùng làm việc, không bắt chuột.
 */
export const CanvasRulers: React.FC<Props> = ({ scrollRef, zoom }) => {
  const topRef = useRef<HTMLCanvasElement>(null);
  const leftRef = useRef<HTMLCanvasElement>(null);
  const { elements, selectedElementId, selectedElementIds, canvasSettings } = useEditorStore();

  // Khung vùng đang chọn, để tô trên thước
  const selection = useMemo(() => {
    const ids = selectedElementIds.length
      ? selectedElementIds
      : selectedElementId
        ? [selectedElementId]
        : [];
    return unionBox(elements.filter((el) => ids.includes(el.id)).map((el) => elementBox(el)));
  }, [elements, selectedElementId, selectedElementIds]);

  const draw = useCallback(() => {
    const scroller = scrollRef.current;
    const top = topRef.current;
    const left = leftRef.current;
    const page = scroller?.querySelector<HTMLElement>(".canvas-wrapper");
    if (!scroller || !top || !left || !page) return;

    const host = top.parentElement!.getBoundingClientRect();
    const pageRect = page.getBoundingClientRect();
    // Toạ độ màn hình (trong khung thước) của điểm 0 trên thiệp
    const originX = pageRect.left - host.left;
    const originY = pageRect.top - host.top;
    const scale = pageRect.width / (canvasSettings.width || 1);
    const step = STEPS.find((s) => s * scale >= MIN_LABEL_GAP) ?? STEPS[STEPS.length - 1];
    const minor = step / (step % 5 === 0 ? 5 : step % 2 === 0 ? 2 : 1);
    const dpr = window.devicePixelRatio || 1;

    const paint = (canvas: HTMLCanvasElement, horizontal: boolean) => {
      const length = horizontal ? host.width : host.height;
      const w = horizontal ? length : RULER_SIZE;
      const h = horizontal ? RULER_SIZE : length;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, w, h);

      const origin = horizontal ? originX : originY;
      const toScreen = (v: number) => origin + v * scale;

      // Vùng đang chọn
      if (selection) {
        const a = toScreen(horizontal ? selection.left : selection.top);
        const b = toScreen(horizontal ? selection.right : selection.bottom);
        ctx.fillStyle = COLORS.highlight;
        if (horizontal) ctx.fillRect(a, 0, b - a, h);
        else ctx.fillRect(0, a, w, b - a);
      }

      // Vạch chia
      const first = Math.floor(-origin / scale / minor) * minor;
      const last = (length - origin) / scale;
      ctx.strokeStyle = COLORS.tick;
      ctx.lineWidth = 1;
      ctx.font = "500 10px 'SN Pro Variable', system-ui, sans-serif";
      ctx.fillStyle = COLORS.text;
      ctx.textBaseline = "top";
      ctx.beginPath();
      for (let v = first; v <= last; v += minor) {
        const p = Math.round(toScreen(v)) + 0.5;
        const major = Math.abs(v / step - Math.round(v / step)) < 1e-6;
        const len = major ? 8 : 4;
        if (horizontal) {
          ctx.moveTo(p, h);
          ctx.lineTo(p, h - len);
        } else {
          ctx.moveTo(w, p);
          ctx.lineTo(w - len, p);
        }
        if (major) {
          const label = String(Math.round(v));
          if (horizontal) {
            ctx.fillText(label, p + 3, 3);
          } else {
            ctx.save();
            ctx.translate(3, p - 3);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText(label, 0, 0);
            ctx.restore();
          }
        }
      }
      ctx.stroke();

      // Số toạ độ hai đầu vùng chọn, nền trắng che vạch phía sau
      if (selection) {
        const values = horizontal
          ? [selection.left, selection.right]
          : [selection.top, selection.bottom];
        ctx.font = "600 10px 'SN Pro Variable', system-ui, sans-serif";
        values.forEach((v, i) => {
          const p = toScreen(v);
          const label = String(Math.round(v));
          const tw = ctx.measureText(label).width + 6;
          ctx.fillStyle = COLORS.bg;
          if (horizontal) {
            const x = i === 0 ? p - tw : p;
            ctx.fillRect(x, 1, tw, 13);
            ctx.fillStyle = COLORS.highlightEdge;
            ctx.fillText(label, x + 3, 3);
          } else {
            ctx.save();
            ctx.translate(3, i === 0 ? p : p + tw);
            ctx.rotate(-Math.PI / 2);
            ctx.fillRect(0, -2, tw, 13);
            ctx.fillStyle = COLORS.highlightEdge;
            ctx.fillText(label, 3, 0);
            ctx.restore();
          }
          ctx.strokeStyle = COLORS.highlightEdge;
          ctx.beginPath();
          const q = Math.round(p) + 0.5;
          if (horizontal) {
            ctx.moveTo(q, 0);
            ctx.lineTo(q, h);
          } else {
            ctx.moveTo(0, q);
            ctx.lineTo(w, q);
          }
          ctx.stroke();
        });
      }

      // Đường viền phân cách với vùng làm việc
      ctx.fillStyle = COLORS.line;
      if (horizontal) ctx.fillRect(0, h - 1, w, 1);
      else ctx.fillRect(w - 1, 0, 1, h);
    };

    paint(top, true);
    paint(left, false);
  }, [scrollRef, canvasSettings.width, selection]);

  // Vẽ lại khi cuộn, đổi kích thước, hoặc vùng chọn / zoom thay đổi
  useLayoutEffect(() => {
    draw();
  }, [draw, zoom]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    scroller.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(scroller);
    const page = scroller.querySelector(".canvas-wrapper");
    if (page) observer.observe(page);
    // Thiệp được căn giữa và phóng bằng CSS: theo dõi thêm khi chuyển động zoom kết thúc
    scroller.addEventListener("transitionend", schedule);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", schedule);
      scroller.removeEventListener("transitionend", schedule);
      observer.disconnect();
    };
  }, [scrollRef, draw]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 editor-fade-in" aria-hidden>
      <canvas ref={topRef} className="absolute left-0 top-0" />
      <canvas ref={leftRef} className="absolute left-0 top-0" />
      {/* Ô góc che chỗ hai thước giao nhau */}
      <div
        className="absolute left-0 top-0 border-b border-r border-line bg-white"
        style={{ width: RULER_SIZE, height: RULER_SIZE }}
      />
    </div>
  );
};

export default CanvasRulers;
