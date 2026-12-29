"use client";

import { ViewerContext } from "@/features/card/context/ViewerContext";
import { safeHref } from "@/features/card/utils/safeHref";
import React, { useRef, useMemo } from "react";
import { Text, Group, Rect, Line, Path, TextPath } from "react-konva";
import Konva from "konva";
import { TextElement } from "@/types/editor";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { useElementAnimation } from "../hooks/useElementAnimation";
import { curvePath as textCurvePath } from "@/utils/textCurve";

/**
 * Props của TextElement
 */
interface TextElementProps {
  element: TextElement;
  isSelected: boolean;
  onSelect: (e?: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragMove?: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  /** Trong lúc co giãn: đổi chiều ngang trực tiếp để chữ xuống dòng lại ngay */
  onTransform?: (e: Konva.KonvaEventObject<Event>) => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
}

/**
 * Tính offset dựa trên direction (góc độ)
 */
const calculateOffset = (offset: number, direction: number) => {
  const radians = (direction * Math.PI) / 180;
  return {
    x: Math.cos(radians) * offset,
    y: Math.sin(radians) * offset,
  };
};

/**
 * Component hiển thị Text trên Canvas
 * - Hỗ trợ style cơ bản (font, màu, size...)
 * - Hỗ trợ các hiệu ứng Canva: Shadow, Lift, Hollow, Splice, Outline, Echo, Glitch, Neon, Background
 * - Nền, viền, đổ bóng
 * - Chỉnh sửa văn bản trực tiếp (Double click)
 * - Kéo thả, xoay, animation
 */
const TextElementComponent: React.FC<TextElementProps> = ({
  element,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransform,
  onTransformEnd,
}) => {
  const viewer = React.useContext(ViewerContext);
  const groupRef = useRef<Konva.Group>(null);
  const textRef = useRef<Konva.Text>(null);
  const textPathRef = useRef<Konva.TextPath>(null);
  const { updateElement } = useEditorStore();

  // Lấy giá trị mặc định nếu chưa có
  const padding = element.padding || { top: 0, right: 0, bottom: 0, left: 0 };
  const border = element.border || {
    width: 0,
    color: "#000000",
    style: "solid",
    position: "all",
  };
  const shadow = element.shadow || {
    enabled: false,
    x: 0,
    y: 4,
    blur: 8,
    color: "rgba(0,0,0,0.2)",
  };

  // Text Effect defaults
  const textEffect = element.textEffect || {
    type: "none",
    offset: 50,
    direction: -45,
    blur: 0,
    transparency: 40,
    color: "#000000",
    intensity: 50,
    spread: 50,
    curveAmount: 0,
  };

  // Tính mảng bo góc cho Konva [topLeft, topRight, bottomRight, bottomLeft]
  const cornerRadiusArray = useMemo(() => {
    const br = element.borderRadius || {
      topLeft: 0,
      topRight: 0,
      bottomLeft: 0,
      bottomRight: 0,
    };
    return [br.topLeft, br.topRight, br.bottomRight, br.bottomLeft];
  }, [element.borderRadius]);

  // Tính kiểu nét đứt (dash) cho viền
  const borderDash = useMemo(() => {
    switch (border.style) {
      case "dashed":
        return [10, 5];
      case "dotted":
        return [2, 2];
      default:
        return [];
    }
  }, [border.style]);

  const handleClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    // MouseEvent và TouchEvent đều có ctrlKey / metaKey
    const evt = e.evt;
    if ((evt.ctrlKey || evt.metaKey) && element.hyperlink) {
      const href = safeHref(element.hyperlink);
      if (href) window.open(href, "_blank", "noopener,noreferrer");
      return;
    }
    onSelect(e);
  };

  /**
   * Xử lý double click để sửa văn bản trực tiếp.
   * Tạo một textarea tạm thời đè lên canvas để người dùng nhập liệu.
   */
  const handleDblClick = () => {
    // Trang xuất bản chỉ để xem: không mở ô sửa chữ
    if (viewer?.readOnly) return;
    if (!textRef.current || !groupRef.current) return;

    const groupNode = groupRef.current;
    const stage = groupNode.getStage();
    if (!stage) return;

    // Ẩn element trên canvas khi đang sửa
    groupNode.hide();

    // Tính vị trí tương đối so với viewport
    const absPos = groupNode.absolutePosition();
    const stageBox = stage.container().getBoundingClientRect();
    // Vùng làm việc phóng canvas bằng CSS: lấy tỉ lệ thật trên màn hình, không phải scale của stage
    const scale = stageBox.width / (stage.width() || 1);
    const boxWidth = element.size.width + padding.left + padding.right;
    const boxHeight = element.size.height + padding.top + padding.bottom;

    // Tạo và thêm textarea vào DOM
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);

    // Style textarea giống hệt text element
    textarea.value = element.content;
    textarea.style.position = "absolute";
    textarea.style.top = `${stageBox.top + absPos.y * scale}px`;
    textarea.style.left = `${stageBox.left + absPos.x * scale}px`;
    textarea.style.width = `${boxWidth * scale}px`;
    textarea.style.minHeight = `${boxHeight * scale}px`;
    textarea.style.height = "auto";
    textarea.style.fontSize = `${element.fontSize * scale}px`;
    textarea.style.fontFamily = element.fontFamily;
    textarea.style.fontWeight = String(element.fontWeight);
    textarea.style.fontStyle = element.fontStyle;
    textarea.style.color = element.color;
    textarea.style.textAlign = element.textAlign;
    textarea.style.border = "2px solid #4F5BEF"; // Viền xanh tím để biết đang sửa
    textarea.style.padding = `${padding.top * scale}px ${padding.right * scale}px ${padding.bottom * scale}px ${padding.left * scale}px`;
    textarea.style.margin = "0px";
    textarea.style.overflow = "hidden";
    textarea.style.background =
      element.backgroundColor === "transparent"
        ? "rgba(255,255,255,0.9)"
        : element.backgroundColor;
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.lineHeight = String(element.lineHeight);
    textarea.style.letterSpacing = `${element.letterSpacing * scale}px`;
    textarea.style.transformOrigin = "left top";
    textarea.style.transform = `rotate(${element.rotation}deg)`;
    textarea.style.zIndex = "1000";
    textarea.style.boxSizing = "border-box";

    // Auto resize textarea khi nhập
    const autoResize = () => {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    };

    textarea.addEventListener("input", autoResize);
    autoResize(); // Gọi lần đầu

    // Focus và chọn toàn bộ text để sửa ngay
    textarea.focus();
    textarea.select();

    // Kết thúc sửa: xóa textarea, hiện lại chữ; chiều cao khung do store đo lại theo nội dung mới.
    // Chỉ chạy một lần (xóa textarea cũng bắn blur), Esc thì bỏ thay đổi.
    let finished = false;
    const finish = (save: boolean) => {
      if (finished) return;
      finished = true;
      if (save && textarea.value !== element.content) {
        updateElement(element.id, { content: textarea.value });
      }
      textarea.remove();
      groupNode.show();
      stage.batchDraw();
    };

    // Lưu khi blur hoặc Enter (Shift+Enter để xuống dòng), hủy khi Esc
    textarea.addEventListener("blur", () => finish(true));
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Escape") finish(false);
      if (e.key === "Enter" && !e.shiftKey) finish(true);
    });
  };

  // Kiểm tra xem có cần hiển thị nền không
  // Xác định xem box element (nền/viền) có hiển thị không
  const hasBackground =
    element.backgroundColor && element.backgroundColor !== "transparent";
  const hasBorder = border.width > 0 && border.style !== "none";
  const hasShadow = shadow.enabled;

  /**
   * Logic đổ bóng:
   * - Nếu khung có nền hoặc viền: Đổ bóng cho khung (Box Shadow).
   * - Nếu khung trong suốt: Đổ bóng cho chữ (Text Shadow).
   */
  const applyShadowToBox = hasShadow && (hasBackground || hasBorder);
  const applyShadowToText = hasShadow && !hasBackground && !hasBorder;

  // Tính tổng kích thước bao gồm padding
  const totalWidth = element.size.width + padding.left + padding.right;
  const totalHeight = element.size.height + padding.top + padding.bottom;

  // Vùng nội dung (nơi chứa text) = kích thước gốc của element
  const contentWidth = element.size.width;
  const contentHeight = element.size.height;
  // Konva bỏ hẳn dòng cuối khi tổng chiều cao các dòng vượt khung, dù chỉ 1e-14 px do làm tròn số lẻ
  // (máy chủ lưu giãn dòng cũng bị làm tròn), nên chừa dư một chút
  const textHeight = contentHeight + 0.1;

  // Text được đặt tại vị trí padding
  // Thuộc tính align xử lý căn lề ngang/dọc bên trong text box
  const textX = padding.left;
  const textY = padding.top;

  // Base text style
  const baseTextStyle =
    `${element.fontWeight >= 700 ? "bold" : ""} ${
      element.fontStyle === "italic" ? "italic" : ""
    }`.trim() || "normal";

  const baseTextDecoration =
    element.textDecoration !== "none" ? element.textDecoration : "";

  /**
   * Render các hiệu ứng text theo loại
   * Mỗi hiệu ứng render các layer text khác nhau
   */
  const renderTextEffects = () => {
    const effectOffset = calculateOffset(
      textEffect.offset,
      textEffect.direction,
    );
    const effectOpacity = 1 - textEffect.transparency / 100;

    // Base text component props
    const baseTextProps = {
      width: contentWidth,
      height: textHeight,
      text: element.content,
      fontFamily: element.fontFamily,
      fontSize: element.fontSize,
      fontStyle: baseTextStyle,
      textDecoration: baseTextDecoration,
      align: element.textAlign as "left" | "center" | "right",
      verticalAlign: "middle" as const,
      lineHeight: element.lineHeight,
      letterSpacing: element.letterSpacing,
      wrap: "word" as const,
    };

    switch (textEffect.type) {
      case "shadow":
        const shadowOffsetScale = textEffect.offset / 50;
        const shadowOffset = calculateOffset(
          shadowOffsetScale,
          textEffect.direction,
        );
        const scaledBlur = textEffect.blur / 20;
        return (
          <Text
            ref={textRef}
            {...baseTextProps}
            x={textX}
            y={textY}
            fill={element.color}
            shadowEnabled={true}
            shadowColor={textEffect.color}
            shadowBlur={scaledBlur}
            shadowOffsetX={shadowOffset.x}
            shadowOffsetY={shadowOffset.y}
            shadowOpacity={effectOpacity}
          />
        );

      case "lift":
        const liftIntensity = textEffect.intensity / 100;
        const liftBlur = 1 + liftIntensity * 5;
        const liftYOffset = 0;
        const liftShadowOpacity = 0.3 + liftIntensity * 0.7;
        return (
          <Text
            ref={textRef}
            {...baseTextProps}
            x={textX}
            y={textY}
            fill={element.color}
            shadowEnabled={true}
            shadowColor="rgba(0,0,0,0.6)"
            shadowBlur={liftBlur}
            shadowOffsetX={0}
            shadowOffsetY={liftYOffset}
            shadowOpacity={liftShadowOpacity}
          />
        );

      case "hollow":
        const hollowScale = Math.max(0.3, element.fontSize / 60);
        const hollowStroke = (0.5 + textEffect.intensity / 40) * hollowScale;
        return (
          <Text
            ref={textRef}
            {...baseTextProps}
            x={textX}
            y={textY}
            fill="transparent"
            stroke={element.color}
            strokeWidth={hollowStroke}
          />
        );

      case "splice":
        // Thickness: scale with fontSize like Hollow - áp dụng cho chữ chính
        const spliceScale = Math.max(0.3, element.fontSize / 60);
        const spliceStroke = (0.5 + textEffect.intensity / 40) * spliceScale;
        // Offset & Direction: scale like Shadow - áp dụng cho chữ phụ
        const spliceOffsetScale = textEffect.offset / 50;
        const spliceOffset = calculateOffset(
          spliceOffsetScale,
          textEffect.direction,
        );
        return (
          <>
            {/* Chữ offset phía sau - chỉ fill màu, offset, direction */}
            <Text
              {...baseTextProps}
              x={textX + spliceOffset.x}
              y={textY + spliceOffset.y}
              fill={textEffect.color}
              opacity={effectOpacity}
            />
            {/* Chữ chính phía trước - có stroke (Thickness) */}
            <Text
              ref={textRef}
              {...baseTextProps}
              x={textX}
              y={textY}
              fill="transparent"
              stroke={element.color}
              strokeWidth={spliceStroke}
            />
          </>
        );

      case "outline":
        const outlineScale = Math.max(0.3, element.fontSize / 60);
        const outlineStroke = (0.8 + textEffect.intensity / 25) * outlineScale;
        return (
          <>
            <Text
              {...baseTextProps}
              x={textX}
              y={textY}
              fill="transparent"
              stroke={textEffect.color}
              strokeWidth={outlineStroke}
            />
            <Text
              ref={textRef}
              {...baseTextProps}
              x={textX}
              y={textY}
              fill={element.color}
            />
          </>
        );

      case "echo":
        const echoOffsetScale = textEffect.offset / 50;
        const echoOffset = calculateOffset(
          echoOffsetScale,
          textEffect.direction,
        );
        return (
          <>
            {[2, 1].map((i) => (
              <Text
                key={i}
                {...baseTextProps}
                x={textX + echoOffset.x * i}
                y={textY + echoOffset.y * i}
                fill={element.color}
                opacity={effectOpacity * (0.4 / i)}
              />
            ))}
            <Text
              ref={textRef}
              {...baseTextProps}
              x={textX}
              y={textY}
              fill={element.color}
            />
          </>
        );

      case "glitch":
        const glitchOffsetScale = textEffect.offset / 50;
        const glitchOffset = calculateOffset(
          glitchOffsetScale,
          textEffect.direction,
        );
        return (
          <>
            <Text
              {...baseTextProps}
              x={textX - glitchOffset.x}
              y={textY - glitchOffset.y}
              fill="rgba(255,0,0,0.7)"
              opacity={effectOpacity}
            />
            {/* Blue channel - positive offset */}
            <Text
              {...baseTextProps}
              x={textX + glitchOffset.x}
              y={textY + glitchOffset.y}
              fill="rgba(0,0,255,0.7)"
              opacity={effectOpacity}
            />
            {/* Main text */}
            <Text
              ref={textRef}
              {...baseTextProps}
              x={textX}
              y={textY}
              fill={element.color}
            />
          </>
        );

      case "neon":
        const neonIntensity = textEffect.intensity / 100;
        const r = Math.round(neonIntensity * 255);
        const g = Math.round(neonIntensity * 255);
        const b = Math.round(neonIntensity * 255);
        const interpolatedColor = `rgb(${r},${g},${b})`;

        return (
          <>
            {[4, 3, 2, 1].map((i) => (
              <Text
                key={i}
                {...baseTextProps}
                x={textX}
                y={textY}
                fill={textEffect.color}
                opacity={effectOpacity * (0.2 / i)}
                shadowEnabled={true}
                shadowBlur={textEffect.blur * i + 5}
                shadowColor={textEffect.color}
              />
            ))}
            <Text
              ref={textRef}
              {...baseTextProps}
              x={textX}
              y={textY}
              fill={interpolatedColor}
              shadowEnabled={true}
              shadowBlur={textEffect.blur + 10}
              shadowColor={textEffect.color}
            />
          </>
        );

      case "curve":
        // Chữ chạy trên cung tròn dài bằng dòng chữ; độ cong -100..100 là góc cung (xem utils/textCurve)
        const curvePath = textCurvePath(
          contentWidth,
          contentHeight,
          element.fontSize,
          textEffect.curveAmount || 0,
        );

        return (
          <Group x={textX} y={textY}>
            {/* Hidden path for text to follow */}
            <Path data={curvePath} stroke="transparent" strokeWidth={0} />
            <TextPath
              ref={textPathRef}
              data={curvePath}
              text={element.content}
              fontFamily={element.fontFamily}
              fontSize={element.fontSize}
              fontStyle={baseTextStyle}
              fill={element.color}
              letterSpacing={element.letterSpacing}
              align={
                element.textAlign === "center"
                  ? "center"
                  : element.textAlign === "right"
                    ? "right"
                    : "left"
              }
              shadowEnabled={applyShadowToText}
              shadowColor={applyShadowToText ? shadow.color : undefined}
              shadowBlur={applyShadowToText ? shadow.blur : 0}
              shadowOffsetX={applyShadowToText ? shadow.x : 0}
              shadowOffsetY={applyShadowToText ? shadow.y : 0}
            />
          </Group>
        );

      case "none":
      default:
        return (
          <Text
            ref={textRef}
            x={textX}
            y={textY}
            width={contentWidth}
            height={textHeight}
            text={element.content}
            fontFamily={element.fontFamily}
            fontSize={element.fontSize}
            fontStyle={baseTextStyle}
            textDecoration={baseTextDecoration}
            fill={element.color}
            align={element.textAlign}
            verticalAlign="middle"
            lineHeight={element.lineHeight}
            letterSpacing={element.letterSpacing}
            wrap="word"
            shadowEnabled={applyShadowToText}
            shadowColor={applyShadowToText ? shadow.color : undefined}
            shadowBlur={applyShadowToText ? shadow.blur : 0}
            shadowOffsetX={applyShadowToText ? shadow.x : 0}
            shadowOffsetY={applyShadowToText ? shadow.y : 0}
          />
        );
    }
  };

  // Hiệu ứng chuyển động (chạy thử khi đổi cấu hình)
  useElementAnimation(groupRef, element);

  return (
    <Group
      id={element.id}
      ref={groupRef}
      x={element.position.x}
      y={element.position.y}
      width={totalWidth}
      height={totalHeight}
      rotation={element.rotation}
      opacity={element.opacity}
      draggable={!element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDblClick={handleDblClick}
      onDblTap={handleDblClick}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransform={onTransform}
      onTransformEnd={onTransformEnd}
    >
      <Rect
        x={0}
        y={0}
        width={totalWidth}
        height={totalHeight}
        fill={hasBackground ? element.backgroundColor : "transparent"}
        cornerRadius={cornerRadiusArray}
        stroke={
          hasBorder && border.position === "all" ? border.color : undefined
        }
        strokeWidth={hasBorder && border.position === "all" ? border.width : 0}
        dash={borderDash}
        shadowEnabled={applyShadowToBox}
        shadowColor={applyShadowToBox ? shadow.color : undefined}
        shadowBlur={applyShadowToBox ? shadow.blur : 0}
        shadowOffsetX={applyShadowToBox ? shadow.x : 0}
        shadowOffsetY={applyShadowToBox ? shadow.y : 0}
      />

      {hasBorder && border.position === "top" && (
        <Line
          points={[0, 0, totalWidth, 0]}
          stroke={border.color}
          strokeWidth={border.width}
          dash={borderDash}
        />
      )}
      {hasBorder && border.position === "bottom" && (
        <Line
          points={[0, totalHeight, totalWidth, totalHeight]}
          stroke={border.color}
          strokeWidth={border.width}
          dash={borderDash}
        />
      )}
      {hasBorder && border.position === "left" && (
        <Line
          points={[0, 0, 0, totalHeight]}
          stroke={border.color}
          strokeWidth={border.width}
          dash={borderDash}
        />
      )}
      {hasBorder && border.position === "right" && (
        <Line
          points={[totalWidth, 0, totalWidth, totalHeight]}
          stroke={border.color}
          strokeWidth={border.width}
          dash={borderDash}
        />
      )}

      {renderTextEffects()}
    </Group>
  );
};

export default TextElementComponent;
