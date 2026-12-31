"use client";

import { elementFonts } from "@/features/card/utils/elementFonts";
import React, { useEffect, useMemo, useState } from "react";
import { Stage, Layer, Rect } from "react-konva";
import TextElementComponent from "@/features/editor/elements/TextElement";
import ImageElementComponent from "@/features/editor/elements/ImageElement";
import ShapeElementComponent from "@/features/editor/elements/ShapeElement";
import { useBackgroundImage } from "@/features/editor/hooks/useBackgroundImage";
import { loadGoogleFonts } from "@/utils/fontLoader";
import { parseCssGradient } from "@/utils/gradient";
import { FallingEffectLayer } from "@/features/card/components/FallingEffectLayer";
import { fillGuestName } from "@/features/card/utils/guestName";
import { safeHref } from "@/features/card/utils/safeHref";
import { scrollToElement } from "@/features/card/utils/clickAction";
import ToolElementComponent from "@/features/editor/elements/ToolElement";
import { Group } from "react-konva";
import { Html } from "react-konva-utils";
import WidgetView from "@/features/card/components/WidgetView";
import "@/features/card/components/card.css";
import { ViewerContext, type ViewerData, type WidgetActionProps } from "@/features/card/context/ViewerContext";
import type { CanvasSettings, EditorElement } from "@/types/editor";
import BackgroundVideoShape from "@/features/editor/elements/BackgroundVideoShape";

/** Cài đặt thiệp đọc từ API: thiệp cũ có thể thiếu trường nên đều tuỳ chọn */
export type PublicCanvasSettings = Partial<CanvasSettings>;

const noop = () => undefined;

/** Chỉ chữ và ảnh có liên kết (hyperlink) */
const hyperlinkOf = (el: EditorElement) => (el.type === "text" || el.type === "image" ? el.hyperlink : "");

interface PublicCanvasProps {
  elements: EditorElement[];
  canvasSettings: PublicCanvasSettings;
  /** Chiều rộng hiển thị thực tế (px). Canvas được scale từ chiều rộng thiết kế. */
  displayWidth: number;
  /** Vị trí cuộn & chiều cao vùng nhìn thấy (px màn hình) để chỉ dựng/chạy hiệu ứng khi cuộn tới. */
  scrollTop?: number;
  viewportHeight?: number;
  /** Khách bấm nút tiện ích (tham dự, quà mừng, bản đồ...). */
  onAction?: (action: string, props: WidgetActionProps) => void;
  /** Thay thế {{khoá}} trong chữ, vd. {{guest}} -> tên khách mời. */
  placeholders?: Record<string, string>;
  /** Dữ liệu thiệp cho các tiện ích dạng form (tham dự, sổ lưu bút, quà mừng). */
  viewerData?: ViewerData;
}

/**
 * Render thiệp đã xuất bản bằng chính các element của editor (Konva) nên font, hiệu ứng, bố cục
 * giống hệt editor. Chỉ khác là chỉ đọc (không kéo/chọn) và được scale vừa khung hiển thị.
 */
const PublicCanvas: React.FC<PublicCanvasProps> = ({ elements, canvasSettings, displayWidth, scrollTop = 0, viewportHeight = 900, onAction, placeholders, viewerData }) => {
  const width = Number(canvasSettings.width) || 600;
  const height = Number(canvasSettings.height) || 3200;
  const scale = displayWidth > 0 ? displayWidth / width : 1;

  const bgImage = useBackgroundImage(canvasSettings.backgroundImage ?? null);
  const gradientProps = parseCssGradient(canvasSettings.backgroundColor ?? "", width, height);

  const sortedElements = useMemo(
    () => [...elements].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)),
    [elements],
  );

  // Hiệu ứng "hiện ra khi cuộn": chỉ mount phần tử khi mép trên của nó sắp vào vùng nhìn thấy.
  // Phần tử đã hiện thì giữ nguyên (không chạy lại khi cuộn ngược lên).
  // Lưu mốc xa nhất đã cuộn tới bằng state (cập nhật ngay trong lúc render, xem "storing information from previous renders" của React).
  const limit = (scrollTop + viewportHeight) / scale - 60;
  const [revealedUntil, setRevealedUntil] = useState(0);
  if (limit > revealedUntil) setRevealedUntil(limit);
  const revealLimit = Math.max(revealedUntil, limit);
  const visibleElements = sortedElements.filter((el) => (el.position?.y ?? 0) <= revealLimit);

  // Konva vẽ chữ lên <canvas> nên phải chờ font tải xong rồi mới render, nếu không sẽ dùng font dự phòng.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const families = elements
      .flatMap((el) => (el.type === "tool" ? [el.props?.fontFamily] : elementFonts(el)))
      .map((family) => String(family || ""))
      .filter(Boolean);
    loadGoogleFonts(families).finally(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [elements]);

  const commonProps = {
    isSelected: false,
    onSelect: noop,
    onDragStart: noop,
    onDragMove: noop,
    onDragEnd: noop,
    onTransformEnd: noop,
  };

  // Chỉ bật bắt sự kiện khi thiệp có nút/liên kết để bấm (đỡ tốn tài nguyên vẽ lớp "hit").
  const interactive = elements.some(
    (el) => Boolean(hyperlinkOf(el)) || (el.clickAction && el.clickAction.type !== "none"),
  );

  const viewerValue = useMemo(() => ({ readOnly: true, onAction, data: viewerData }), [onAction, viewerData]);

  const prepare = (element: EditorElement): EditorElement => {
    const next = { ...element, locked: true };
    if (next.type !== "text" || !placeholders || typeof next.content !== "string") return next;
    let content = next.content;
    if (content.includes("{{")) content = content.replace(/\{\{(\w+)\}\}/g, (match: string, key: string) => placeholders[key] ?? match);
    if (placeholders.guest) content = fillGuestName(content, placeholders.guest);
    return { ...next, content };
  };
  // Đích của các nút "cuộn tới". Phần tử ở xa chưa được dựng, còn phần tử trên canvas không có thẻ HTML, nên đánh dấu sẵn vị trí.
  const scrollTargets = useMemo(() => {
    const ids = new Set(elements.flatMap((el) => (el.clickAction?.type === "scroll" ? [el.clickAction.targetId] : [])));
    return elements.filter((el) => ids.has(el.id));
  }, [elements]);

  // Khách bấm vào phần tử: liên kết, gọi điện, mở hộp quà hoặc cuộn tới phần khác (clickAction của editor)
  const openLink = (element: EditorElement) => () => {
    const action = element.clickAction;
    if (action?.type === "link" && /^https?:\/\//i.test(action.url ?? "")) window.open(action.url, "_blank", "noopener,noreferrer");
    else if (action?.type === "call" && action.phone) window.location.href = "tel:" + String(action.phone).replace(/[^0-9+]/g, "");
    else if (action?.type === "gift") onAction?.("gift", {});
    else if (action?.type === "scroll") scrollToElement(action.targetId);
    else {
      const href = safeHref(hyperlinkOf(element));
      if (href) window.open(href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div style={{ position: "relative", overflow: "clip", width: displayWidth, height: height * scale, background: canvasSettings.backgroundColor || "#fff" }}>
      {canvasSettings.fallingEffect ? <FallingEffectLayer effect={canvasSettings.fallingEffect} scale={scale} /> : null}
      {scrollTargets.map((el) => (
        <div
          key={el.id}
          aria-hidden
          data-el-id={el.id}
          style={{ position: "absolute", left: 0, top: el.position.y * scale, width: 1, height: el.size.height * scale, pointerEvents: "none" }}
        />
      ))}
      {fontsReady && displayWidth > 0 ? (
        <ViewerContext.Provider value={viewerValue}>
        <Stage width={displayWidth} height={height * scale} scaleX={scale} scaleY={scale}>
          {/* Chỉ xem: phần tử bị khoá (không kéo), chữ không sửa được */}
          <Layer listening={interactive}>
            <Rect
              x={0}
              y={0}
              width={width}
              height={height}
              fill={
                gradientProps || canvasSettings.backgroundColor === "transparent"
                  ? undefined
                  : canvasSettings.backgroundColor
              }
              {...gradientProps}
            />

            {bgImage && (
              <Rect
                x={0}
                y={0}
                width={width}
                height={height}
                fillPatternImage={bgImage}
                fillPatternRepeat="repeat-y"
                fillPatternScaleX={width / bgImage.width}
                fillPatternScaleY={width / bgImage.width}
              />
            )}

            <BackgroundVideoShape video={canvasSettings.backgroundVideo} width={width} height={height} />

            {visibleElements.map((raw) => {
              const element = prepare(raw);
              const props = { ...commonProps, onSelect: openLink(element) };
              switch (element.type) {
                case "text":
                  return <TextElementComponent key={element.id} {...props} element={element} />;
                case "image":
                  return <ImageElementComponent key={element.id} {...props} element={element} />;
                case "shape":
                  return <ShapeElementComponent key={element.id} {...props} element={element} />;
                case "tool":
                  return <ToolElementComponent key={element.id} {...props} element={element} />;
                case "widget":
                  // Tiện ích gốc của nhánh dev (lịch, đếm ngược, form tham dự, bản đồ...) là HTML nên đặt lên canvas bằng <Html>
                  return (
                    <Group key={element.id} x={element.position.x} y={element.position.y} rotation={element.rotation}>
                      <Html divProps={{ style: { pointerEvents: element.widget === "particle" ? "none" : "auto" } }}>
                        <div style={{ width: element.size.width, height: element.size.height, position: "relative" }}>
                          {/* WidgetView -> ElementFrame tự đặt phần tử theo position/rotation của nó; vị trí đã do <Group> lo nên đưa về 0 */}
                          <WidgetView element={{ ...element, position: { x: 0, y: 0 }, rotation: 0 }} />
                        </div>
                      </Html>
                    </Group>
                  );
                default:
                  return null;
              }
            })}
          </Layer>
          
        </Stage>
        </ViewerContext.Provider>
      ) : null}
    </div>
  );
};

export default PublicCanvas;
