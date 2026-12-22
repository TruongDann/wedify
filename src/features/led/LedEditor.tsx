"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { App, Skeleton } from "antd";
import { AlignCenter, Film, Image as ImageIcon, LayoutTemplate, Music, SlidersHorizontal, Type, WandSparkles } from "lucide-react";
import { errorText, useDashboardQuery } from "@/features/dashboard/api";
import { ErrorState } from "@/features/dashboard/ui";
import { fetchWeddingProfile } from "@/features/wedding-profile/profile";
import { uploadPhoto } from "@/lib/upload";
import { COMPACT_QUERY, MOBILE_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { EditorSidebar, bottomButton, type TabConfig } from "@/features/editor/components/EditorSidebar";
import { ZoomControl } from "@/features/editor/components/CanvasSideToolbar";
import { useKeyRepeatLimit } from "@/features/editor/hooks/useKeyRepeatLimit";
import { LeftPanelShell, RightPanelShell } from "@/features/editor/panels/PanelShell";
import { loadGoogleFonts } from "@/utils/fontLoader";
import {
  fetchLedScreen,
  LED_FONTS,
  LED_KIND_NOUN,
  LED_THEMES,
  ledDisplayPath,
  ledEditorPath,
  saveLedScreen,
  toLedData,
  type LedContent,
  type LedKind,
  type LedScreenData,
  type LedTheme,
} from "./led";
import {
  createMeasure,
  currentLines,
  duplicateElements,
  groupElements,
  LED_ELEMENT_LIMIT,
  LED_LAYOUT_TEMPLATES,
  legacyElements,
  nudgeElements,
  refitElements,
  removeElements,
  ungroupElements,
  type LedElement,
} from "./ledElements";
import { applyLedTemplate, templatesOf, type LedTemplate } from "./ledTemplates";
import {
  changedPage,
  insertPage,
  LED_PAGE_PRESETS,
  movePage,
  pageCount,
  pageView,
  removePage,
  resizeScreen,
  setWeddingInfo,
  withPageView,
} from "./ledPages";
import { LedPageStrip } from "./LedPageStrip";
import { LedSlides } from "./LedSlides";
import { LedMusicTab } from "./LedMusicTab";
import { LedVideoExport } from "./LedVideoExport";
import { LedCanvasEditor, type LedChangeMode } from "./LedCanvasEditor";
import { LedEditorHeader, type LedSaveStatus } from "./LedEditorHeader";
import {
  BackdropTab,
  EffectTab,
  ELEMENT_TITLES,
  LayoutTab,
  LedElementSettings,
  LedScreenSettings,
  MotionTab,
  TemplateTab,
  TextTab,
  type WeddingInfo,
} from "./LedEditorPanels";

// Trình sửa dùng chung cho màn hình LED (/dashboard/led/[id]) và video dạm ngõ (/dashboard/videos/[id]).
// Video cố định 16:9, một trang; nút chính là "Tải video" thay cho "Trình chiếu".

/** "2026-12-20T18:00" -> "20.12.2026" (giống API khi tạo từ hồ sơ cưới) */
const formatProfileDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : "";
};

type LedTab = "template" | "backdrop" | "motion" | "effect" | "text" | "layout" | "music";

const TABS: TabConfig<LedTab>[] = [
  { key: "template", icon: LayoutTemplate, label: "Mẫu", tooltip: "Mẫu hoàn chỉnh: nền, màu và bố cục chữ" },
  { key: "backdrop", icon: ImageIcon, label: "Ảnh nền", tooltip: "Ảnh phía sau chữ" },
  { key: "motion", icon: Film, label: "Nền động", tooltip: "Phông nền chuyển động có sẵn" },
  { key: "effect", icon: WandSparkles, label: "Hiệu ứng", tooltip: "Pháo hoa, tim bay, giấy màu, tuyết…" },
  { key: "text", icon: Type, label: "Văn bản", tooltip: "Tên, ngày và lời chào" },
  { key: "layout", icon: AlignCenter, label: "Bố cục", tooltip: "Kiểu sắp chữ" },
  { key: "music", icon: Music, label: "Âm nhạc", tooltip: "Danh sách nhạc phát khi trình chiếu" },
];

const TABS_OF: Record<LedKind, TabConfig<LedTab>[]> = {
  led: TABS,
  video: TABS.map((tab) => (tab.key === "music" ? { ...tab, tooltip: "Nhạc ghép vào video" } : tab)),
};

const PANEL_META: Record<LedTab, { title: string; description?: string }> = {
  template: { title: "Mẫu", description: "Đổi cả nền, màu và bố cục, giữ nguyên tên và ngày." },
  backdrop: { title: "Ảnh nền", description: "Bấm vào ảnh để đặt phía sau chữ." },
  motion: { title: "Nền động", description: "Phông nền chuyển động, màu chữ đổi theo nền." },
  effect: { title: "Hiệu ứng", description: "Hiệu ứng chạy phía trước nền, sau chữ." },
  text: { title: "Văn bản", description: "Bấm để thêm chữ vào khung." },
  layout: { title: "Bố cục", description: "Bố cục dựng sẵn cho toàn bộ chữ." },
  music: { title: "Âm nhạc" },
};

/** Gõ liên tục (kéo thanh trượt, gõ chữ) trong khoảng này chỉ tính là một bước hoàn tác */
const HISTORY_MERGE_MS = 700;
const AUTOSAVE_MS = 1200;

const ARROWS: Record<string, [number, number] | undefined> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const panelSlide = "flex shrink-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-smooth motion-reduce:transition-none";

/** Bản gửi lên API: bỏ khoảng trắng thừa ở tên */
const normalize = (draft: LedScreenData): LedScreenData => ({ ...draft, title: draft.title.trim() });
const snapshot = (draft: LedScreenData) => JSON.stringify(normalize(draft));

/** Thời điểm sửa gần nhất: gộp các lần sửa liên tiếp thành một bước hoàn tác */
const editClock = () => Date.now();

const clampPct = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;

/**
 * Đo vùng chữ đang hiện trên khung (% khung) để dời và phóng cả nhóm vào chỗ trống của ảnh nền.
 * Trả về null nếu chưa có gì để đo.
 */
const measureGroup = () => {
  const stage = document.querySelector<HTMLElement>("[data-led-main] [data-led-stage]");
  const inks = stage ? Array.from(stage.querySelectorAll<HTMLElement>("[data-led-ink]")) : [];
  if (!stage || !inks.length) return null;
  const frame = stage.getBoundingClientRect();
  const rects = inks.map((ink) => ink.getBoundingClientRect()).filter((rect) => rect.width && rect.height);
  if (!rects.length) return null;
  const left = Math.min(...rects.map((rect) => rect.left));
  const right = Math.max(...rects.map((rect) => rect.right));
  const top = Math.min(...rects.map((rect) => rect.top));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return {
    cx: (((left + right) / 2 - frame.left) / frame.width) * 100,
    cy: (((top + bottom) / 2 - frame.top) / frame.height) * 100,
    width: ((right - left) / frame.width) * 100,
    height: ((bottom - top) / frame.height) * 100,
  };
};

const isTyping = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return Boolean(el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable));
};

export const LedEditor: React.FC<{ kind: LedKind }> = ({ kind }) => {
  const noun = LED_KIND_NOUN[kind];
  const tabs = TABS_OF[kind];
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const startTemplate = useSearchParams().get("template");
  const { message } = App.useApp();
  const { data, setData, loading, error, reload } = useDashboardQuery(() => fetchLedScreen(id), [id]);

  // Mở nhầm loại (id màn hình LED ở đường dẫn video hoặc ngược lại): chuyển sang đúng trình sửa
  const wrongKind = !!data && data.kind !== kind;
  useEffect(() => {
    if (wrongKind) router.replace(ledEditorPath(kind === "video" ? "led" : "video", id));
  }, [wrongKind, kind, id, router]);

  const [draft, setDraft] = useState<LedScreenData | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  /** Bản đã lưu gần nhất (dạng chuỗi) để biết còn thay đổi chưa lưu không */
  const [savedJson, setSavedJson] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{ json: string; text: string } | null>(null);
  const [filling, setFilling] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Hoàn tác / làm lại
  const [past, setPast] = useState<LedScreenData[]>([]);
  const [future, setFuture] = useState<LedScreenData[]>([]);
  const lastEditAt = useRef(0);

  // Giao diện: giống editor thiệp
  const [activeTab, setActiveTab] = useState<LedTab>("template");
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  // Vùng chọn như editor thiệp: nhiều phần tử, selectedId là phần tử vừa bấm (bảng thuộc tính chỉnh phần tử này)
  const [selection, setSelection] = useState<{ ids: string[]; primary: string | null }>({ ids: [], primary: null });
  const selectedId = selection.primary;
  const selectedIds = selection.ids;
  const select = (ids: string[], primary: string | null = ids[0] ?? null) => setSelection({ ids, primary: primary && ids.includes(primary) ? primary : (ids[0] ?? null) });
  const setSelectedId = (id: string | null) => select(id ? [id] : [], id);
  const clipboard = useRef<LedElement[]>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [layoutApplied, setLayoutApplied] = useState<boolean | null>(null);
  if (layoutApplied !== isCompact) {
    setLayoutApplied(isCompact);
    setIsLeftPanelOpen(!isCompact);
    setIsRightPanelOpen(false);
  }

  // Font mặc định của màn LED: đợi tải xong rồi mới dựng chữ (đo bề ngang chữ để không tràn dòng)
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    void loadGoogleFonts(Object.values(LED_FONTS)).finally(() => setFontsReady(true));
  }, []);

  // Bản nháp lấy từ bản đã lưu một lần khi mở màn hình (sau đó tự lưu, không ghi đè thay đổi đang gõ)
  if (data && fontsReady && loadedId !== data.id) {
    const loaded = toLedData(data);
    // Màn hình tạo trước khi có hộp văn bản: dựng lại các dòng chữ thành phần tử để sửa từng dòng
    if (!Array.isArray(loaded.content.texts)) {
      const ratio = loaded.width / loaded.height;
      loaded.content = { ...loaded.content, texts: legacyElements(loaded.content, ratio, createMeasure(ratio)) };
    }
    // Vào từ trang giới thiệu với một mẫu đã chọn (?template=): áp mẫu đó, tự lưu như một thay đổi bình thường
    const wanted = data.kind === kind ? templatesOf(kind).find((template) => template.key === startTemplate) : undefined;
    setLoadedId(data.id);
    setDraft(wanted ? applyLedTemplate(loaded, wanted) : loaded);
    setSavedJson(snapshot(loaded));
    setPast([]);
    setFuture([]);
  }

  // Đã áp mẫu thì bỏ ?template= khỏi địa chỉ, để tải lại trang không áp đè lên phần đã sửa
  const templateUsed = Boolean(loadedId && startTemplate);
  useEffect(() => {
    if (templateUsed) window.history.replaceState(null, "", window.location.pathname);
  }, [templateUsed]);

  const draftJson = draft ? snapshot(draft) : "";
  const dirty = Boolean(draft) && draftJson !== savedJson;

  /**
   * Đổi bản nháp, ghi lịch sử hoàn tác. Gõ chữ, kéo thanh trượt, kéo phần tử liên tục được gộp thành một bước;
   * thao tác rời (thêm, xoá, đổi bố cục, đổi nền) truyền step = true để luôn là một bước riêng.
   */
  const apply = (next: LedScreenData, step: boolean | "silent" = false) => {
    if (!draft) return;
    const now = editClock();
    // silent: đang kéo trên khung, bước hoàn tác đã mở lúc bắt đầu kéo
    if (step === true || (step === false && now - lastEditAt.current > HISTORY_MERGE_MS)) setPast((list) => [...list.slice(-49), draft]);
    lastEditAt.current = step === false ? now : 0;
    setFuture([]);
    setDraft(next);
  };

  // Màn hình nhiều trang: mọi thao tác sửa nền, chữ, màu làm trên trang đang mở (`view`) rồi ghép lại vào `draft`
  const pages = draft ? pageCount(draft) : 1;
  const page = Math.min(pageIndex, pages - 1);
  const view = draft && pageView(draft, page);
  const applyView = (next: LedScreenData, step: boolean | "silent" = false) => draft && apply(withPageView(draft, page, next), step);
  const patch = (changes: Partial<LedScreenData>) => view && applyView({ ...view, ...changes });
  const patchContent = (changes: Partial<LedContent>, step = false) => view && applyView({ ...view, content: { ...view.content, ...changes } }, step);

  const openPage = (index: number) => {
    setPageIndex(index);
    setSelectedId(null);
  };
  const addPage = (next: LedScreenData) => {
    if (!draft) return;
    apply(insertPage(draft, page + 1, next), true);
    openPage(page + 1);
  };
  const addPresetPage = (key: string) => {
    const preset = LED_PAGE_PRESETS.find((item) => item.key === key);
    if (!view || !preset) return;
    // Bố cục trang mẫu dựng cho khung 16:9, thu lại theo khung của màn hình này
    const texts = refitElements(preset.texts(view.content), 16 / 9, view.width / view.height);
    addPage({ ...view, content: { ...view.content, texts } });
  };
  const duplicatePage = (index: number) => {
    if (!draft) return;
    const source = pageView(draft, index);
    apply(insertPage(draft, index + 1, { ...source, content: { ...source.content, texts: [...(source.content.texts ?? [])] } }), true);
    openPage(index + 1);
  };
  const reorderPage = (index: number, to: number) => {
    if (!draft) return;
    apply(movePage(draft, index, to), true);
    openPage(to);
  };
  const deletePage = (index: number) => {
    if (!draft || pages < 2) return;
    apply(removePage(draft, index), true);
    openPage(Math.max(0, index - 1));
    message.success(`Đã xoá trang ${index + 1}. Bấm Ctrl+Z nếu muốn lấy lại`);
  };

  const texts = view?.content.texts ?? [];
  const selected = texts.find((element) => element.id === selectedId) ?? null;
  const setTexts = (next: LedElement[], step: boolean | "silent" = false) =>
    view && applyView({ ...view, content: { ...view.content, texts: next } }, step);
  const changeTexts = (next: LedElement[], mode: LedChangeMode) => setTexts(next, mode === "step" ? true : "silent");
  const updateElement = (elementId: string, changes: Partial<LedElement>) =>
    setTexts(texts.map((element) => (element.id === elementId ? { ...element, ...changes } : element)));

  const addElement = (element: LedElement) => {
    if (texts.length >= LED_ELEMENT_LIMIT) {
      message.warning(`Mỗi ${noun} tối đa ${LED_ELEMENT_LIMIT} phần tử`);
      return;
    }
    // Không đặt chồng khít lên phần tử đã có ở giữa
    let y = element.y;
    while (texts.some((other) => Math.abs(other.x - element.x) < 1 && Math.abs(other.y - y) < 1) && y < 90) y += 4;
    setTexts([...texts, { ...element, y }], true);
    setSelectedId(element.id);
    if (isMobile) setIsLeftPanelOpen(false);
  };
  const duplicateSelected = () => {
    if (!selectedIds.length) return;
    if (texts.length >= LED_ELEMENT_LIMIT) {
      message.warning(`Mỗi ${noun} tối đa ${LED_ELEMENT_LIMIT} phần tử`);
      return;
    }
    const result = duplicateElements(texts, selectedIds);
    setTexts(result.texts, true);
    select(result.ids);
  };
  const deleteSelected = () => {
    if (!selectedIds.length) return;
    setTexts(removeElements(texts, selectedIds), true);
    select([]);
  };
  const copySelected = () => {
    clipboard.current = texts.filter((element) => selectedIds.includes(element.id));
  };
  const paste = () => {
    if (!clipboard.current.length) return;
    const merged = [...texts, ...clipboard.current.map((element) => ({ ...element }))];
    const result = duplicateElements(merged, clipboard.current.map((element) => element.id));
    // Bản dán là bản sao của các phần tử đã chép (bản gốc có thể đã bị xoá)
    const next = [...texts, ...result.texts.slice(merged.length)];
    if (next.length === texts.length) {
      message.warning(`Mỗi ${noun} tối đa ${LED_ELEMENT_LIMIT} phần tử`);
      return;
    }
    setTexts(next, true);
    select(result.ids);
    clipboard.current = next.filter((element) => result.ids.includes(element.id));
  };
  const groupSelected = (ungroup: boolean) => {
    if (selectedIds.length < (ungroup ? 1 : 2)) return;
    setTexts(ungroup ? ungroupElements(texts, selectedIds) : groupElements(texts, selectedIds), true);
  };

  /** Đổi tên, ngày: cập nhật luôn các dòng gắn với thông tin cưới, ở mọi trang */
  const setWedding = (changes: Partial<WeddingInfo>) => draft && apply(setWeddingInfo(draft, changes));

  /** Thay toàn bộ chữ bằng một bố cục dựng sẵn (giữ dòng trên, dòng dưới đang có) */
  const applyLayout = (key: string) => {
    const template = LED_LAYOUT_TEMPLATES.find((item) => item.key === key);
    if (!view || !template) return;
    const ratio = view.width / view.height;
    const content = { ...view.content, ...currentLines(view.content) };
    applyView({ ...view, content: { ...content, texts: template.build({ content, ratio, measure: createMeasure(ratio) }) } }, true);
    setSelectedId(null);
    message.success(`Đã đổi sang bố cục ${template.label}. Bấm Ctrl+Z nếu muốn quay lại`);
  };

  /** Đổi mẫu: nền, màu, bố cục chữ mới; giữ tên, ngày, dòng trên, dòng dưới và nhạc */
  const applyTemplate = (template: LedTemplate) => {
    if (!view) return;
    applyView(applyLedTemplate(view, template), true);
    setSelectedId(null);
    message.success(`Đã đổi sang mẫu ${template.label}. Bấm Ctrl+Z nếu muốn quay lại`);
  };

  /** Chọn ảnh nền có sẵn: đổi màu chữ cho hợp và dời cả nhóm chữ vào chỗ trống của ảnh */
  const pickBackdrop = (look: Partial<LedContent>, fit?: { x: number; y: number; width: number }) => {
    if (!view) return;
    const group = fit ? measureGroup() : null;
    let next = texts;
    if (fit && group && group.width > 0 && group.height > 0) {
      const k = Math.min(fit.width / group.width, 62 / group.height, 1.6);
      next = texts.map((element) => ({
        ...element,
        x: clampPct(fit.x + (element.x - group.cx) * k),
        y: clampPct(fit.y + (element.y - group.cy) * k),
        width: Math.min(100, Math.round(element.width * k * 100) / 100),
        size: element.kind === "line" ? element.size : Math.round(element.size * k * 100) / 100,
      }));
    }
    applyView({ ...view, content: { ...view.content, ...look, texts: next } }, true);
  };

  /** Hoàn tác một thay đổi ở trang khác thì mở trang đó để thấy */
  const showChange = (from: LedScreenData, to: LedScreenData) => {
    const changed = changedPage(from, to);
    if (changed !== null && changed !== page) openPage(changed);
  };
  const undo = () => {
    if (!draft || !past.length) return;
    showChange(draft, past[past.length - 1]);
    setFuture((list) => [draft, ...list]);
    setDraft(past[past.length - 1]);
    setPast((list) => list.slice(0, -1));
    lastEditAt.current = 0;
  };
  const redo = () => {
    if (!draft || !future.length) return;
    showChange(draft, future[0]);
    setPast((list) => [...list, draft]);
    setDraft(future[0]);
    setFuture((list) => list.slice(1));
    lastEditAt.current = 0;
  };

  // Đổi nền động thì đổi luôn màu chữ hợp với nền đó (vẫn chỉnh lại được) và bỏ ảnh nền.
  const setTheme = (theme: LedTheme) =>
    view &&
    applyView({
      ...view,
      theme,
      content: {
        ...view.content,
        backdrop: "",
        textColor: LED_THEMES[theme].textColor,
        accentColor: LED_THEMES[theme].accentColor,
      },
    }, true);

  // Tải ảnh, đọc hồ sơ mất vài giây: khi xong phải ghép vào bản nháp mới nhất, không phải bản lúc bấm
  const latest = useRef<{ patchContent: typeof patchContent; setWedding: typeof setWedding } | null>(null);
  useEffect(() => {
    latest.current = { patchContent, setWedding };
  });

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
      latest.current?.patchContent({ backdrop: url, backdropX: 50, backdropY: 50 }, true);
      message.success("Đã tải ảnh nền lên. Kéo chữ vào chỗ trống của ảnh, thêm khung mờ ở tab Văn bản nếu chữ khó đọc");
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
      latest.current?.setWedding({
        groom: profile.groomName || draft?.content.groom || "",
        bride: profile.brideName || draft?.content.bride || "",
        date: formatProfileDate(profile.weddingDate) || draft?.content.date || "",
      });
      message.success("Đã điền tên và ngày cưới từ hồ sơ cưới");
    } catch (err) {
      message.error(errorText(err));
    } finally {
      setFilling(false);
    }
  };

  /** Lưu lên tài khoản; manual = người dùng bấm (báo lỗi rõ ràng) */
  const save = async (manual = false) => {
    if (!draft || saving) return;
    const payload = normalize(draft);
    const json = JSON.stringify(payload);
    if (!payload.title) {
      const text = `Hãy đặt tên ${noun} ở cột Thuộc tính`;
      setSaveError({ json, text });
      if (manual) message.error(text);
      return;
    }
    setSaving(true);
    try {
      setData(await saveLedScreen(id, payload));
      setSavedJson(json);
      setSaveError(null);
    } catch (err) {
      const text = errorText(err, "Chưa lưu được, hãy thử lại");
      setSaveError({ json, text });
      if (manual) message.error(text);
    } finally {
      setSaving(false);
    }
  };
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  // Tự lưu sau khi ngừng chỉnh một lúc (không thử lại bản vừa lưu lỗi cho tới khi sửa tiếp)
  const failedJson = saveError?.json;
  useEffect(() => {
    if (!dirty || saving || draftJson === failedJson) return;
    const timer = window.setTimeout(() => void saveRef.current(), AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [draftJson, dirty, saving, failedJson]);

  // Rời trang khi chưa lưu: trình duyệt hỏi lại
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useKeyRepeatLimit();

  // Phím tắt như editor thiệp
  const keysRef = useRef<{
    undo: () => void;
    redo: () => void;
    setTexts: (next: LedElement[]) => void;
    texts: LedElement[];
    selectedIds: string[];
    select: (ids: string[]) => void;
    deleteSelected: () => void;
    duplicateSelected: () => void;
    copySelected: () => void;
    paste: () => void;
    groupSelected: (ungroup: boolean) => void;
    previewMode: boolean;
  } | null>(null);
  useEffect(() => {
    keysRef.current = { undo, redo, setTexts, texts, selectedIds, select, deleteSelected, duplicateSelected, copySelected, paste, groupSelected, previewMode };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const keys = keysRef.current;
      if (!keys) return;
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (mod && key === "s") {
        event.preventDefault();
        void saveRef.current(true);
        return;
      }
      if (event.key === "Escape") {
        if (keys.previewMode) setPreviewMode(false);
        else setSelection({ ids: [], primary: null });
        return;
      }
      if (isTyping(event.target) || keys.previewMode) return;
      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) keys.redo();
        else keys.undo();
        return;
      }
      if (mod && key === "y") {
        event.preventDefault();
        keys.redo();
        return;
      }
      if (mod && key === "a") {
        event.preventDefault();
        keys.select(keys.texts.map((element) => element.id));
        return;
      }
      if (mod && key === "v") {
        event.preventDefault();
        keys.paste();
        return;
      }
      if (!keys.selectedIds.length) return;
      if (mod && key === "c") {
        keys.copySelected();
        return;
      }
      if (mod && key === "x") {
        keys.copySelected();
        keys.deleteSelected();
        return;
      }
      if (mod && key === "d") {
        event.preventDefault();
        keys.duplicateSelected();
        return;
      }
      if (mod && key === "g") {
        event.preventDefault();
        keys.groupSelected(event.shiftKey);
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        keys.deleteSelected();
        return;
      }
      // Mũi tên: dịch các phần tử đang chọn (Shift: bước lớn)
      const move = ARROWS[event.key];
      if (move) {
        event.preventDefault();
        const step = event.shiftKey ? 5 : 0.5;
        keys.setTexts(nudgeElements(keys.texts, keys.selectedIds, move[0] * step, move[1] * step));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ledDisplayPath(id)}`);
      message.success("Đã sao chép link trình chiếu");
    } catch {
      message.error("Trình duyệt không cho sao chép, hãy mở trang trình chiếu rồi sao chép địa chỉ");
    }
  };

  /** Bấm một tab công cụ. Màn nhỏ: bấm lại tab đang mở thì đóng, và chỉ mở một panel một lúc. */
  const handleTabChange = (tab: LedTab) => {
    if (!isCompact) {
      setActiveTab(tab);
      setIsLeftPanelOpen(true);
      return;
    }
    const closing = isLeftPanelOpen && tab === activeTab;
    setActiveTab(tab);
    setIsLeftPanelOpen(!closing);
    if (!closing) setIsRightPanelOpen(false);
  };
  const toggleRightPanel = () => {
    setIsRightPanelOpen((open) => !open);
    setIsLeftPanelOpen(false);
  };
  // Như editor thiệp: chọn phần tử không tự mở bảng thuộc tính trên màn nhỏ (để còn thấy khung chọn),
  // nút "Chỉnh sửa" hiện chấm báo
  const selectElements = (ids: string[], primary?: string | null) => select(ids, primary ?? null);

  const saveStatus: LedSaveStatus = !draft
    ? "loading"
    : saving
      ? "saving"
      : saveError && saveError.json === draftJson
        ? "error"
        : dirty
          ? "unsaved"
          : "saved";

  const header = (
    <LedEditorHeader
      kind={kind}
      onExport={() => setExportOpen(true)}
      saveStatus={saveStatus}
      saveError={saveError?.text}
      canUndo={past.length > 0}
      canRedo={future.length > 0}
      onUndo={undo}
      onRedo={redo}
      previewMode={previewMode}
      onPreview={() => {
        setPreviewMode(true);
        setSelectedId(null);
      }}
      onExitPreview={() => setPreviewMode(false)}
      onFillProfile={() => void fillFromProfile()}
      filling={filling}
      onSave={() => void save(true)}
      onCopyLink={() => void copyLink()}
      displayPath={ledDisplayPath(id)}
      propertiesOpen={isRightPanelOpen}
      onToggleProperties={isCompact && !isMobile ? toggleRightPanel : undefined}
    />
  );

  if (error || (loading && !data) || !draft || !view || wrongKind) {
    return (
      <div className="flex h-dvh flex-col overflow-hidden bg-white text-ink">
        {header}
        <div className="flex flex-1 items-center justify-center bg-canvas p-6">
          {error ? (
            <div className="w-full max-w-md">
              <ErrorState message={error} onRetry={reload} />
            </div>
          ) : (
            <Skeleton.Node active className="aspect-video! h-auto! w-full! max-w-3xl!" />
          )}
        </div>
      </div>
    );
  }

  const panelProps = { draft: view, kind, patch, patchContent };
  const meta = PANEL_META[activeTab];
  const ratio = draft.width / draft.height;

  const leftContent = (
    <>
      {activeTab === "template" && <TemplateTab draft={view} kind={kind} onApply={applyTemplate} />}
      {activeTab === "backdrop" && (
        <BackdropTab draft={view} onPick={pickBackdrop} onUpload={(file) => void uploadBackdrop(file)} uploading={uploading} />
      )}
      {activeTab === "motion" && <MotionTab draft={view} kind={kind} onTheme={setTheme} />}
      {activeTab === "effect" && <EffectTab {...panelProps} />}
      {activeTab === "text" && (
        <TextTab draft={view} onAdd={addElement} onWedding={setWedding} onFill={() => void fillFromProfile()} filling={filling} />
      )}
      {activeTab === "layout" && <LayoutTab draft={view} onApply={applyLayout} />}
      {activeTab === "music" && <LedMusicTab kind={kind} music={draft.content.music} onChange={(music) => patchContent({ music })} />}
    </>
  );
  const leftPanel = (variant: "docked" | "overlay" | "sheet") => (
    <LeftPanelShell
      variant={variant}
      panelKey={activeTab}
      title={meta.title}
      description={meta.description}
      isOpen={isLeftPanelOpen}
      onToggle={() => setIsLeftPanelOpen(variant === "docked" ? !isLeftPanelOpen : false)}
    >
      {leftContent}
    </LeftPanelShell>
  );
  const rightPanel = (className?: string, onClose?: () => void) => (
    <RightPanelShell
      eyebrow={selected ? "Đang chỉnh sửa" : "Thiết lập chung"}
      title={selected ? ELEMENT_TITLES[selected.kind] : `Cài đặt ${noun}`}
      className={className}
      onClose={onClose}
    >
      {selected ? (
        <LedElementSettings
          key={selected.id}
          element={selected}
          draft={view}
          kind={kind}
          onChange={(changes) => updateElement(selected.id, changes)}
          onDelete={deleteSelected}
        />
      ) : (
        <LedScreenSettings {...panelProps} onResize={(changes) => apply(resizeScreen(draft, changes), true)} page={{ index: page, count: pages }} />
      )}
    </RightPanelShell>
  );

  // Nút cuối thanh tab đáy (điện thoại): mở bảng thuộc tính, có chấm khi đang chọn khối chữ
  const propertiesButton = (
    <button
      type="button"
      aria-pressed={isRightPanelOpen}
      onClick={toggleRightPanel}
      className={`${bottomButton} relative ${isRightPanelOpen ? "bg-surface-muted text-link" : "text-ink hover:bg-surface-muted"}`}
    >
      <SlidersHorizontal size={20} strokeWidth={1.6} />
      <span className="whitespace-nowrap">{selected ? "Chỉnh sửa" : "Cài đặt"}</span>
      {selected && !isRightPanelOpen && <span aria-hidden className="absolute top-2 right-3 h-2 w-2 rounded-full bg-primary" />}
    </button>
  );

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-white text-ink">
      {header}

      <div className={`relative flex flex-1 min-h-0 overflow-hidden ${isMobile && !previewMode ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : ""}`}>
        {/* Xem trước thì thu gọn (không gỡ) các panel để giữ nguyên trạng thái khi quay lại */}
        {isMobile ? (
          !previewMode && (
            <>
              <EditorSidebar
                variant="bottom"
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={handleTabChange}
                panelOpen={isLeftPanelOpen}
                propertiesButton={propertiesButton}
              />
              {leftPanel("sheet")}
            </>
          )
        ) : (
          <div inert={previewMode} className={`${panelSlide} ${previewMode ? "max-w-0 opacity-0" : "max-w-100 opacity-100"}`}>
            <EditorSidebar tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange} helpHref="/guides" />
            {!isCompact && leftPanel("docked")}
          </div>
        )}

        {/* Vùng canvas */}
        <div className="relative flex-1 min-w-0 flex flex-col overflow-hidden bg-canvas">
          {isCompact && !isMobile && !previewMode && leftPanel("overlay")}
          <div className="relative flex-1 min-h-0">
            {/* Cột nổi bên phải như editor thiệp: nút thu phóng */}
            {!previewMode && (
              <div className="pointer-events-none absolute inset-3 z-40 flex flex-col items-end pt-6 max-md:pt-0">
                <ZoomControl
                  zoom={zoom}
                  onZoomChange={(delta) => setZoom((value) => Math.min(2, Math.max(0.25, Math.round((value + delta) * 100) / 100)))}
                  onZoomReset={() => setZoom(1)}
                />
              </div>
            )}
            <div className="absolute inset-0 overflow-auto editor-stage-in">
              {/* Kích thước cố định (h-full) để đơn vị cqw/cqh của khung tính đúng; phóng to thì tràn ra và cuộn */}
              <div
                data-led-main
                className={`flex h-full ${isMobile ? "px-3 py-4" : "py-10 pr-20 pl-10"}`}
                style={{ containerType: "size" }}
                onPointerDown={(event) => {
                  if (event.target === event.currentTarget) setSelectedId(null);
                }}
              >
                {previewMode ? (
                  <LedSlides
                    screen={draft}
                    start={page}
                    className="m-auto shrink-0 rounded-sm bg-ink shadow-[0_8px_30px_rgba(31,32,64,0.18)]"
                    style={{ width: `calc(min(100cqw, ${ratio * 100}cqh) * ${zoom})` }}
                  />
                ) : (
                  <LedCanvasEditor
                    screen={view}
                    className="m-auto shrink-0"
                    style={{ width: `calc(min(100cqw, ${ratio * 100}cqh) * ${zoom})` }}
                    selectedIds={selectedIds}
                    primaryId={selectedId}
                    onSelect={selectElements}
                    onChange={changeTexts}
                  />
                )}
              </div>
            </div>
          </div>
          {kind === "led" && !previewMode && (
            <LedPageStrip
              screen={draft}
              page={page}
              onSelect={openPage}
              onAdd={addPresetPage}
              onDuplicate={duplicatePage}
              onMove={reorderPage}
              onDelete={deletePage}
            />
          )}
        </div>

        {/* Panel phải: thuộc tính */}
        {!isCompact ? (
          <div inert={previewMode} className={`${panelSlide} justify-end ${previewMode ? "max-w-0 opacity-0" : "max-w-[350px] opacity-100"}`}>
            {rightPanel()}
          </div>
        ) : (
          !previewMode && (
            // Tablet: trượt từ phải, phủ lên canvas. Điện thoại: bảng trượt từ dưới lên, nằm trên thanh tab
            <div
              inert={!isRightPanelOpen}
              className={`z-45 overflow-hidden transition-[translate,opacity] duration-300 ease-smooth motion-reduce:transition-none ${
                isMobile
                  ? `fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] h-[62dvh] rounded-t-2xl border-t border-line shadow-[0_-8px_24px_rgba(31,32,64,0.12)] ${
                      isRightPanelOpen ? "translate-y-0" : "pointer-events-none translate-y-[calc(100%+5rem)] opacity-0"
                    }`
                  : `absolute inset-y-0 right-0 shadow-[-8px_0_24px_rgba(31,32,64,0.1)] ${
                      isRightPanelOpen ? "translate-x-0" : "pointer-events-none translate-x-full opacity-0"
                    }`
              }`}
            >
              {rightPanel(isMobile ? "w-full" : "w-[350px] border-l border-line", () => setIsRightPanelOpen(false))}
            </div>
          )
        )}
      </div>

      <LedVideoExport open={exportOpen} screen={draft} kind={kind} onClose={() => setExportOpen(false)} />
    </div>
  );
};
