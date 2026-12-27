"use client";

import React from "react";
import { Button, ColorPicker, Input, Segmented, Select, Slider } from "antd";
import { ImagePlus, Mail, Sparkles } from "lucide-react";
import type { EnvelopeSettings, ParticleSettings, WidgetElement } from "@/types/editor";
import { envelopeHeight, widgetEnvelope } from "@/features/card/utils/envelope";
import { widgetParticle } from "@/features/card/utils/particle";
import { FALLING_KINDS } from "@/features/card/components/FallingEffectLayer";
import EnvelopeView from "@/features/card/components/EnvelopeView";
import { PropertyRow, SectionHeader } from "@/features/editor/shared";
import { useImageQuotaGuard } from "@/features/editor/hooks/useImageQuota";
import { Collapsible } from "@/features/editor/shared/Collapsible";

interface SectionProps {
  element: WidgetElement;
  isExpanded: boolean;
  onToggle: (key: string) => void;
  onUpdate: (updates: Partial<WidgetElement>) => void;
}

const readImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const Color: React.FC<{ value: string; onChange: (hex: string) => void }> = ({ value, onChange }) => (
  <ColorPicker value={value} showText onChange={(color) => onChange(color.toHexString())} />
);

const PREVIEW_WIDTH = 220;

/** Ảnh bên trong, màu giấy / lót / dấu sáp, chữ trên dấu, cách mở. Có bản xem thử bấm để mở / đóng. */
export const WidgetEnvelopeSection: React.FC<SectionProps> = ({ element, isExpanded, onToggle, onUpdate }) => {
  const envelope = widgetEnvelope(element);
  const [url, setUrl] = React.useState("");
  const fitsQuota = useImageQuotaGuard();
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const set = (patch: Partial<EnvelopeSettings>) => onUpdate({ envelope: { ...envelope, ...patch } });

  const preview: WidgetElement = {
    ...element,
    size: { width: PREVIEW_WIDTH, height: envelopeHeight(PREVIEW_WIDTH) },
  };

  return (
    <div className="bg-white border border-line rounded-2xl overflow-hidden">
      <SectionHeader
        title="Phong bì"
        sectionKey="widgetEnvelope"
        icon={<Mail size={16} />}
        isExpanded={isExpanded}
        onToggle={onToggle}
      />
      <Collapsible open={isExpanded}>
        <div className="px-4 pt-3 pb-3">
          <button
            type="button"
            title={previewOpen ? "Đóng phong bì" : "Mở phong bì"}
            onClick={() => setPreviewOpen((v) => !v)}
            className="relative mx-auto mb-1 block rounded-xl bg-surface-subtle"
            style={{ width: PREVIEW_WIDTH + 24, height: preview.size.height + 24 }}
          >
            <span className="absolute" style={{ left: 12, top: 12, width: PREVIEW_WIDTH, height: preview.size.height }}>
              <EnvelopeView element={preview} forceOpen={previewOpen} />
            </span>
          </button>
          <p className="text-xs text-ink-3 text-center mb-3">Bấm vào phong bì để xem thử cách mở</p>

          <PropertyRow label="Ảnh trong thiệp">
            <label className="inline-flex items-center gap-1.5 text-sm text-primary cursor-pointer">
              <ImagePlus size={16} />
              Chọn ảnh
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const image = await readImage(file);
                  const others = (c: { elements: { id: string }[] }) => c.elements.filter((el) => el.id !== element.id);
                  if (fitsQuota((c) => [others(c), c.canvasSettings, image])) set({ image });
                }}
              />
            </label>
          </PropertyRow>
          <div className="flex gap-2 mb-3">
            <Input size="small" placeholder="Hoặc dán link ảnh" value={url} onChange={(e) => setUrl(e.target.value)} />
            <Button
              size="small"
              disabled={!/^https?:\/\//.test(url)}
              onClick={() => {
                set({ image: url });
                setUrl("");
              }}
            >
              Dùng
            </Button>
          </div>

          <PropertyRow label="Màu giấy">
            <Color value={envelope.paperColor} onChange={(paperColor) => set({ paperColor })} />
          </PropertyRow>
          <PropertyRow label="Màu lót">
            <Color value={envelope.liningColor} onChange={(liningColor) => set({ liningColor })} />
          </PropertyRow>
          <PropertyRow label="Màu dấu sáp">
            <Color value={envelope.sealColor} onChange={(sealColor) => set({ sealColor })} />
          </PropertyRow>
          <PropertyRow label="Chữ trên dấu">
            <Input
              maxLength={12}
              placeholder="Vd. M & N"
              value={envelope.sealText}
              onChange={(e) => set({ sealText: e.target.value })}
            />
          </PropertyRow>
          <PropertyRow label="Mặt giấy">
            <Segmented
              block
              className="flex-1"
              value={envelope.flat ? "flat" : "grain"}
              options={[
                { label: "Có vân", value: "grain" },
                { label: "Phẳng", value: "flat" },
              ]}
              onChange={(value) => set({ flat: value === "flat" })}
            />
          </PropertyRow>
          <PropertyRow label="Cách mở">
            <Segmented
              block
              className="flex-1"
              value={envelope.openOn}
              options={[
                { label: "Khi cuộn tới", value: "scroll" },
                { label: "Khách chạm", value: "tap" },
              ]}
              onChange={(openOn) => set({ openOn: openOn as EnvelopeSettings["openOn"] })}
            />
          </PropertyRow>
        </div>
      </Collapsible>
    </div>
  );
};

/** Loại hạt, hướng bay, mật độ, tốc độ, màu. */
export const WidgetParticleSection: React.FC<SectionProps> = ({ element, isExpanded, onToggle, onUpdate }) => {
  const particle = widgetParticle(element);
  const set = (patch: Partial<ParticleSettings>) => onUpdate({ particle: { ...particle, ...patch } });
  const defaultColor = FALLING_KINDS.find((k) => k.kind === particle.kind)?.color ?? "#f5c542";

  return (
    <div className="bg-white border border-line rounded-2xl overflow-hidden">
      <SectionHeader
        title="Hiệu ứng hạt"
        sectionKey="widgetParticle"
        icon={<Sparkles size={16} />}
        isExpanded={isExpanded}
        onToggle={onToggle}
      />
      <Collapsible open={isExpanded}>
        <div className="px-4 pt-3 pb-3">
          <PropertyRow label="Loại hạt">
            <Select
              className="flex-1"
              value={particle.kind}
              options={FALLING_KINDS.map((k) => ({ label: k.label, value: k.kind }))}
              onChange={(kind) => set({ kind })}
            />
          </PropertyRow>
          <PropertyRow label="Hướng">
            <Segmented
              block
              className="flex-1"
              value={particle.direction}
              options={[
                { label: "Bay lên", value: "up" },
                { label: "Rơi xuống", value: "down" },
              ]}
              onChange={(direction) => set({ direction: direction as ParticleSettings["direction"] })}
            />
          </PropertyRow>
          <PropertyRow label="Số hạt">
            <Slider className="flex-1" min={4} max={80} value={particle.density} onChange={(density) => set({ density })} />
            <span className="text-sm text-ink-3 w-10">{particle.density}</span>
          </PropertyRow>
          <PropertyRow label="Tốc độ">
            <Slider
              className="flex-1"
              min={0.3}
              max={2}
              step={0.1}
              value={particle.speed}
              onChange={(speed) => set({ speed })}
            />
            <span className="text-sm text-ink-3 w-10">{particle.speed.toFixed(1)}×</span>
          </PropertyRow>
          <PropertyRow label="Màu">
            <ColorPicker
              value={particle.color || defaultColor}
              showText
              allowClear
              onChange={(color) => set({ color: color.toHexString() })}
              onClear={() => set({ color: "" })}
            />
          </PropertyRow>
          <p className="text-xs text-ink-3 mt-1">
            Hạt chỉ chuyển động trên trang xem thiệp. Kéo khung để chọn vùng có hạt.
          </p>
        </div>
      </Collapsible>
    </div>
  );
};
