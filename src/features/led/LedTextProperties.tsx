"use client";

import React, { useEffect, useState } from "react";
import { Button, Segmented, Switch } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import type { TextElement } from "@/types/editor";
import {
  BorderSection,
  PaddingSection,
  PositionSection,
  ShadowSection,
  TextStyleSection,
} from "@/features/editor/panels/right/TextPropertySections";
import { TextEffectSection } from "@/features/editor/panels/right/TextEffectSection";
import { AnimationSection, PropertyRow, SectionHeader } from "@/features/editor/shared";
import { Collapsible } from "@/features/editor/shared/Collapsible";
import type { LedKind, LedScreenData } from "./led";
import { elementColor, type LedElement, type LedTextBox } from "./ledElements";
import {
  LED_DEFAULT_BORDER,
  LED_DEFAULT_DROP_SHADOW,
  LED_DEFAULT_EFFECT,
  LED_DEFAULT_PADDING,
  LED_DEFAULT_RADIUS,
  LED_RAISED_COLORS,
} from "./LedTextInk";

// Bảng thuộc tính hộp văn bản của màn hình LED: dùng lại nguyên các mục của editor thiệp
// (Hiệu ứng chữ, Kiểu chữ, Khoảng đệm, Đường viền, Đổ bóng, Hiệu ứng, Vị trí & Kích thước).
// Phần tử LED được đổi sang dạng TextElement (px theo độ phân giải màn hình) để các mục đó đọc,
// và thay đổi được đổi ngược lại về % khung / em.

const round = (value: number, digits = 2) => Math.round(value * 10 ** digits) / 10 ** digits;

/** Màu sáng (chữ sáng trên nền tối)? Đọc #rgb, #rrggbb, rgb(); không đọc được thì coi là sáng */
const isLight = (color: string) => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})/i)?.[1];
  const rgb = hex
    ? (hex.length === 3 ? hex.split("").map((c) => c + c) : hex.match(/../g)!).map((part) => parseInt(part, 16))
    : color.match(/\d+(\.\d+)?/g)?.slice(0, 3).map(Number);
  if (!rgb || rgb.length < 3) return true;
  return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.55;
};

/**
 * Màu hiệu ứng mặc định khi chưa chọn: thiệp dùng đen, nhưng trên phông LED tối bóng đen không thấy gì.
 * Chữ sáng → màu nhấn của màn hình; neon luôn phát sáng bằng màu nhấn.
 */
const effectColorFor = (type: TextElement["textEffect"]["type"], element: LedElement, draft: LedScreenData) =>
  type === "metal" || type === "puffy"
    ? LED_RAISED_COLORS[type]
    : type === "neon" || isLight(elementColor(element, draft.content)) ? draft.content.accentColor : "#000000";

/** Chiều cao thật của phần tử (px màn hình), đo trên khung đang sửa */
const useElementHeight = (id: string, screenHeight: number) => {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>("[data-led-main] [data-led-stage]");
    const node = stage?.querySelector<HTMLElement>(`[data-led-el="${id}"]`);
    if (!stage || !node) return;
    const observer = new ResizeObserver(() => setHeight(Math.round((node.offsetHeight / (stage.offsetHeight || 1)) * screenHeight)));
    observer.observe(node);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [id, screenHeight]);
  return height;
};

/** Phần tử LED dưới dạng chữ của editor thiệp */
const toCardText = (element: LedElement, draft: LedScreenData, height: number): TextElement => {
  const fontSize = Math.round((element.size * draft.height) / 100);
  const width = Math.round((element.width * draft.width) / 100);
  return {
    id: element.id,
    type: "text",
    position: { x: (element.x * draft.width) / 100 - width / 2, y: (element.y * draft.height) / 100 - height / 2 },
    size: { width, height },
    rotation: element.rotation,
    opacity: element.opacity,
    zIndex: 0,
    locked: element.locked,
    content: element.text,
    fontFamily: element.font,
    fontSize,
    fontWeight: element.weight,
    fontStyle: element.italic ? "italic" : "normal",
    textDecoration: element.decoration ?? "none",
    textAlign: element.align,
    color: elementColor(element, draft.content),
    backgroundColor: element.background ?? "transparent",
    lineHeight: element.lineHeight,
    letterSpacing: round(element.spacing * fontSize, 1),
    padding: element.padding ?? LED_DEFAULT_PADDING,
    border: element.border ?? LED_DEFAULT_BORDER,
    borderRadius: element.radius ?? LED_DEFAULT_RADIUS,
    shadow: element.dropShadow ?? { ...LED_DEFAULT_DROP_SHADOW, enabled: element.shadow },
    hyperlink: "",
    animation: element.animation ?? { enabled: false, continuous: false, type: "none" },
    textEffect: element.effect ?? { ...LED_DEFAULT_EFFECT, color: effectColorFor("none", element, draft) },
  } as TextElement;
};

/** Thay đổi từ các mục của editor thiệp → thay đổi của phần tử LED */
const fromCardText = (updates: Partial<TextElement>, element: LedElement, draft: LedScreenData): Partial<LedElement> => {
  const changes: Partial<LedElement> = {};
  const fontPx = (element.size * draft.height) / 100;
  if (updates.fontSize !== undefined) changes.size = round(Math.min(100, Math.max(0.2, (updates.fontSize * 100) / draft.height)));
  if (updates.fontWeight !== undefined) changes.weight = updates.fontWeight;
  if (updates.fontStyle !== undefined) changes.italic = updates.fontStyle === "italic";
  if (updates.textDecoration !== undefined) changes.decoration = updates.textDecoration;
  if (updates.textAlign !== undefined) changes.align = updates.textAlign;
  if (updates.fontFamily !== undefined) changes.font = updates.fontFamily;
  if (updates.color !== undefined) Object.assign(changes, { color: updates.color, tone: undefined });
  if (updates.backgroundColor !== undefined) changes.background = updates.backgroundColor;
  if (updates.opacity !== undefined) changes.opacity = round(Math.min(1, Math.max(0.05, updates.opacity)));
  if (updates.lineHeight !== undefined) changes.lineHeight = round(Math.min(3, Math.max(0.5, updates.lineHeight)));
  if (updates.letterSpacing !== undefined) changes.spacing = round(Math.min(2, Math.max(-0.2, updates.letterSpacing / (fontPx || 1))), 3);
  if (updates.padding) changes.padding = updates.padding;
  if (updates.border) changes.border = updates.border;
  if (updates.borderRadius) changes.radius = updates.borderRadius;
  if (updates.shadow) Object.assign(changes, { dropShadow: updates.shadow, shadow: updates.shadow.enabled });
  if (updates.textEffect) {
    const effect = { ...updates.textEffect };
    const before = element.effect;
    // Đổi kiểu mà màu vẫn là màu tự chọn của kiểu trước (hoặc đen mặc định của bản trước) → lấy màu tự chọn của kiểu mới
    const autoColor = !before || before.color === LED_DEFAULT_EFFECT.color || before.color === effectColorFor(before.type, element, draft);
    if (effect.type !== before?.type && autoColor) {
      effect.color = effectColorFor(effect.type, element, draft);
    }
    changes.effect = effect;
  }
  if (updates.animation) changes.animation = updates.animation;
  if (updates.rotation !== undefined) changes.rotation = Math.round(updates.rotation);
  return changes;
};

const ALL_SECTIONS = ["textEffect", "style", "padding", "border", "shadow", "animation", "led", "position"];

export const LedTextProperties: React.FC<{
  element: LedElement;
  draft: LedScreenData;
  kind: LedKind;
  onChange: (changes: Partial<LedElement>) => void;
  onDelete: () => void;
}> = ({ element, draft, kind, onChange, onDelete }) => {
  const [expanded, setExpanded] = useState<string[]>(ALL_SECTIONS);
  const [paddingLinked, setPaddingLinked] = useState(false);
  const [borderRadiusLinked, setBorderRadiusLinked] = useState(true);
  const toggle = (key: string) => setExpanded((list) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key]));
  const height = useElementHeight(element.id, draft.height);
  const card = toCardText(element, draft, height);
  const update = (updates: Partial<TextElement>) => onChange(fromCardText(updates, element, draft));
  const clampPct = (value: number) => round(Math.min(100, Math.max(0, value)));

  return (
    <div className="p-4 flex flex-col gap-3">
      <TextEffectSection raised element={card} isExpanded={expanded.includes("textEffect")} onToggle={toggle} onUpdate={update} />

      <TextStyleSection element={card} isExpanded={expanded.includes("style")} onToggle={toggle} onUpdate={update} />

      <PaddingSection
        element={card}
        isExpanded={expanded.includes("padding")}
        onToggle={toggle}
        onUpdate={update}
        paddingLinked={paddingLinked}
        setPaddingLinked={setPaddingLinked}
      />

      <BorderSection
        border={card.border}
        borderRadius={card.borderRadius}
        isExpanded={expanded.includes("border")}
        onToggle={toggle}
        onUpdate={update}
        borderRadiusLinked={borderRadiusLinked}
        setBorderRadiusLinked={setBorderRadiusLinked}
      />

      <ShadowSection shadow={card.shadow} isExpanded={expanded.includes("shadow")} onToggle={toggle} onUpdate={update} />

      {/* Video lặp liên tục nên chữ đứng yên, không có hiệu ứng xuất hiện */}
      <AnimationSection
        animation={card.animation}
        sectionKey="animation"
        isExpanded={expanded.includes("animation")}
        onToggle={toggle}
        onChange={(animation) => update({ animation })}
      />

      {/* Riêng màn hình LED, video: màu theo phông nền, chữ hoa, khung mẫu dùng trong bố cục dựng sẵn */}
      <div className="bg-white border border-line rounded-2xl overflow-hidden">
        <SectionHeader title={kind === "video" ? "Tuỳ chọn video" : "Tuỳ chọn màn hình LED"} sectionKey="led" isExpanded={expanded.includes("led")} onToggle={toggle} />
        <Collapsible open={expanded.includes("led")}>
          <div className="px-4 pt-3 pb-4">
            <PropertyRow label="Màu chung">
              <Switch
                checked={!!element.tone}
                onChange={(on) => onChange(on ? { tone: element.tone ?? "main" } : { tone: undefined, color: elementColor(element, draft.content) })}
              />
              <span className="text-xs text-ink-3">Đổi phông nền là màu chữ đổi theo</span>
            </PropertyRow>
            <PropertyRow label="Chữ hoa">
              <Switch checked={element.upper} onChange={(upper) => onChange({ upper })} />
            </PropertyRow>
            <PropertyRow label="Khung mẫu">
              <Segmented<LedTextBox>
                block
                className="flex-1"
                value={element.box}
                onChange={(box) => onChange({ box })}
                options={[
                  { value: "none", label: "Không" },
                  { value: "light", label: "Sáng" },
                  { value: "dark", label: "Tối" },
                  { value: "ring", label: "Vòng" },
                ]}
              />
            </PropertyRow>
            <p className="mb-0 text-xs leading-4 text-ink-3">Khung mờ giúp chữ nổi trên ảnh nhiều chi tiết, vòng tròn dùng cho chữ lồng.</p>
          </div>
        </Collapsible>
      </div>

      <PositionSection
        position={card.position}
        size={card.size}
        rotation={card.rotation}
        isExpanded={expanded.includes("position")}
        onToggle={toggle}
        onPositionChange={(key, value) =>
          onChange(
            key === "x"
              ? { x: clampPct(((value + card.size.width / 2) * 100) / draft.width) }
              : { y: clampPct(((value + card.size.height / 2) * 100) / draft.height) },
          )
        }
        onSizeChange={(key, value) => {
          // Chiều cao hộp văn bản do chữ quyết định
          if (key === "width") onChange({ width: round(Math.min(100, Math.max(1, (value * 100) / draft.width))) });
        }}
        onRotationChange={(rotation) => onChange({ rotation: Math.round(rotation) })}
      />

      <div className="pt-1">
        <Button danger block icon={<DeleteOutlined />} onClick={onDelete}>
          Xóa phần tử
        </Button>
      </div>
    </div>
  );
};
