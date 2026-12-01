"use client";

import React, { useState } from "react";
import { App } from "antd";
import { ArrowLeft } from "lucide-react";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { STOCK_PATTERNS, STOCK_PATTERN_PALETTES, svgUri } from "@/constants/stockVector";

/** Các danh mục stock mở rộng: nền họa tiết. */
export const EXTRA_STOCK_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: "patterns", label: "Nền họa tiết" },
];

const Header: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div className="mb-3 flex items-center justify-between">
    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</h3>
    <button className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary" onClick={onBack}>
      <ArrowLeft size={14} /> Quay lại
    </button>
  </div>
);

export const ExtraStock: React.FC<{ category: string; onBack: () => void }> = ({ category, onBack }) => {
  const { message } = App.useApp();
  const { setCanvasSettings } = useEditorStore();
  const [paletteIndex, setPaletteIndex] = useState(0);

  // ---------------------------------------------------------------- Nền họa tiết
  if (category === "patterns") {
    const palette = STOCK_PATTERN_PALETTES[paletteIndex];
    return (
      <div className="mb-6">
        <Header title="Nền họa tiết" onBack={onBack} />
        <div className="mb-3 flex flex-wrap gap-2">
          {STOCK_PATTERN_PALETTES.map((item, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Bảng màu ${index + 1}`}
              onClick={() => setPaletteIndex(index)}
              className="h-7 w-7 overflow-hidden rounded-full border-2"
              style={{ borderColor: paletteIndex === index ? "#ef4565" : "#d1d5db", background: `linear-gradient(135deg, ${item.bg} 50%, ${item.ink} 50%)` }}
            />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STOCK_PATTERNS.map((pattern) => (
            <button
              key={pattern.id}
              type="button"
              title={pattern.label}
              className="overflow-hidden rounded-lg border border-gray-200 transition-all hover:border-primary"
              style={{ aspectRatio: "3 / 4" }}
              onClick={() => {
                setCanvasSettings({ backgroundImage: svgUri(pattern.svg(palette.bg, palette.ink)) });
                message.success(`Đã đặt nền "${pattern.label}"`);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={svgUri(pattern.svg(palette.bg, palette.ink))} alt={pattern.label} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 w-full rounded-lg border border-dashed border-gray-300 py-2 text-xs text-gray-500 hover:border-primary hover:text-primary"
          onClick={() => {
            setCanvasSettings({ backgroundImage: null });
            message.success("Đã gỡ nền họa tiết");
          }}
        >
          Gỡ nền họa tiết
        </button>
      </div>
    );
  }

  return null;
};
