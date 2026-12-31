"use client";

import React, { useMemo } from "react";
import { ColorPicker, Segmented, Slider, Switch, Tooltip } from "antd";
import { CopyCheck } from "lucide-react";
import type { WidgetElement, WidgetStylePreset } from "@/types/editor";
import { useEditorStore } from "@/features/editor/store/editorStore";
import {
  COUNTDOWN_STYLES,
  WIDGET_PRESETS,
  cardTheme,
  presetStyle,
  presetsApply,
} from "@/features/card/utils/widgetTheme";

interface Props {
  element: WidgetElement;
  onUpdate: (updates: Partial<WidgetElement>) => void;
}

/** Ô xem trước một kiểu: khung thẻ với hai dòng chữ và một chấm màu nhấn, vẽ bằng đúng màu của kiểu đó. */
const PresetSwatch: React.FC<{ style: Partial<WidgetElement>; pill: boolean }> = ({ style, pill }) => {
  const border = style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor}` : undefined;
  if (pill) {
    return (
      <span
        className="flex h-full items-center justify-center"
        style={{ fontFamily: `'${style.fontFamily}', sans-serif` }}
      >
        <span
          className="flex items-center justify-center text-[11px] font-semibold"
          style={{
            width: "78%",
            height: 26,
            borderRadius: Math.min(13, style.borderRadius ?? 8),
            background: style.accentColor,
            color: style.color,
            border,
            boxShadow: style.shadow ? "0 2px 6px rgba(0,0,0,0.15)" : undefined,
          }}
        >
          12 : 30
        </span>
      </span>
    );
  }
  return (
    <span className="flex h-full items-center justify-center p-2">
      <span
        className="flex h-full w-full flex-col items-center justify-center gap-1"
        style={{
          borderRadius: Math.min(10, style.borderRadius ?? 8),
          background: style.backgroundColor,
          border: border ?? (style.backgroundColor === "transparent" ? "1px dashed rgba(0,0,0,0.12)" : undefined),
          boxShadow: style.shadow ? "0 3px 8px rgba(0,0,0,0.15)" : undefined,
        }}
      >
        <span className="h-1 w-8 rounded-full" style={{ background: style.color, opacity: 0.8 }} />
        <span className="h-1 w-5 rounded-full" style={{ background: style.color, opacity: 0.5 }} />
        <span className="h-2 w-2 rounded-full" style={{ background: style.accentColor }} />
      </span>
    </span>
  );
};

/**
 * Chọn kiểu có sẵn cho tiện ích. Màu và font của mọi kiểu lấy từ chính thiệp (màu chữ, màu nhấn,
 * màu nền, font chữ thường) nên đổi kiểu vẫn hợp với thiệp.
 */
export const WidgetPresetPicker: React.FC<Props> = ({ element, onUpdate }) => {
  const elements = useEditorStore((s) => s.elements);
  const canvasSettings = useEditorStore((s) => s.canvasSettings);
  const patchElements = useEditorStore((s) => s.patchElements);
  // Theme tính từ các phần tử khác, để chính tiện ích đang sửa không kéo màu về phía nó
  const theme = useMemo(
    () => cardTheme(elements.filter((el) => el.id !== element.id), canvasSettings),
    [elements, canvasSettings, element.id],
  );
  if (!presetsApply(element.widget)) return null;

  const pill = element.widget === "countdown" || element.widget === "call" || element.widget === "reminder";
  const active = element.stylePreset;

  const applyToAll = () => {
    if (!active) return;
    const patches = elements.flatMap((el) =>
      el.type === "widget" && presetsApply(el.widget) && el.id !== element.id
        ? [{ id: el.id, changes: presetStyle(el.widget, active, theme, el) }]
        : [],
    );
    if (patches.length) patchElements(patches, { history: true });
  };
  const otherWidgets = elements.filter(
    (el) => el.type === "widget" && presetsApply(el.widget) && el.id !== element.id,
  ).length;

  const label = "text-sm font-medium text-ink-2";

  return (
    <div className="mb-4 flex flex-col gap-4 border-b border-line pb-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className={label}>Kiểu</span>
          <Tooltip title="Màu chữ, màu nhấn và màu giấy lấy từ thiệp của bạn">
            <span className="flex items-center -space-x-1" aria-label="Màu lấy từ thiệp">
              {[theme.text, theme.accent, theme.paper].map((color, i) => (
                <span key={i} className="h-3.5 w-3.5 rounded-full border border-line-strong ring-2 ring-white" style={{ background: color }} />
              ))}
            </span>
          </Tooltip>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {WIDGET_PRESETS.map(({ key, label: name }) => {
            const style = presetStyle(element.widget, key, theme, element);
            const selected = active === key;
            return (
              <button
                key={key}
                type="button"
                title={name}
                aria-pressed={selected}
                onClick={() => onUpdate(presetStyle(element.widget, key as WidgetStylePreset, theme, element))}
                className="group flex min-w-0 flex-col items-center gap-1"
              >
                <span
                  className={`block h-12 w-full overflow-hidden rounded-lg border bg-surface-subtle transition-colors ${
                    selected ? "border-primary ring-1 ring-primary" : "border-line group-hover:border-line-strong"
                  }`}
                >
                  <PresetSwatch style={style} pill={pill} />
                </span>
                <span className={`w-full truncate text-center text-xs ${selected ? "font-medium text-ink" : "text-ink-3"}`}>
                  {name}
                </span>
              </button>
            );
          })}
        </div>
        {active && otherWidgets > 0 && (
          <button
            type="button"
            onClick={applyToAll}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-link hover:underline"
          >
            <CopyCheck size={13} />
            Áp kiểu này cho {otherWidgets} tiện ích khác
          </button>
        )}
      </div>

      {element.widget === "countdown" && (
        <div>
          <span className={`${label} mb-2 block`}>Cách vẽ</span>
          <Segmented
            block
            value={element.countdownStyle ?? "boxes"}
            options={COUNTDOWN_STYLES.map((s) => ({ label: s.label, value: s.key }))}
            onChange={(value) => {
              const countdownStyle = value as NonNullable<WidgetElement["countdownStyle"]>;
              const cell = (element.size.width * 0.88) / 4;
              // Ô tròn cần cao bằng bề rộng ô; hai kiểu còn lại thấp hơn
              const height = countdownStyle === "circles" ? cell : Math.max(56, cell * 0.95);
              onUpdate({ countdownStyle, size: { ...element.size, height: Math.round(height) } });
            }}
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className={`${label} w-16 shrink-0`}>Viền</span>
          <Slider
            className="my-0! min-w-0 flex-1"
            min={0}
            max={4}
            step={0.5}
            value={element.borderWidth ?? 0}
            onChange={(borderWidth) => onUpdate({ borderWidth })}
          />
          <ColorPicker
            size="small"
            value={element.borderColor || element.accentColor}
            onChange={(color) => onUpdate({ borderColor: color.toHexString(), borderWidth: element.borderWidth || 1 })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className={label}>Đổ bóng</span>
          <Switch
            size="small"
            // Nút gọi / lời nhắc có bóng từ trước khi có tuỳ chọn này
            checked={element.shadow ?? (element.widget === "call" || element.widget === "reminder")}
            onChange={(shadow) => onUpdate({ shadow })}
          />
        </div>
      </div>
    </div>
  );
};
