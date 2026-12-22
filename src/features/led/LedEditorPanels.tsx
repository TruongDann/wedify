"use client";

import React, { useMemo, useRef, useState } from "react";
import { Button, ColorPicker, Input, InputNumber, Segmented, Select, Slider, Tooltip } from "antd";
import {
  Ban,
  BookHeart,
  Bubbles,
  CircleDot,
  Flower2,
  Heart,
  PartyPopper,
  Rocket,
  Snowflake,
  Sparkle,
  ImagePlus,
  Minus,
  RectangleHorizontal,
  Sparkles,
  Type,
} from "lucide-react";
import { LinkButton, SectionTitle, Tile } from "@/features/editor/panels/left/ui";
import { SectionHeader } from "@/features/editor/shared/SectionHeader";
import { Collapsible } from "@/features/editor/shared/Collapsible";
import { DeleteOutlined } from "@ant-design/icons";
import { PositionSection } from "@/features/editor/panels/right/TextPropertySections";
import { LedTextProperties } from "./LedTextProperties";
import {
  backdropLook,
  LED_ASPECTS,
  LED_BACKDROPS,
  LED_EFFECTS,
  LED_FONTS,
  LED_JOINERS,
  LED_PAGE_SECONDS,
  LED_THEME_KEYS,
  LED_THEMES,
  LED_TRANSITIONS,
  monogramLetters,
  type LedAspect,
  type LedContent,
  type LedEffect,
  type LedKind,
  type LedScreenData,
  type LedTheme,
  type LedTransition,
} from "./led";
import {
  createMeasure,
  currentLines,
  elementColor,
  LED_LAYOUT_TEMPLATES,
  LED_TEXT_PRESETS,
  makeLine,
  makePanel,
  makeText,
  type LedElement,
  type LedTextBox,
} from "./ledElements";
import { LED_TEMPLATE_GROUPS, previewTemplate, templatesOf, type LedPreviewInfo, type LedTemplate, type LedTemplateGroup } from "./ledTemplates";
import { lunarText } from "@/utils/lunarDate";
import { LedStage } from "./LedStage";

/** Những gì mọi panel cần: bản nháp và cách sửa nó */
export interface LedPanelProps {
  draft: LedScreenData;
  /** Màn hình LED hay video dạm ngõ: video cố định 16:9 và chỉ dùng hiệu ứng xuất được ra file */
  kind: LedKind;
  patch: (changes: Partial<LedScreenData>) => void;
  patchContent: (changes: Partial<LedContent>) => void;
}

/* ====================================================================== */
/* Panel trái: thư viện (cùng kiểu các tab của editor thiệp)              */
/* ====================================================================== */

const OPTION =
  "flex flex-col items-center justify-center gap-1.5 px-2 py-3 min-h-21 text-center text-[13px] font-medium text-ink bg-white";

const STYLE_CARD =
  "w-full text-left px-3 py-2.5 rounded-[10px] bg-surface-muted border border-transparent hover:border-line-strong transition-colors";

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-[13px] font-medium text-ink-2">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs leading-4 text-ink-3">{hint}</span>}
  </label>
);

/** Ảnh nhỏ của một mẫu với tên, ngày đang dùng. memo: kéo phần tử trên khung không phải vẽ lại cả danh sách. */
const TemplatePreview = React.memo<{ template: LedTemplate } & LedPreviewInfo>(function TemplatePreview({ template, ...info }) {
  const screen = previewTemplate(template, info);
  return <LedStage paused screen={{ ...screen, content: { ...screen.content, effect: "none" } }} className="w-full rounded-[9px]" />;
});

/** Mẫu này đang dùng: cùng nền với khung hiện tại */
const usesTemplate = ({ theme, content }: LedScreenData, template: LedTemplate) =>
  template.backdrop ? LED_BACKDROPS.some((item) => item.key === template.backdrop && item.src === content.backdrop) : !content.backdrop && theme === template.theme;

/** Mẫu hoàn chỉnh, lọc theo phong cách */
export const TemplateTab: React.FC<{ draft: LedScreenData; kind: LedKind; onApply: (template: LedTemplate) => void }> = ({ draft, kind, onApply }) => {
  const [group, setGroup] = useState<LedTemplateGroup | "all">("all");
  const templates = templatesOf(kind);
  const { content } = draft;
  const { eyebrow, footer } = currentLines(content);
  const groups = (Object.keys(LED_TEMPLATE_GROUPS) as LedTemplateGroup[]).filter((key) => templates.some((item) => item.group === key));
  return (
    <div className="px-4 pt-3 pb-8">
      <div role="group" aria-label="Lọc mẫu" className="mb-4 flex flex-wrap gap-1.5">
        {(["all", ...groups] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={group === key}
            onClick={() => setGroup(key)}
            className={`h-8 rounded-full border px-3 text-[13px] font-medium transition-colors ${
              group === key ? "border-primary bg-primary-soft text-link" : "border-line bg-white text-ink-2 hover:border-line-strong"
            }`}
          >
            {key === "all" ? "Tất cả" : LED_TEMPLATE_GROUPS[key]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-3">
        {templates
          .filter((item) => group === "all" || item.group === group)
          .map((template) => (
            <div key={template.key}>
              <Tile title={template.hint} selected={usesTemplate(draft, template)} onClick={() => onApply(template)} className="block w-full">
                <TemplatePreview
                  template={template}
                  groom={content.groom}
                  bride={content.bride}
                  joiner={content.joiner}
                  date={content.date}
                  monogram={content.monogram}
                  eyebrow={eyebrow}
                  footer={footer}
                />
              </Tile>
              <span className="mt-1 block truncate text-xs text-ink-2">{template.label}</span>
            </div>
          ))}
      </div>
    </div>
  );
};

/** Ảnh nền: tải ảnh riêng hoặc chọn trong thư viện */
export const BackdropTab: React.FC<{
  draft: LedScreenData;
  onPick: (look: Partial<LedContent>, fit?: { x: number; y: number; width: number }) => void;
  onUpload: (file: File) => void;
  uploading: boolean;
}> = ({ draft, onPick, onUpload, uploading }) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const { content } = draft;
  const customBackdrop = Boolean(content.backdrop) && !LED_BACKDROPS.some((item) => item.src === content.backdrop);

  return (
    <div className="px-4 pt-3 pb-8">
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        disabled={uploading}
        className="mb-5 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-line-strong bg-surface-subtle text-[13px] font-medium text-link transition-colors hover:bg-surface-muted"
      >
        <ImagePlus size={17} strokeWidth={1.8} />
        {uploading ? "Đang tải lên…" : "Tải ảnh của bạn"}
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onUpload(file);
        }}
      />

      {customBackdrop && (
        <section className="mb-5">
          <SectionTitle title="Ảnh của bạn" />
          <Tile selected title="Ảnh của bạn" onClick={() => undefined} className="block w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh người dùng tải lên */}
            <img src={content.backdrop} alt="Ảnh của bạn" className="aspect-video w-full rounded-[9px] object-cover" />
          </Tile>
        </section>
      )}

      <section>
        <SectionTitle title="Thư viện ảnh nền" />
        <p className="-mt-1 mb-3 text-xs leading-4 text-ink-3">Chữ tự dời vào chỗ trống của ảnh, màu chữ đổi cho hợp.</p>
        <div className="grid grid-cols-2 gap-2">
          {LED_BACKDROPS.map((item) => (
            <div key={item.key}>
              <Tile
                title={item.label}
                selected={content.backdrop === item.src}
                onClick={() => onPick(backdropLook(item), { x: item.textX, y: item.textY, width: item.textWidth })}
                className="block w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ trong thư viện */}
                <img src={item.thumb} alt={item.label} loading="lazy" className="aspect-video w-full rounded-[9px] object-cover" />
              </Tile>
              <span className="mt-1 block truncate text-xs text-ink-2">{item.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/** Nền động: phông nền chuyển động có sẵn, không cần ảnh; nền 3D vẽ bằng WebGL */
export const MotionTab: React.FC<{ draft: LedScreenData; kind: LedKind; onTheme: (theme: LedTheme) => void }> = ({ draft, kind, onTheme }) => {
  const { content } = draft;
  const tiles = (keys: LedTheme[]) => (
    <div className="grid grid-cols-2 gap-2">
      {keys.map((key) => {
        const theme = LED_THEMES[key];
        return (
          <div key={key}>
            <Tile title={theme.description} selected={!content.backdrop && draft.theme === key} onClick={() => onTheme(key)} className="block w-full">
              <LedStage
                paused
                screen={{
                  width: 16,
                  height: 9,
                  theme: key,
                  content: { ...content, backdrop: "", effect: "none", texts: [], textColor: theme.textColor, accentColor: theme.accentColor },
                }}
                className="w-full rounded-[9px]"
              />
            </Tile>
            <span className="mt-1 block truncate text-xs text-ink-2">{theme.label}</span>
          </div>
        );
      })}
    </div>
  );
  return (
    <div className="flex flex-col gap-5 px-4 pt-3 pb-8">
      <section>
        <SectionTitle title="Truyền thống" />
        {tiles(LED_THEME_KEYS.filter((key) => LED_THEMES[key].traditional))}
      </section>
      <section>
        <SectionTitle title="Nền 3D" />
        <p className="-mt-1 mb-3 text-xs leading-4 text-ink-3">
          {kind === "video" ? "Chuyển động có chiều sâu, đẹp nhất trên màn lớn." : "Chuyển động có chiều sâu, đẹp nhất trên màn lớn. Máy yếu nên thử trước khi chiếu."}
        </p>
        {tiles(LED_THEME_KEYS.filter((key) => LED_THEMES[key].webgl))}
      </section>
      <section>
        <SectionTitle title="Nền động" />
        {tiles(LED_THEME_KEYS.filter((key) => !LED_THEMES[key].webgl && !LED_THEMES[key].traditional))}
      </section>
    </div>
  );
};

const icon = (Icon: typeof Sparkles, muted = false) => (
  <Icon size={22} strokeWidth={1.6} className={muted ? "text-ink-3" : "text-ink-2"} />
);

const EFFECT_ICONS: Record<LedEffect, React.ReactNode> = {
  none: icon(Ban, true),
  sparkle: icon(Sparkles),
  petals: icon(Flower2),
  bokeh: icon(CircleDot),
  fireworks: icon(Rocket),
  hearts: icon(Heart),
  confetti: icon(PartyPopper),
  snow: icon(Snowflake),
  bubbles: icon(Bubbles),
  fireflies: icon(Sparkle),
};

/** Hiệu ứng: hiệu ứng hạt chạy trên mọi nền; kim tuyến / cánh hoa / đốm sáng chỉ phủ lên ảnh nền */
export const EffectTab: React.FC<LedPanelProps> = ({ draft, kind, patchContent }) => {
  const { content } = draft;
  const current = content.effect ?? "sparkle";
  const tile = (item: (typeof LED_EFFECTS)[number]) => (
    <Tile key={item.value} selected={current === item.value} className={OPTION} onClick={() => patchContent({ effect: item.value })}>
      {EFFECT_ICONS[item.value]}
      {item.label}
    </Tile>
  );
  // Hiệu ứng hạt (tsParticles) chạy theo đồng hồ của trình duyệt, không dựng được từng khung để xuất video
  if (kind === "video") {
    return (
      <div className="px-4 pt-3 pb-8">
        {!content.backdrop && (
          <p className="mt-0 mb-3 text-xs leading-4 text-ink-3">Nền động đã có chuyển động riêng, các hiệu ứng này chạy khi bạn dùng ảnh nền.</p>
        )}
        <div className="grid grid-cols-2 gap-2">{LED_EFFECTS.filter((item) => item.backdropOnly || item.value === "none").map(tile)}</div>
      </div>
    );
  }
  return (
    <div className="px-4 pt-3 pb-8">
      <SectionTitle title="Chạy trên mọi nền" />
      <div className="grid grid-cols-2 gap-2">{LED_EFFECTS.filter((item) => !item.backdropOnly).map(tile)}</div>
      <div className="mt-5">
        <SectionTitle title="Trên ảnh nền" />
        {!content.backdrop && (
          <p className="-mt-1 mb-3 text-xs leading-4 text-ink-3">Nền động đã có chuyển động riêng, ba hiệu ứng này chạy khi bạn dùng ảnh nền.</p>
        )}
        <div className="grid grid-cols-2 gap-2">{LED_EFFECTS.filter((item) => item.backdropOnly).map(tile)}</div>
      </div>
    </div>
  );
};

/** Thông tin cưới dùng cho các dòng gắn sẵn (tên, chữ lồng, ngày) */
export type WeddingInfo = Pick<LedContent, "groom" | "bride" | "joiner" | "date">;

/** Văn bản: thêm hộp văn bản, kiểu có sẵn, trang trí — như tab Văn bản của editor thiệp */
export const TextTab: React.FC<{
  draft: LedScreenData;
  onAdd: (element: LedElement) => void;
  onWedding: (changes: Partial<WeddingInfo>) => void;
  onFill: () => void;
  filling: boolean;
}> = ({ draft, onAdd, onWedding, onFill, filling }) => {
  const { content } = draft;
  const lunar = lunarText(content.date);
  const hasLunar = Boolean(content.texts?.some((element) => element.field === "lunar"));
  const lunarPreset = LED_TEXT_PRESETS.find((preset) => preset.key === "lunar");
  const add = (props: Partial<LedElement> & Pick<LedElement, "text" | "size">) =>
    onAdd(makeText({ font: LED_FONTS.label, tone: "main", ...props }));

  return (
    <div className="px-4 pt-2 pb-8 flex flex-col gap-5">
      <Button type="primary" block shape="round" size="large" icon={<Type size={16} />} className="text-sm!" onClick={() => add({ text: "Nhập chữ của bạn", size: 7 })}>
        Thêm hộp văn bản
      </Button>

      <section>
        <SectionTitle
          title="Thông tin cưới"
          action={
            <LinkButton onClick={onFill} disabled={filling}>
              <BookHeart size={14} />
              {filling ? "Đang lấy…" : "Lấy từ hồ sơ"}
            </LinkButton>
          }
        />
        <p className="-mt-1 mb-3 text-xs leading-4 text-ink-3">Sửa ở đây là dòng tên, chữ lồng, ngày và ngày âm lịch trên khung đổi theo.</p>
        <div className="space-y-3">
          <Field label="Chú rể">
            <Input value={content.groom} maxLength={60} onChange={(event) => onWedding({ groom: event.target.value })} />
          </Field>
          <Field label="Cô dâu">
            <Input value={content.bride} maxLength={60} onChange={(event) => onWedding({ bride: event.target.value })} />
          </Field>
          <div className="grid grid-cols-[1fr_88px] gap-2">
            <Field label="Ngày dương">
              <Input value={content.date} maxLength={60} onChange={(event) => onWedding({ date: event.target.value })} placeholder="VD: 20.12.2026" />
            </Field>
            <Field label="Nối tên">
              <Select
                value={content.joiner}
                onChange={(joiner) => onWedding({ joiner })}
                options={LED_JOINERS.map((value) => ({ value, label: value }))}
                className="w-full"
              />
            </Field>
          </div>
          {lunar && (
            <div className="flex items-center justify-between gap-2 text-xs leading-4 text-ink-3">
              <span className="min-w-0">{lunar}</span>
              {!hasLunar && lunarPreset && <LinkButton onClick={() => onAdd(lunarPreset.make(content))}>Thêm</LinkButton>}
            </div>
          )}
        </div>
      </section>

      <section>
        <SectionTitle title="Kiểu mặc định" />
        <div className="flex flex-col gap-2">
          <button type="button" className={STYLE_CARD} onClick={() => add({ text: "Thêm tiêu đề", size: 12, weight: 700, font: LED_FONTS.serif })}>
            <span className="text-[22px] font-bold text-ink">Thêm tiêu đề</span>
          </button>
          <button type="button" className={STYLE_CARD} onClick={() => add({ text: "Thêm tiêu đề phụ", size: 7, weight: 600 })}>
            <span className="text-base font-semibold text-ink">Thêm tiêu đề phụ</span>
          </button>
          <button type="button" className={STYLE_CARD} onClick={() => add({ text: "Thêm văn bản nội dung", size: 4 })}>
            <span className="text-[13px] text-ink-2">Thêm văn bản nội dung</span>
          </button>
        </div>
      </section>

      <section>
        <SectionTitle title="Mẫu văn bản" />
        <div className="grid grid-cols-2 gap-2">
          {LED_TEXT_PRESETS.map((preset) => {
            const sample = preset.make(content);
            return (
              <button
                key={preset.key}
                type="button"
                title={`${preset.label} · ${sample.font}`}
                onClick={() => onAdd(preset.make(content))}
                className="flex aspect-square min-h-28 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface-subtle p-3 transition-colors hover:border-line-strong"
              >
                <span
                  className="w-full min-w-0 text-center text-ink"
                  style={{
                    fontFamily: `"${sample.font}", serif`,
                    fontSize: Math.max(13, Math.min(sample.size * 1.5, 24)),
                    fontWeight: sample.weight,
                    fontStyle: sample.italic ? "italic" : "normal",
                    letterSpacing: `${Math.min(sample.spacing, 0.2)}em`,
                    textTransform: sample.upper ? "uppercase" : "none",
                    lineHeight: 1.2,
                    overflowWrap: "break-word",
                  }}
                >
                  {sample.text}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle title="Trang trí" />
        <div className="grid grid-cols-2 gap-2">
          <Tile className={OPTION} onClick={() => onAdd(makeLine({ width: 14, size: 0.3 }))}>
            <Minus size={22} strokeWidth={1.6} className="text-ink-2" />
            Đường kẻ
          </Tile>
          <Tile
            className={OPTION}
            onClick={() =>
              onAdd(makeText({ text: monogramLetters(content).filter(Boolean).join(" ") || "A B", font: LED_FONTS.serif, size: 14, italic: true, lineHeight: 1, box: "ring", tone: "main", field: "monogram" }))
            }
          >
            <CircleDot size={22} strokeWidth={1.6} className="text-ink-2" />
            Chữ lồng
          </Tile>
          <Tile className={OPTION} onClick={() => onAdd(makePanel({ box: "light" }))}>
            <RectangleHorizontal size={22} strokeWidth={1.6} className="text-ink-2" />
            Khung mờ sáng
          </Tile>
          <Tile className={OPTION} onClick={() => onAdd(makePanel({ box: "dark" }))}>
            <RectangleHorizontal size={22} strokeWidth={1.6} className="fill-ink/70 text-ink-2" />
            Khung mờ tối
          </Tile>
        </div>
      </section>
    </div>
  );
};

/** Bố cục: mẫu sắp chữ dựng sẵn, xem trước bằng chính nền và thông tin đang dùng */
export const LayoutTab: React.FC<{ draft: LedScreenData; onApply: (key: string) => void }> = ({ draft, onApply }) => {
  const { content } = draft;
  const ratio = draft.width / draft.height;
  const previews = useMemo(() => {
    const measure = createMeasure(ratio);
    return LED_LAYOUT_TEMPLATES.map((template) => ({ template, texts: template.build({ content, ratio, measure }) }));
  }, [content, ratio]);

  return (
    <div className="px-4 pt-3 pb-8">
      <p className="mb-3 text-xs leading-4 text-ink-3">Bấm để thay toàn bộ chữ trên khung bằng bố cục này. Bấm Ctrl+Z nếu muốn quay lại.</p>
      <div className="space-y-3">
        {previews.map(({ template, texts }) => (
          <div key={template.key}>
            <Tile title={template.hint} onClick={() => onApply(template.key)} className="block w-full">
              <LedStage
                paused
                screen={{ width: draft.width, height: draft.height, theme: draft.theme, content: { ...content, effect: "none", texts } }}
                className="w-full rounded-[9px] bg-ink"
              />
            </Tile>
            <span className="mt-1 block text-xs text-ink-2">
              <span className="font-semibold text-ink">{template.label}</span> · {template.hint}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ====================================================================== */
/* Panel phải: khối thuộc tính (cùng kiểu Cài đặt thiệp / phần tử)        */
/* ====================================================================== */

const useExpanded = () => {
  const [collapsed, setCollapsed] = useState<string[]>([]);
  return {
    isOpen: (key: string) => !collapsed.includes(key),
    toggle: (key: string) => setCollapsed((list) => (list.includes(key) ? list.filter((item) => item !== key) : [...list, key])),
  };
};

const PropSection: React.FC<{
  title: string;
  sectionKey: string;
  expanded: ReturnType<typeof useExpanded>;
  children: React.ReactNode;
}> = ({ title, sectionKey, expanded, children }) => (
  <div className="bg-white border border-line rounded-2xl overflow-hidden">
    <SectionHeader title={title} sectionKey={sectionKey} isExpanded={expanded.isOpen(sectionKey)} onToggle={expanded.toggle} />
    <Collapsible open={expanded.isOpen(sectionKey)}>
      <div className="px-4 pt-3 pb-4">{children}</div>
    </Collapsible>
  </div>
);

const PropertyRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-center gap-3 mb-3 last:mb-0">
    <span className="text-sm font-medium text-ink-2 w-24 shrink-0">{label}</span>
    <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
  </div>
);

const SliderProp: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, step = 1, format = (v) => `${Math.round(v)}%`, onChange }) => (
  <PropertyRow label={label}>
    <Slider className="flex-1" min={min} max={max} step={step} value={value} onChange={onChange} tooltip={{ open: false }} />
    <span className="min-w-11 shrink-0 text-right text-xs text-ink-3 tabular-nums">{format(value)}</span>
  </PropertyRow>
);

const Hint: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="-mt-1 mb-3 text-xs leading-4 text-ink-3">{children}</p>
);

const ColorRow: React.FC<{ label: string; value: string; onChange: (hex: string) => void; extra?: React.ReactNode }> = ({ label, value, onChange, extra }) => (
  <PropertyRow label={label}>
    <ColorPicker value={value} disabledAlpha showText onChangeComplete={(next) => onChange(next.toHexString())} />
    {extra}
  </PropertyRow>
);

/** Không chọn gì: thiết lập chung của màn hình */
export const LedScreenSettings: React.FC<
  LedPanelProps & {
    /** Đổi khung hình (thu phóng chữ của mọi trang) */
    onResize: (changes: Pick<LedScreenData, "aspect" | "width" | "height">) => void;
    /** Vị trí trang đang sửa, khi màn hình có nhiều trang */
    page?: { index: number; count: number };
  }
> = ({ draft, kind, patch, patchContent, onResize, page }) => {
  const expanded = useExpanded();
  const { content } = draft;
  const setAspect = (aspect: LedAspect) => {
    const preset = LED_ASPECTS.find((item) => item.value === aspect);
    if (aspect === "custom" || !preset) {
      patch({ aspect });
      return;
    }
    onResize({ aspect, width: preset.width, height: preset.height });
  };

  return (
    <div className="p-4 flex flex-col gap-3">
      <PropSection title={kind === "video" ? "Thông tin video" : "Thông tin màn hình"} sectionKey="info" expanded={expanded}>
        <PropertyRow label="Tên">
          <Input value={draft.title} maxLength={120} onChange={(event) => patch({ title: event.target.value })} placeholder={kind === "video" ? "VD: Video lễ dạm ngõ" : "VD: Màn LED sảnh tiệc"} />
        </PropertyRow>
      </PropSection>

      {page && page.count > 1 && (
        <PropSection title="Chuyển cảnh" sectionKey="pages" expanded={expanded}>
          <SliderProp
            label={`Hiện trang ${page.index + 1}`}
            min={3}
            max={30}
            value={content.duration ?? LED_PAGE_SECONDS}
            format={(value) => `${value} giây`}
            onChange={(duration) => patchContent({ duration })}
          />
          <span className="mb-1.5 block text-sm font-medium text-ink-2">Kiểu chuyển (mọi trang)</span>
          <Segmented<LedTransition> block options={LED_TRANSITIONS} value={content.transition ?? "fade"} onChange={(transition) => patchContent({ transition })} />
        </PropSection>
      )}

      <PropSection title={page && page.count > 1 ? `Màu chủ đạo trang ${page.index + 1}` : "Màu chủ đạo"} sectionKey="colors" expanded={expanded}>
        <Hint>Các dòng chữ đang dùng màu chủ đạo sẽ đổi theo. Đổi phông nền cũng đổi màu này cho hợp.</Hint>
        <ColorRow label="Màu chữ" value={content.textColor} onChange={(textColor) => patchContent({ textColor })} />
        <ColorRow label="Màu nhấn" value={content.accentColor} onChange={(accentColor) => patchContent({ accentColor })} />
      </PropSection>

      {kind === "led" && <PropSection title="Khung hình" sectionKey="frame" expanded={expanded}>
        <div className="space-y-2">
          {LED_ASPECTS.map((item) => {
            const active = draft.aspect === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setAspect(item.value)}
                className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-left transition-colors ${
                  active ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong"
                }`}
              >
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold ${active ? "text-link" : "text-ink"}`}>{item.label}</span>
                  <span className="block text-xs leading-4 text-ink-3">{item.hint}</span>
                </span>
                {item.value !== "custom" && (
                  <span className="shrink-0 text-xs text-ink-3 tabular-nums">
                    {item.width}×{item.height}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {draft.aspect === "custom" && (
          <div className="mt-3">
            <PropertyRow label="Ngang (px)">
              <InputNumber<number> className="flex-1" min={320} max={15360} value={draft.width} onChange={(value) => value && patch({ width: Math.round(value) })} />
            </PropertyRow>
            <PropertyRow label="Dọc (px)">
              <InputNumber<number> className="flex-1" min={120} max={8640} value={draft.height} onChange={(value) => value && patch({ height: Math.round(value) })} />
            </PropertyRow>
          </div>
        )}
      </PropSection>}

      {content.backdrop && (
        <PropSection title="Ảnh nền" sectionKey="backdrop" expanded={expanded}>
          <Hint>{kind === "video" ? "Chọn phần ảnh hiện ra khi ảnh không đúng tỉ lệ 16:9." : "Chọn phần ảnh hiện ra khi khung rộng hơn ảnh (21:9, 32:9)."}</Hint>
          <SliderProp label="Ngang" min={0} max={100} value={content.backdropX ?? 50} onChange={(backdropX) => patchContent({ backdropX })} />
          <SliderProp label="Dọc" min={0} max={100} value={content.backdropY ?? 50} onChange={(backdropY) => patchContent({ backdropY })} />
        </PropSection>
      )}
    </div>
  );
};

export const ELEMENT_TITLES: Record<LedElement["kind"], string> = {
  text: "Văn bản",
  line: "Đường kẻ",
  panel: "Khung mờ",
};

/** Đang chọn một phần tử: nội dung, kiểu chữ, khung, vị trí */
export const LedElementSettings: React.FC<{
  element: LedElement;
  draft: LedScreenData;
  kind: LedKind;
  onChange: (changes: Partial<LedElement>) => void;
  onDelete: () => void;
}> = ({ element, draft, kind, onChange, onDelete }) => {
  const expanded = useExpanded();
  if (element.kind === "text") return <LedTextProperties element={element} draft={draft} kind={kind} onChange={onChange} onDelete={onDelete} />;
  const { content } = draft;
  const color = elementColor(element, content);
  const px = (size: number) => Math.max(1, Math.round((size * draft.height) / 100));
  const fromPx = (value: number) => Math.round(((value * 100) / draft.height) * 100) / 100;
  const widthPx = Math.round((element.width * draft.width) / 100);
  const heightPx = px(element.size);
  const clampPct = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;

  const colorRow = (
    <ColorRow
      label="Màu"
      value={color}
      onChange={(hex) => onChange({ color: hex, tone: undefined })}
      extra={
        element.tone ? (
          <Tooltip title="Đang theo màu chủ đạo, đổi phông nền là đổi theo">
            <span className="whitespace-nowrap text-xs text-ink-3">Màu chung</span>
          </Tooltip>
        ) : (
          <Tooltip title="Dùng lại màu chủ đạo">
            <LinkButton className="whitespace-nowrap" onClick={() => onChange({ tone: "main" })}>
              Màu chung
            </LinkButton>
          </Tooltip>
        )
      }
    />
  );

  return (
    <div className="p-4 flex flex-col gap-3">
      {element.kind === "line" && (
        <PropSection title="Đường kẻ" sectionKey="line" expanded={expanded}>
          {colorRow}
          <PropertyRow label="Độ dày (px)">
            <InputNumber<number> className="w-24!" min={1} max={40} value={px(element.size)} onChange={(value) => value && onChange({ size: fromPx(value) })} />
          </PropertyRow>
          <SliderProp label="Độ mờ" min={0.05} max={1} step={0.01} value={element.opacity} format={(v) => v.toFixed(2)} onChange={(opacity) => onChange({ opacity })} />
        </PropSection>
      )}

      {element.kind === "panel" && (
        <PropSection title="Khung mờ" sectionKey="panel" expanded={expanded}>
          <Segmented<LedTextBox>
            block
            value={element.box === "dark" ? "dark" : "light"}
            onChange={(box) => onChange({ box })}
            options={[
              { value: "light", label: "Sáng" },
              { value: "dark", label: "Tối" },
            ]}
          />
          <div className="mt-3">
            <SliderProp label="Độ mờ" min={0.05} max={1} step={0.01} value={element.opacity} format={(v) => v.toFixed(2)} onChange={(opacity) => onChange({ opacity })} />
          </div>
        </PropSection>
      )}

      <PositionSection
        position={{ x: (element.x * draft.width) / 100 - widthPx / 2, y: (element.y * draft.height) / 100 - heightPx / 2 }}
        size={{ width: widthPx, height: heightPx }}
        rotation={element.rotation}
        isExpanded={expanded.isOpen("position")}
        onToggle={expanded.toggle}
        onPositionChange={(key, value) =>
          onChange(key === "x" ? { x: clampPct(((value + widthPx / 2) * 100) / draft.width) } : { y: clampPct(((value + heightPx / 2) * 100) / draft.height) })
        }
        onSizeChange={(key, value) =>
          onChange(key === "width" ? { width: Math.min(100, Math.max(1, Math.round(((value * 100) / draft.width) * 100) / 100)) } : { size: fromPx(Math.max(1, value)) })
        }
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
