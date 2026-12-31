"use client";

import React, { useRef, useEffect, useState, useCallback, useMemo, useSyncExternalStore } from "react";
import {
  Stage,
  Layer,
  Rect,
  Transformer,
  Line,
  Text,
  Group,
  Shape,
} from "react-konva";
import { Html } from "react-konva-utils";
import { MUSIC_ICONS } from "@/features/card/musicIcons";
import Konva from "konva";
import { GRID_MAJOR, useEditorStore } from "@/features/editor/store/editorStore";
import { fitTextSize, isFreeformText } from "@/utils/textLayout";
import { toWorld } from "@/utils/elementBounds";
import { useTouchScroll } from "@/features/editor/hooks/useTouchScroll";
import TextElementComponent from "../elements/TextElement";
import ImageElementComponent from "../elements/ImageElement";
import ShapeElementComponent from "../elements/ShapeElement";
import WidgetElementComponent from "../elements/WidgetElement";
import ToolElementComponent from "../elements/ToolElement";
import { EditorElement, TextElement } from "@/types/editor";
import BackgroundVideoShape from "@/features/editor/elements/BackgroundVideoShape";
import { elementFonts } from "@/features/card/utils/elementFonts";
import { loadGoogleFont } from "@/utils/fontLoader";
import {
  useSnapLines,
  useMarqueeSelection,
  useBackgroundImage,
  GuideLine,
} from "../hooks";


// Music icon component for canvas using Html from react-konva-utils
interface MusicIconOnCanvasProps {
  x: number;
  y: number;
  iconType: string;
  iconColor: string;
  isPlaying: boolean;
}

const MusicIconOnCanvas: React.FC<MusicIconOnCanvasProps> = ({
  x,
  y,
  iconType,
  iconColor,
  isPlaying,
}) => {
  const IconComponent = MUSIC_ICONS[iconType] || MUSIC_ICONS.music;

  return (
    <Group x={x} y={y}>
      <Html>
        <style>
          {`
            @keyframes spin {
              from { transform: translate(-50%, -50%) rotate(0deg); }
              to { transform: translate(-50%, -50%) rotate(360deg); }
            }
          `}
        </style>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: iconColor,
            transform: "translate(-50%, -50%)",
            cursor: "pointer",
            boxShadow: "inset 0 0 0 2px rgba(255, 255, 255, 0.5)",
            animation: isPlaying ? "spin 2s linear infinite" : "none",
          }}
        >
          <IconComponent
            size={14}
            color={iconColor === "#ffffff" ? "#000000" : "#ffffff"}
          />
        </div>
      </Html>
    </Group>
  );
};

// Màu đường gióng (đỏ như Figma, nổi trên mọi màu nền thiệp)
/** useSyncExternalStore không cần theo dõi gì: chỉ để phân biệt server và trình duyệt */
const subscribeNothing = () => () => {};

const GUIDE_COLOR = "#F24E6B";

/** Đường gióng thẳng hàng hoặc đoạn đo khoảng cách kèm nhãn số px */
const GuideShape: React.FC<{ guide: GuideLine; zoom: number }> = ({ guide, zoom }) => {
  const px = 1 / zoom;
  const [x1, y1, x2, y2] = guide.points;
  if (guide.kind === "align") {
    return <Line points={guide.points} stroke={GUIDE_COLOR} strokeWidth={px} listening={false} />;
  }
  // Đoạn đo: thân + hai gạch chặn đầu + nhãn nền đỏ chữ trắng ở giữa
  const vertical = guide.orientation === "vertical";
  const cap = 4 * px;
  const caps = vertical
    ? [[x1 - cap, y1, x1 + cap, y1], [x2 - cap, y2, x2 + cap, y2]]
    : [[x1, y1 - cap, x1, y1 + cap], [x2, y2 - cap, x2, y2 + cap]];
  const fontSize = 10 * px;
  const label = guide.label ?? "";
  const labelW = (label.length * 6 + 8) * px;
  const labelH = 16 * px;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  return (
    <Group listening={false}>
      <Line points={guide.points} stroke={GUIDE_COLOR} strokeWidth={px} />
      {caps.map((p, i) => (
        <Line key={i} points={p} stroke={GUIDE_COLOR} strokeWidth={px} />
      ))}
      {label && (
        <Group x={cx - labelW / 2} y={cy - labelH / 2}>
          <Rect width={labelW} height={labelH} fill={GUIDE_COLOR} cornerRadius={3 * px} />
          <Text
            width={labelW}
            height={labelH}
            text={label}
            fontSize={fontSize}
            fontStyle="600"
            fill="#ffffff"
            align="center"
            verticalAlign="middle"
          />
        </Group>
      )}
    </Group>
  );
};

/** Lưới vuông `size` px, đường đậm hơn mỗi GRID_MAJOR ô; vẽ một lần bằng sceneFunc cho nhẹ */
const GridShape: React.FC<{ width: number; height: number; zoom: number; size: number; color: string }> = ({
  width,
  height,
  zoom,
  size,
  color,
}) => (
  <Shape
    sceneFunc={(ctx) => {
      const draw = (step: number, alpha: number) => {
        ctx.beginPath();
        for (let x = step; x < width; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = step; y < height; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1 / zoom;
        ctx.stroke();
      };
      draw(size, 0.25);
      draw(size * GRID_MAJOR, 0.5);
      ctx.globalAlpha = 1;
    }}
  />
);

interface EditorCanvasProps {
  canvasHeight?: number;
  /** Mức thu phóng của vùng làm việc (canvas được phóng bằng CSS), để đường gióng luôn mảnh 1px */
  zoom?: number;
}

// Các điểm co giãn của khung chữ: không có cạnh trên/dưới vì chiều cao tự ôm theo chữ
const CORNER_ANCHORS = ["top-left", "top-right", "bottom-left", "bottom-right"];
const TEXT_ANCHORS = [...CORNER_ANCHORS, "middle-left", "middle-right"];
const ALL_ANCHORS = [...TEXT_ANCHORS, "top-center", "bottom-center"];
const MIN_SIZE = 4;

const EditorCanvas: React.FC<EditorCanvasProps> = ({ canvasHeight, zoom = 1 }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const touchScrollRef = useTouchScroll(stageRef);
  const [guides, setGuides] = useState<GuideLine[]>([]);
  const isDragging = useRef(false);

  const {
    canvasSettings,
    elements,
    selectedElementId,
    selectedElementIds,
    selectElement,
    selectElements,
    toggleSelection,
    moveElement,
    patchElements,
    refitTextElements,
    viewOptions,
  } = useEditorStore();

  const effectiveHeight = canvasHeight || canvasSettings.height;
  const bgImage = useBackgroundImage(canvasSettings.backgroundImage);
  const selectedIds = useMemo(
    () =>
      selectedElementIds.length
        ? selectedElementIds
        : selectedElementId
          ? [selectedElementId]
          : [],
    [selectedElementId, selectedElementIds],
  );
  const singleSelected =
    selectedIds.length === 1 ? elements.find((el) => el.id === selectedIds[0]) : undefined;

  const { getSnapLines, snapPoint } = useSnapLines({
    elements,
    canvasWidth: canvasSettings.width,
    canvasHeight: effectiveHeight,
    zoom,
    gridSize: viewOptions.grid ? viewOptions.gridSize : undefined,
  });

  const { selectionBox, handleMouseDown, consumeClick } =
    useMarqueeSelection({
      elements,
      onSelectElement: selectElement,
      onSelectElements: selectElements,
    });

  // Tải font của mọi phần tử chữ (kể cả khi mở bản nháp / template), rồi cho Konva đo lại chữ:
  // Konva tính sẵn độ rộng từng dòng, nếu đo lúc font chưa tải thì chữ bị lệch khi font về.
  const fontKey = Array.from(
    new Set(elements.flatMap(elementFonts)),
  ).join("|");
  useEffect(() => {
    if (!fontKey) return;
    let cancelled = false;
    Promise.all(fontKey.split("|").map((font) => loadGoogleFont(font))).then(
      () => {
        const stage = stageRef.current;
        if (cancelled || !stage) return;
        stage
          .find(
            (node: Konva.Node) =>
              node instanceof Konva.Text || node instanceof Konva.TextPath,
          )
          .forEach((node) => node.fire("fontFamilyChange"));
        stage.batchDraw();
        // Font đã có: đo lại khung chữ theo đúng font (lúc thêm/mở thiệp có thể đo bằng font dự phòng)
        refitTextElements();
      },
    );
    return () => {
      cancelled = true;
    };
  }, [fontKey, refitTextElements]);

  // Update transformer when selection changes
  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return;

    const stage = stageRef.current;
    const transformer = transformerRef.current;

    // Check if selected element still exists in elements array
    const elementExists = (id: string) => elements.some((el) => el.id === id);

    if (selectedElementIds.length > 0) {
      // Filter only existing elements
      const validIds = selectedElementIds.filter(elementExists);
      if (validIds.length === 0) {
        transformer.nodes([]);
        transformer.getLayer()?.batchDraw();
        return;
      }

      // Transformer kéo mọi node nó gắn, kể cả node không draggable:
      // khi chọn nhiều thì bỏ phần tử đã khóa ra để chúng đứng yên
      const unlockedIds = validIds.filter(
        (id) => !elements.find((el) => el.id === id)?.locked,
      );
      const selectedNodes = (
        validIds.length > 1 && unlockedIds.length > 0 ? unlockedIds : validIds
      )
        .map((id) => stage.findOne(`#${id}`))
        .filter((node): node is Konva.Node => node !== null);

      if (selectedNodes.length > 0) {
        transformer.nodes(selectedNodes);
        transformer.getLayer()?.batchDraw();
      } else {
        transformer.nodes([]);
        transformer.getLayer()?.batchDraw();
      }
    } else if (selectedElementId) {
      // Check if selected element still exists
      if (!elementExists(selectedElementId)) {
        transformer.nodes([]);
        transformer.getLayer()?.batchDraw();
        return;
      }

      const selectedNode = stage.findOne(`#${selectedElementId}`);
      if (selectedNode) {
        transformer.nodes([selectedNode]);
        transformer.getLayer()?.batchDraw();
      } else {
        transformer.nodes([]);
        transformer.getLayer()?.batchDraw();
      }
    } else {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
    }
  }, [selectedElementId, selectedElementIds, elements]);

  const handleStageClick = (
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    // Cú click ngay sau khi kéo chọn: giữ nguyên vùng vừa chọn
    if (consumeClick()) return;
    const container = e.target.getStage()?.container();
    const nativeTarget = e.evt?.target as Node | null;
    if (container && nativeTarget && !container.contains(nativeTarget)) return;
    if (e.target === e.target.getStage() || e.target.name() === "background") {
      selectElement(null);
    }
  };

  // Nhấn vào phần tử thuộc nhóm chưa được chọn: chọn cả nhóm ngay lúc nhấn,
  // để Transformer gắn đủ các phần tử trước khi bắt đầu kéo
  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    handleMouseDown(e);
    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) return;
    let node: Konva.Node | null = e.target;
    while (node && !elements.some((el) => el.id === node!.id())) {
      node = node.getParent();
    }
    const element = node && elements.find((el) => el.id === node!.id());
    if (!element?.groupId) return;
    const selected = selectedElementIds.length
      ? selectedElementIds
      : selectedElementId
        ? [selectedElementId]
        : [];
    if (!selected.includes(element.id)) selectElement(element.id);
  };

  // Shift/Ctrl + bấm: thêm hoặc bỏ phần tử khỏi vùng chọn
  const handleElementSelect = (
    id: string,
    e?: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    const evt = e?.evt as MouseEvent | undefined;
    if (evt && (evt.shiftKey || evt.ctrlKey || evt.metaKey)) {
      toggleSelection(id);
    } else {
      selectElement(id);
    }
  };

  const handleElementDragMove = useCallback(
    (id: string, e: Konva.KonvaEventObject<DragEvent>) => {
      isDragging.current = true;
      // Kéo nhiều phần tử: hút theo khung chung của cả vùng chọn
      setGuides(getSnapLines(id, e.target, selectedIds.includes(id) ? selectedIds : [id]));
    },
    [getSnapLines, selectedIds],
  );

  const handleElementDragEnd = useCallback(
    (id: string, e: Konva.KonvaEventObject<DragEvent>) => {
      isDragging.current = false;
      setGuides([]);
      moveElement(id, {
        x: e.target.x(),
        y: e.target.y(),
      });
    },
    [moveElement],
  );

  const textPadding = (el: TextElement) =>
    el.padding ?? { top: 0, right: 0, bottom: 0, left: 0 };

  /**
   * Kéo cạnh trái/phải của khung chữ: đổi chiều ngang ngay khi kéo (không kéo giãn chữ),
   * chữ xuống dòng lại và chiều cao tự ôm theo. Kéo góc thì để Konva phóng đều, xử lý lúc thả.
   */
  const handleTransform = (id: string, e: Konva.KonvaEventObject<Event>) => {
    const element = elements.find((el) => el.id === id);
    if (element?.type !== "text" || isFreeformText(element)) return;
    const node = e.target;
    const sx = node.scaleX();
    const sy = node.scaleY();
    if (Math.abs(sy - 1) > 0.001 || Math.abs(sx - 1) < 0.001) return;

    const pad = textPadding(element);
    const padX = pad.left + pad.right;
    const { width, height } = fitTextSize(
      element,
      node.width() * sx - padX,
      canvasSettings.width - padX,
    );
    // Chạm giới hạn (từ dài nhất) khi kéo cạnh trái: giữ cạnh phải đứng yên
    let origin = { x: node.x(), y: node.y() };
    if (transformerRef.current?.getActiveAnchor() === "middle-left") {
      const rightEdge = toWorld(origin, node.rotation(), { x: node.width() * sx, y: 0 });
      origin = toWorld(rightEdge, node.rotation(), { x: -(width + padX), y: 0 });
    }
    node.setAttrs({ scaleX: 1, x: origin.x, y: origin.y, width: width + padX, height: height + pad.top + pad.bottom });
    patchElements([{ id, changes: { position: origin, size: { width, height } } }]);
  };

  const handleTransformEnd = (id: string, e: Konva.KonvaEventObject<Event>) => {
    setGuides([]);
    const node = e.target;
    const sx = node.scaleX();
    const sy = node.scaleY();
    node.scale({ x: 1, y: 1 });

    const element = elements.find((el) => el.id === id);
    if (!element) return;
    const base = { position: { x: node.x(), y: node.y() }, rotation: node.rotation() };

    if (element.type === "text") {
      const pad = textPadding(element);
      // Phóng đều (kéo góc / chọn nhiều): phóng cả cỡ chữ, giãn chữ và padding như Canva
      const uniform = Math.abs(sx - sy) < 0.01 && Math.abs(sx - 1) > 0.001;
      const k = uniform ? sx : 1;
      const padding = uniform
        ? {
            top: Math.round(pad.top * k),
            right: Math.round(pad.right * k),
            bottom: Math.round(pad.bottom * k),
            left: Math.round(pad.left * k),
          }
        : pad;
      const width = Math.max(MIN_SIZE, node.width() * sx - padding.left - padding.right);
      patchElements(
        [
          {
            id,
            changes: {
              ...base,
              ...(uniform && {
                fontSize: Math.round(element.fontSize * k * 10) / 10,
                letterSpacing: Math.round(element.letterSpacing * k * 10) / 10,
                padding,
              }),
              // Chiều cao do chữ quyết định: store đo lại khung
              size: { width, height: element.size.height },
            },
          },
        ],
        { history: true },
      );
      return;
    }

    patchElements(
      [
        {
          id,
          changes: {
            ...base,
            size: {
              width: Math.max(MIN_SIZE, node.width() * sx),
              height: Math.max(MIN_SIZE, node.height() * sy),
            },
          },
        },
      ],
      { history: true },
    );
  };

  /**
   * Hút điểm co giãn vào đường gióng (chỉ khi phần tử không xoay: lúc xoay cạnh không thẳng trục).
   * Konva đưa vào toạ độ tuyệt đối; stage không bị scale nên trùng toạ độ thiệp.
   */
  const anchorDragBoundFunc = (
    _old: Konva.Vector2d,
    next: Konva.Vector2d,
  ): Konva.Vector2d => {
    const nodes = transformerRef.current?.nodes() ?? [];
    if (nodes.length !== 1 || Math.abs(nodes[0].rotation() % 360) > 0.01) return next;
    const { pos, guides: g } = snapPoint(next, [nodes[0].id()]);
    setGuides(g);
    return pos;
  };

  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  const parseGradient = (gradientString: string) => {
    if (!gradientString?.startsWith("linear-gradient")) return null;

    const colorRegex = /#[A-Fa-f0-9]{6}|#[A-Fa-f0-9]{3}/g;
    const colors = gradientString.match(colorRegex);

    if (!colors || colors.length < 2) return null;

    return {
      fillLinearGradientStartPoint: { x: 0, y: 0 },
      fillLinearGradientEndPoint: {
        x: canvasSettings.width,
        y: effectiveHeight,
      },
      fillLinearGradientColorStops: colors.flatMap((color, index) => [
        index / (colors.length - 1),
        color,
      ]),
    };
  };

  const gradientProps = parseGradient(canvasSettings.backgroundColor);

  const renderElement = (element: EditorElement) => {
    const isSelected =
      selectedElementId === element.id ||
      selectedElementIds.includes(element.id);
    const commonProps = {
      isSelected,
      onSelect: (e?: Konva.KonvaEventObject<MouseEvent | TouchEvent>) =>
        handleElementSelect(element.id, e),
      onDragMove: (e: Konva.KonvaEventObject<DragEvent>) =>
        handleElementDragMove(element.id, e),
      onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) =>
        handleElementDragEnd(element.id, e),
      onTransformEnd: (e: Konva.KonvaEventObject<Event>) =>
        handleTransformEnd(element.id, e),
    };

    switch (element.type) {
      case "text":
        return (
          <TextElementComponent
            key={element.id}
            {...commonProps}
            onTransform={(e) => handleTransform(element.id, e)}
            element={element}
          />
        );
      case "image":
        return (
          <ImageElementComponent
            key={element.id}
            {...commonProps}
            element={element}
          />
        );
      case "shape":
        return (
          <ShapeElementComponent
            key={element.id}
            {...commonProps}
            element={element}
          />
        );
      case "widget":
        return (
          <WidgetElementComponent
            key={element.id}
            {...commonProps}
            element={element}
          />
        );
      case "tool":
        return (
          <ToolElementComponent
            key={element.id}
            {...commonProps}
            element={element}
          />
        );
      default:
        return null;
    }
  };

  // Hydration fix: chỉ vẽ Konva ở trình duyệt (server / lúc hydrate trả về khung trống)
  const isMounted = useSyncExternalStore(subscribeNothing, () => true, () => false);

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center">
        <div
          className="bg-white shadow-lg rounded-sm overflow-hidden"
          style={{
            width: canvasSettings.width,
            height: effectiveHeight,
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center">
      <div
        ref={touchScrollRef}
        // touch-action: cho cuộn, không cho chụm hai ngón phóng cả trang trình thiết kế
        className="bg-white shadow-lg rounded-sm overflow-hidden canvas-wrapper [touch-action:pan-x_pan-y]"
        style={{
          width: canvasSettings.width,
          height: effectiveHeight,
        }}
      >
        <Stage
          ref={stageRef}
          width={canvasSettings.width}
          height={effectiveHeight}
          onClick={handleStageClick}
          onTap={handleStageClick}
          onMouseDown={handleStageMouseDown}
        >
          <Layer>
            {/* Background */}
            <Rect
              name="background"
              x={0}
              y={0}
              width={canvasSettings.width}
              height={effectiveHeight}
              fill={
                gradientProps
                  ? undefined
                  : canvasSettings.backgroundColor === "transparent"
                    ? undefined
                    : canvasSettings.backgroundColor
              }
              {...gradientProps}
            />

            {/* Background Image */}
            {bgImage && (
              <Rect
                name="background"
                x={0}
                y={0}
                width={canvasSettings.width}
                height={effectiveHeight}
                fillPatternImage={bgImage}
                fillPatternRepeat="repeat-y"
                fillPatternScaleX={canvasSettings.width / bgImage.width}
                fillPatternScaleY={canvasSettings.width / bgImage.width}
              />
            )}

            <BackgroundVideoShape
              video={canvasSettings.backgroundVideo}
              width={canvasSettings.width}
              height={effectiveHeight}
            />

            {/* Elements */}
            {sortedElements.map(renderElement)}

            {/* Music Icon - Show when music is selected */}
            {canvasSettings.backgroundMusic && (
              <MusicIconOnCanvas
                x={canvasSettings.width - 30}
                y={30}
                iconType={canvasSettings.backgroundMusic.icon || "music"}
                iconColor={
                  canvasSettings.backgroundMusic.iconColor || "#000000"
                }
                isPlaying={canvasSettings.isMusicPlaying}
              />
            )}

            {/* Selection Box (Marquee) */}
            {selectionBox.visible && (
              <Rect
                x={selectionBox.x}
                y={selectionBox.y}
                width={selectionBox.width}
                height={selectionBox.height}
                fill="rgba(79, 91, 239, 0.08)"
                stroke="#4F5BEF"
                strokeWidth={1 / zoom}
                listening={false}
              />
            )}

            {/* Đường gióng + đoạn đo khoảng cách (luôn mảnh 1px trên màn hình dù zoom bao nhiêu) */}
            {guides.map((guide, index) => (
              <GuideShape key={`guide-${index}`} guide={guide} zoom={zoom} />
            ))}

            {/* Transformer */}
            <Transformer
              ref={transformerRef}
              enabledAnchors={
                singleSelected?.type !== "text"
                  ? ALL_ANCHORS
                  : isFreeformText(singleSelected)
                    ? CORNER_ANCHORS // chữ cong: khung bám theo cung, chỉ phóng đều
                    : TEXT_ANCHORS
              }
              anchorDragBoundFunc={anchorDragBoundFunc}
              boundBoxFunc={(oldBox, newBox) =>
                Math.abs(newBox.width) < MIN_SIZE || Math.abs(newBox.height) < MIN_SIZE
                  ? oldBox
                  : newBox
              }
              rotateEnabled={false}
              borderStroke="#3b9cff"
              borderStrokeWidth={1.5}
              anchorSize={12}
              anchorFill="#3b9cff"
              anchorStroke="#ffffff"
              anchorStrokeWidth={1.5}
              anchorCornerRadius={6}
            />
          </Layer>

          {/* Lưới: lớp riêng, không bắt chuột, không nằm trong ảnh xuất (xuất ảnh chỉ lấy lớp đầu) */}
          {viewOptions.grid && (
            <Layer listening={false}>
              <GridShape
                width={canvasSettings.width}
                height={effectiveHeight}
                zoom={zoom}
                size={viewOptions.gridSize}
                color={viewOptions.gridColor}
              />
            </Layer>
          )}
        </Stage>
      </div>
    </div>
  );
};

export default EditorCanvas;
