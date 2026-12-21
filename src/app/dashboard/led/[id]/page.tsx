"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { App, Button, ColorPicker, Input, InputNumber, Segmented, Select, Skeleton, Slider } from "antd";
import { BookHeart, ChevronLeft, Copy, Crosshair, ImagePlus, Play, Save } from "lucide-react";
import { errorText, useDashboardQuery } from "@/features/dashboard/api";
import { Card, ErrorState } from "@/features/dashboard/ui";
import { fetchWeddingProfile } from "@/features/wedding-profile/profile";
import { uploadPhoto } from "@/lib/upload";
import {
  fetchLedScreen,
  backdropLook,
  LED_ASPECTS,
  LED_BACKDROPS,
  LED_EFFECTS,
  LED_JOINERS,
  LED_LAYOUTS,
  LED_PANELS,
  LED_THEME_KEYS,
  LED_THEMES,
  ledDisplayPath,
  monogramLetters,
  saveLedScreen,
  toLedData,
  type LedAspect,
  type LedContent,
  type LedEffect,
  type LedLayout,
  type LedPanel,
  type LedScreenData,
  type LedTheme,
} from "@/features/led/led";
import { LedStage } from "@/features/led/LedStage";

/** "2026-12-20T18:00" -> "20.12.2026" (giống API khi tạo từ hồ sơ cưới) */
const formatProfileDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : "";
};

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm text-ink-2">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
  </label>
);

export default function LedScreenEditorPage() {
  const { id } = useParams<{ id: string }>();
  const { message } = App.useApp();
  const { data, setData, loading, error, reload } = useDashboardQuery(() => fetchLedScreen(id), [id]);
  const [draft, setDraft] = useState<LedScreenData | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [filling, setFilling] = useState(false);
  const [uploading, setUploading] = useState(false);
  /** Tab của thẻ Phông nền; null = theo màn hình đang có ảnh nền hay không */
  const [bgTab, setBgTab] = useState<"image" | "motion" | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Bản nháp theo bản đã lưu: lần tải đầu và sau mỗi lần lưu (đặt khi render, không cần effect)
  if (data && syncedAt !== `${data.id}:${data.updatedAt}`) {
    setSyncedAt(`${data.id}:${data.updatedAt}`);
    setDraft(toLedData(data));
  }

  const dirty = Boolean(data && draft && JSON.stringify(draft) !== JSON.stringify(toLedData(data)));

  // Rời trang khi chưa lưu: trình duyệt hỏi lại
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const patch = (changes: Partial<LedScreenData>) => setDraft((current) => (current ? { ...current, ...changes } : current));
  const patchContent = (changes: Partial<LedContent>) =>
    setDraft((current) => (current ? { ...current, content: { ...current.content, ...changes } } : current));

  const setAspect = (aspect: LedAspect) => {
    const preset = LED_ASPECTS.find((item) => item.value === aspect);
    patch(aspect === "custom" || !preset ? { aspect } : { aspect, width: preset.width, height: preset.height });
  };

  // Đổi phông nền thì đổi luôn màu chữ hợp với nền đó (vẫn chỉnh lại được). Nền động: bỏ ảnh nền.
  const setTheme = (theme: LedTheme) =>
    setDraft((current) =>
      current
        ? {
            ...current,
            theme,
            content: {
              ...current.content,
              backdrop: "",
              panel: "none",
              textColor: LED_THEMES[theme].textColor,
              accentColor: LED_THEMES[theme].accentColor,
            },
          }
        : current,
    );

  const uploadBackdrop = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      message.error("Hãy chọn một tệp ảnh (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error("Ảnh tối đa 10MB");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadPhoto(file);
      patchContent({ backdrop: url, backdropX: 50, backdropY: 50, panel: "light" });
      message.success("Đã tải ảnh nền lên. Kéo khối chữ vào chỗ trống của ảnh nhé");
    } catch (err) {
      message.error(errorText(err, "Chưa tải được ảnh, hãy thử lại"));
    } finally {
      setUploading(false);
    }
  };

  const fillFromProfile = async () => {
    setFilling(true);
    try {
      const profile = await fetchWeddingProfile();
      if (!profile.groomName && !profile.brideName && !profile.weddingDate) {
        message.info("Hồ sơ cưới chưa có tên và ngày cưới");
        return;
      }
      patchContent({
        groom: profile.groomName || draft?.content.groom || "",
        bride: profile.brideName || draft?.content.bride || "",
        date: formatProfileDate(profile.weddingDate) || draft?.content.date || "",
      });
    } catch (err) {
      message.error(errorText(err));
    } finally {
      setFilling(false);
    }
  };

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      message.error("Hãy đặt tên màn hình");
      return;
    }
    setSaving(true);
    try {
      setData(await saveLedScreen(id, { ...draft, title: draft.title.trim() }));
      message.success("Đã lưu màn hình");
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ledDisplayPath(id)}`);
      message.success("Đã sao chép link trình chiếu");
    } catch {
      message.error("Trình duyệt không cho sao chép, hãy mở trang trình chiếu rồi sao chép địa chỉ");
    }
  };

  const back = (
    <Link
      href="/dashboard/led"
      className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-ink-3! transition-colors hover:text-ink!"
    >
      <ChevronLeft size={16} />
      Màn hình LED
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  }

  if ((loading && !data) || !draft) {
    return (
      <>
        {back}
        <Skeleton active title={{ width: "40%" }} paragraph={{ rows: 1 }} />
        <Skeleton.Node active className="mt-6 aspect-video! h-auto! w-full!" />
      </>
    );
  }

  const { content } = draft;
  const tab = bgTab ?? (content.backdrop ? "image" : "motion");
  const customBackdrop = Boolean(content.backdrop) && !LED_BACKDROPS.some((item) => item.src === content.backdrop);
  const ratio = draft.width / draft.height;

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="m-0 min-w-0 truncate text-[22px] leading-tight font-semibold text-ink lg:text-[28px]">{draft.title || "Màn hình"}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Button shape="round" icon={<Copy size={15} />} onClick={copyLink}>
            Sao chép link
          </Button>
          <a href={ledDisplayPath(id)} target="_blank" rel="noopener noreferrer">
            <Button shape="round" icon={<Play size={15} />}>
              Trình chiếu
            </Button>
          </a>
          <Button type="primary" shape="round" icon={<Save size={15} />} loading={saving} disabled={!dirty} onClick={save}>
            {dirty ? "Lưu thay đổi" : "Đã lưu"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
          <div
            className="flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-ink ring-1 ring-line"
            style={{ containerType: "size" }}
          >
            <LedStage
              screen={draft}
              style={{ width: `min(100cqw, ${ratio * 100}cqh)` }}
              onMoveText={(textX, textY) => patchContent({ textX, textY })}
            />
          </div>
          <p className="mt-2 mb-0 text-xs text-ink-3">
            Xem trước {draft.width}×{draft.height}px. Kéo khối chữ để đổi vị trí. {dirty ? "Trình chiếu đang dùng bản đã lưu, hãy lưu để cập nhật." : "Trình chiếu đang dùng đúng bản này."}
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <Card title="Khung hình">
            <div className="flex flex-col gap-4">
              <Field label="Tên màn hình">
                <Input value={draft.title} maxLength={120} onChange={(event) => patch({ title: event.target.value })} placeholder="VD: Màn LED sảnh tiệc" />
              </Field>
              <Field label="Tỉ lệ" hint={LED_ASPECTS.find((item) => item.value === draft.aspect)?.hint}>
                <Segmented<LedAspect>
                  block
                  className="[&_.ant-segmented-item-label]:px-1.5!"
                  value={draft.aspect}
                  onChange={setAspect}
                  options={LED_ASPECTS.map((item) => ({ value: item.value, label: item.label }))}
                />
              </Field>
              {draft.aspect === "custom" && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Chiều ngang (px)">
                    <InputNumber<number>
                      className="w-full!"
                      min={320}
                      max={15360}
                      value={draft.width}
                      onChange={(value) => value && patch({ width: Math.round(value) })}
                    />
                  </Field>
                  <Field label="Chiều dọc (px)">
                    <InputNumber<number>
                      className="w-full!"
                      min={120}
                      max={8640}
                      value={draft.height}
                      onChange={(value) => value && patch({ height: Math.round(value) })}
                    />
                  </Field>
                </div>
              )}
            </div>
          </Card>

          <Card title="Bố cục chữ">
            <div className="flex flex-col gap-4">
              <Field label="Kiểu" hint={LED_LAYOUTS.find((item) => item.value === (content.layout ?? "script"))?.hint}>
                <Segmented<LedLayout>
                  block
                  value={content.layout ?? "script"}
                  onChange={(layout) => patchContent({ layout })}
                  options={LED_LAYOUTS.map((item) => ({ value: item.value, label: item.label }))}
                />
              </Field>
              {content.layout === "monogram" && (
                <Field label="Chữ lồng" hint="Để trống thì lấy chữ cái đầu tên gọi của hai bạn.">
                  <Input
                    value={content.monogram ?? ""}
                    maxLength={8}
                    onChange={(event) => patchContent({ monogram: event.target.value })}
                    placeholder={monogramLetters({ groom: content.groom, bride: content.bride }).join(" & ")}
                  />
                </Field>
              )}
            </div>
          </Card>

          <Card
            title="Phông nền"
            action={
              <Segmented<"image" | "motion">
                size="small"
                value={tab}
                onChange={setBgTab}
                options={[
                  { value: "image", label: "Ảnh nền" },
                  { value: "motion", label: "Nền động" },
                ]}
              />
            }
          >
            {tab === "image" ? (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={uploading}
                    className="flex aspect-video flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line px-2 text-center text-xs text-ink-3 transition-colors hover:border-primary hover:text-primary"
                  >
                    <ImagePlus size={20} />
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
                      if (file) void uploadBackdrop(file);
                    }}
                  />
                  {customBackdrop && (
                    <button type="button" aria-pressed className="rounded-xl border border-primary bg-primary-soft p-1.5 text-left">
                      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh người dùng tải lên */}
                      <img src={content.backdrop} alt="" className="aspect-video w-full rounded-lg object-cover" />
                      <span className="mt-1.5 block px-1 text-[13px] font-semibold text-ink">Ảnh của bạn</span>
                    </button>
                  )}
                  {LED_BACKDROPS.map((item) => {
                    const active = content.backdrop === item.src;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => patchContent(backdropLook(item))}
                        aria-pressed={active}
                        className={`rounded-xl border p-1.5 text-left transition-colors ${
                          active ? "border-primary bg-primary-soft" : "border-line hover:border-ink-4"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ trong thư viện */}
                        <img src={item.thumb} alt="" loading="lazy" className="aspect-video w-full rounded-lg object-cover" />
                        <span className="mt-1.5 block px-1 pb-0.5 text-[13px] font-semibold text-ink">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
                {content.backdrop && (
                  <>
                    <Field label="Hiệu ứng trên ảnh">
                      <Segmented<LedEffect>
                        block
                        value={content.effect ?? "sparkle"}
                        onChange={(effect) => patchContent({ effect })}
                        options={LED_EFFECTS.map((item) => ({ value: item.value, label: item.label }))}
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Dịch ảnh ngang" hint="Có tác dụng khi khung cắt bớt ảnh (21:9, 32:9…)">
                        <Slider min={0} max={100} value={content.backdropX ?? 50} onChange={(backdropX) => patchContent({ backdropX })} />
                      </Field>
                      <Field label="Dịch ảnh dọc">
                        <Slider min={0} max={100} value={content.backdropY ?? 50} onChange={(backdropY) => patchContent({ backdropY })} />
                      </Field>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {LED_THEME_KEYS.map((key) => {
                  const theme = LED_THEMES[key];
                  const active = !content.backdrop && draft.theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      aria-pressed={active}
                      className={`rounded-xl border p-1.5 text-left transition-colors ${
                        active ? "border-primary bg-primary-soft" : "border-line hover:border-ink-4"
                      }`}
                    >
                      <LedStage
                        paused
                        screen={{
                          width: 16,
                          height: 9,
                          theme: key,
                          content: {
                            ...content,
                            backdrop: "",
                            panel: "none",
                            textX: 50,
                            textY: 50,
                            textWidth: 88,
                            eyebrow: "",
                            footer: "",
                            date: "",
                            textColor: theme.textColor,
                            accentColor: theme.accentColor,
                          },
                        }}
                        className="w-full rounded-lg"
                      />
                      <span className="mt-1.5 block px-1 text-[13px] font-semibold text-ink">{theme.label}</span>
                      <span className="block px-1 pb-0.5 text-xs leading-4 text-ink-3">{theme.description}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            title="Vị trí chữ"
            action={
              <Button
                size="small"
                shape="round"
                icon={<Crosshair size={14} />}
                onClick={() => patchContent({ textX: 50, textY: 50 })}
              >
                Về giữa
              </Button>
            }
          >
            <div className="flex flex-col gap-4">
              <p className="m-0 text-xs text-ink-3">Kéo khối chữ trên khung xem trước, hoặc chỉnh chính xác bên dưới.</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label={`Ngang: ${Math.round(content.textX ?? 50)}%`}>
                  <Slider min={0} max={100} step={0.5} value={content.textX ?? 50} onChange={(textX) => patchContent({ textX })} />
                </Field>
                <Field label={`Dọc: ${Math.round(content.textY ?? 50)}%`}>
                  <Slider min={0} max={100} step={0.5} value={content.textY ?? 50} onChange={(textY) => patchContent({ textY })} />
                </Field>
              </div>
              <Field label={`Độ rộng khối chữ: ${Math.round(content.textWidth ?? 88)}%`} hint="Thu hẹp để tên xuống dòng, nằm gọn trong lòng vòm hoa.">
                <Slider min={20} max={100} value={content.textWidth ?? 88} onChange={(textWidth) => patchContent({ textWidth })} />
              </Field>
              <Field label="Khung sau chữ" hint="Nền mờ phía sau chữ giúp chữ nổi trên ảnh nhiều chi tiết.">
                <Segmented<LedPanel>
                  block
                  value={content.panel ?? "none"}
                  onChange={(panel) => patchContent({ panel })}
                  options={LED_PANELS.map((item) => ({ value: item.value, label: item.label }))}
                />
              </Field>
            </div>
          </Card>

          <Card
            title="Nội dung"
            action={
              <Button size="small" shape="round" icon={<BookHeart size={14} />} loading={filling} onClick={fillFromProfile}>
                Lấy từ hồ sơ cưới
              </Button>
            }
          >
            <div className="flex flex-col gap-4">
              <Field label="Dòng trên">
                <Input value={content.eyebrow} maxLength={60} onChange={(event) => patchContent({ eyebrow: event.target.value })} placeholder="VD: Lễ thành hôn" />
              </Field>
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                <Field label="Chú rể">
                  <Input value={content.groom} maxLength={60} onChange={(event) => patchContent({ groom: event.target.value })} />
                </Field>
                <Select
                  value={content.joiner}
                  onChange={(joiner) => patchContent({ joiner })}
                  options={LED_JOINERS.map((value) => ({ value, label: value }))}
                  aria-label="Ký tự nối hai tên"
                  className="w-16!"
                />
                <Field label="Cô dâu">
                  <Input value={content.bride} maxLength={60} onChange={(event) => patchContent({ bride: event.target.value })} />
                </Field>
              </div>
              <Field label="Ngày">
                <Input value={content.date} maxLength={60} onChange={(event) => patchContent({ date: event.target.value })} placeholder="VD: 20.12.2026" />
              </Field>
              <Field label="Dòng dưới">
                <Input value={content.footer} maxLength={120} onChange={(event) => patchContent({ footer: event.target.value })} placeholder="VD: Cảm ơn quý khách đã đến chung vui" />
              </Field>
              <p className="m-0 text-xs text-ink-3">Để trống dòng nào thì dòng đó được ẩn.</p>
            </div>
          </Card>

          <Card title="Màu và cỡ chữ">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-6">
                <Field label="Màu chữ">
                  <ColorPicker
                    value={content.textColor}
                    disabledAlpha
                    showText
                    onChangeComplete={(color) => patchContent({ textColor: color.toHexString() })}
                  />
                </Field>
                <Field label="Màu nhấn">
                  <ColorPicker
                    value={content.accentColor}
                    disabledAlpha
                    showText
                    onChangeComplete={(color) => patchContent({ accentColor: color.toHexString() })}
                  />
                </Field>
              </div>
              <Field label={`Cỡ chữ: ${Math.round(content.fontScale * 100)}%`}>
                <Slider
                  min={60}
                  max={160}
                  step={5}
                  value={Math.round(content.fontScale * 100)}
                  onChange={(value) => patchContent({ fontScale: value / 100 })}
                  tooltip={{ formatter: (value) => `${value}%` }}
                />
              </Field>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
