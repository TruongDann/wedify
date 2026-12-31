"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ConfigProvider, Spin, App } from "antd";
import viVN from "antd/locale/vi_VN";
import Left from "@/features/editor/panels/Left";
import Right from "@/features/editor/panels/Right";
import { useEditorStore, createImageElement, GRID_SIZE_MIN, GRID_SIZE_MAX } from "@/features/editor/store/editorStore";
import {
  EditorHeader,
  EditorSidebar,
  PublishModal,
  PreviewStage,
  QuickReplaceBar,
  CanvasHeightControl,
  CanvasRulers,
  CanvasSideToolbar,
  ZoomControl,
  bottomButton,
  type TabKey,
} from "@/features/editor/components";
import { SlidersHorizontal } from "lucide-react";
import { useDraftAutosave, type SavedContent } from "@/features/editor/hooks/useDraftAutosave";
import { OpenCardOverlay } from "@/features/editor/components/OpenCardOverlay";
import { useKeyRepeatLimit } from "@/features/editor/hooks/useKeyRepeatLimit";
import { loadImageQuota, useImageQuotaGuard, useLoadImageQuota } from "@/features/editor/hooks/useImageQuota";
import { useIsClient } from "@/hooks/useIsClient";
import { COMPACT_QUERY, MOBILE_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { DEFAULT_CARD_CATEGORY, defaultCardTitle } from "@/constants/cardCategories";
import { getEditorTemplate, withTemplateDefaults } from "@/data/editorTemplates";
import { recordTemplateStat } from "@/features/templates/hooks/useTemplateStats";
import { userAuth } from "@/lib/auth";
import { FallingEffectLayer } from "@/features/card/components/FallingEffectLayer";
import ElementToolbar from "@/features/editor/components/ElementToolbar";
import type { EditorElement, InvitationProfile } from "@/types/editor";

/** Khóa localStorage nhớ thước kẻ / lưới */
const VIEW_OPTIONS_KEY = "wedify:editor-view";

// Dynamic import EditorCanvas vì Konva cần window
const EditorCanvas = dynamic(() => import("@/features/editor/components/EditorCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-100">
      <Spin size="large" />
    </div>
  ),
});

/** id thiệp đã lưu trên URL (/editor?id=...) */
const readSavedInvitationId = () => new URLSearchParams(window.location.search).get("id") || null;

const EditorPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("text");
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [canvasZoom, setCanvasZoom] = useState(1);

  // Card settings state
  /** Tên thiệp người dùng đã đặt; null = chưa đặt, dùng tên gợi ý theo loại thiệp */
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [cardStatus, setCardStatus] = useState("draft");

  const {
    saveHistory,
    elements,
    canvasSettings,
    setCanvasSettings,
    viewOptions,
    setViewOption,
    selectedElementId,
  } = useEditorStore();
  const cardCategory = canvasSettings.category ?? DEFAULT_CARD_CATEGORY;
  const cardTitle = customTitle ?? defaultCardTitle(cardCategory);
  const canvasScrollRef = useRef<HTMLDivElement>(null);
  const canvasFrameRef = useRef<HTMLDivElement>(null);
  /** Cuộn khung canvas để phần tử nằm giữa vùng nhìn. */
  const scrollToElement = useCallback(
    (el: EditorElement) => {
      const scroller = canvasScrollRef.current;
      const frame = canvasFrameRef.current;
      if (!scroller || !frame) return;
      const box = scroller.getBoundingClientRect();
      const origin = frame.getBoundingClientRect();
      const cx = origin.left - box.left + scroller.scrollLeft + (el.position.x + el.size.width / 2) * canvasZoom;
      const cy = origin.top - box.top + scroller.scrollTop + (el.position.y + el.size.height / 2) * canvasZoom;
      scroller.scrollTo({
        left: Math.max(0, cx - scroller.clientWidth / 2),
        top: Math.max(0, cy - scroller.clientHeight / 2),
        behavior: "smooth",
      });
    },
    [canvasZoom],
  );

  // Nhớ lựa chọn thước kẻ / lưới theo trình duyệt (chỉ là tiện ích hiển thị, không thuộc thiệp)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VIEW_OPTIONS_KEY) ?? "null");
      if (saved && typeof saved === "object") {
        if (typeof saved.rulers === "boolean") setViewOption("rulers", saved.rulers);
        if (typeof saved.grid === "boolean") setViewOption("grid", saved.grid);
        if (typeof saved.gridColor === "string" && /^#[0-9a-f]{6}$/i.test(saved.gridColor)) {
          setViewOption("gridColor", saved.gridColor);
        }
        if (typeof saved.gridSize === "number" && saved.gridSize >= GRID_SIZE_MIN && saved.gridSize <= GRID_SIZE_MAX) {
          setViewOption("gridSize", Math.round(saved.gridSize));
        }
      }
    } catch {
      // Bộ nhớ trình duyệt bị chặn: dùng mặc định
    }
    return useEditorStore.subscribe((state, prev) => {
      if (state.viewOptions === prev.viewOptions) return;
      try {
        localStorage.setItem(VIEW_OPTIONS_KEY, JSON.stringify(state.viewOptions));
      } catch {
        // Bỏ qua: chỉ là tiện ích
      }
    });
  }, [setViewOption]);

  // Lưu / xuất bản lên tài khoản (API)
  const [publishOpen, setPublishOpen] = useState(false);
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [existingProfile, setExistingProfile] = useState<InvitationProfile | null>(null);
  const [existingEventDate, setExistingEventDate] = useState<string | undefined>();

  // Thiệp đã lưu đang mở qua /editor?id=...; undefined = chưa đọc URL (lần render trước khi hydrate)
  const isClient = useIsClient();
  const [openedId, setOpenedId] = useState<string | null | undefined>(undefined);
  if (isClient && openedId === undefined) {
    const id = readSavedInvitationId();
    setOpenedId(id);
    setInvitationId(id);
  }
  useLoadImageQuota(invitationId);
  const fetchCard = useCallback(async (id: string) => {
    const invitation = await userAuth.apiFetch<{ title?: string; eventDate?: string; profileJson?: InvitationProfile; contentJson?: SavedContent }>(
      `/invitations/${encodeURIComponent(id)}`,
    );
    if (invitation.title) setCustomTitle(invitation.title);
    if (invitation.eventDate) setExistingEventDate(invitation.eventDate.slice(0, 10));
    setExistingProfile(invitation.profileJson && typeof invitation.profileJson === "object" ? invitation.profileJson : null);
    return invitation.contentJson;
  }, []);
  const { status: saveStatus, flush, openError, retry, markSaved } = useDraftAutosave(openedId, fetchCard);
  const openingCard = Boolean(openedId) && saveStatus === "loading";
  const fitsImageQuota = useImageQuotaGuard();

  // Người dùng đã tự thu phóng thì thôi tự canh vừa khung
  const userZoomedRef = useRef(false);
  const changeCanvasZoom = (delta: number) => {
    userZoomedRef.current = true;
    setCanvasZoom((zoom) => Math.min(2, Math.max(0.25, Math.round((zoom + delta) * 100) / 100)));
  };
  const resetCanvasZoom = () => {
    userZoomedRef.current = true;
    setCanvasZoom(1);
  };

  // Xem trước có mức thu phóng riêng: 100% = khung điện thoại vừa khít chiều cao vùng xem,
  // không phụ thuộc mức thu phóng của khung thiết kế (vốn canh theo bề ngang thiệp)
  const [previewZoom, setPreviewZoom] = useState(1);
  const changePreviewZoom = (delta: number) =>
    setPreviewZoom((zoom) => Math.min(2, Math.max(0.25, Math.round((zoom + delta) * 100) / 100)));

  // Màn hình nhỏ: 2 panel thành lớp phủ (tablet) hoặc bảng trượt từ dưới lên (điện thoại)
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  // Đổi cỡ màn hình (và lần đầu sau khi hydrate): desktop mở sẵn panel trái, màn nhỏ để trống cho canvas
  const [layoutApplied, setLayoutApplied] = useState<boolean | null>(null);
  if (layoutApplied !== isCompact) {
    setLayoutApplied(isCompact);
    setIsLeftPanelOpen(!isCompact);
    setIsRightPanelOpen(false);
  }

  /** Bấm một tab công cụ. Màn nhỏ: bấm lại tab đang mở thì đóng, và chỉ mở một panel một lúc. */
  const handleTabChange = (tab: TabKey) => {
    if (!isCompact) {
      setActiveTab(tab);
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

  // Điện thoại: thêm phần tử từ bảng công cụ thì đóng bảng để thấy ngay phần tử vừa thêm
  const elementCount = elements.length;
  const [prevElementCount, setPrevElementCount] = useState(elementCount);
  if (prevElementCount !== elementCount) {
    setPrevElementCount(elementCount);
    if (isMobile && elementCount > prevElementCount && activeTab !== "layers") setIsLeftPanelOpen(false);
  }

  // Canh thiệp vừa bề ngang vùng làm việc (không phóng quá 100%) cho tới khi người dùng tự thu phóng
  const canvasWidth = canvasSettings.width;
  // Điện thoại không có nút bật/tắt thước kẻ nên luôn ẩn
  const rulersOn = viewOptions.rulers && !isMobile;
  // Tablet: chừa 2 bên cho thanh công cụ nổi bên phải để không che mép thiệp (thiệp luôn nằm giữa)
  const toolbarReserve = isCompact && !isMobile ? 112 : 0;
  useEffect(() => {
    const scroller = canvasScrollRef.current;
    if (!scroller) return;
    const fit = () => {
      if (userZoomedRef.current) return;
      const style = getComputedStyle(scroller);
      const available =
        scroller.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - toolbarReserve;
      if (available <= 0) return;
      setCanvasZoom(Math.min(1, Math.max(0.25, Math.floor((available / canvasWidth) * 100) / 100)));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [canvasWidth, rulersOn, toolbarReserve]);

  // Mở editor từ thư viện mẫu: /editor?template=... — nạp sau khi bản nháp đã khôi phục để không bị ghi đè,
  // rồi bỏ tham số khỏi URL để tải lại trang không nạp mẫu lần nữa.
  useEffect(() => {
    if (saveStatus === "loading") return;
    const params = new URLSearchParams(window.location.search);
    const template = getEditorTemplate(params.get("template"));
    if (!template || params.get("id")) return;
    useEditorStore
      .getState()
      .loadTemplate(template.elements.map(withTemplateDefaults), {
        ...template.canvasSettings,
        category: template.category,
        isMusicPlaying: false,
      });
    void recordTemplateStat(template.id, "use");
    params.delete("template");
    const query = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [saveStatus]);

  // Chế độ xem trước: ẩn 2 panel, thay khung thiết kế bằng thiệp chạy thật (trang /preview).
  // Lưu bản nháp trước để /preview đọc được bản mới nhất.
  const [previewMode, setPreviewMode] = useState(false);
  const previewModeRef = useRef(false);
  useEffect(() => {
    previewModeRef.current = previewMode;
  }, [previewMode]);
  const handlePreview = () => {
    useEditorStore.getState().selectElement(null);
    flush().finally(() => setPreviewMode(true));
  };

  // Initialize history
  useEffect(() => {
    saveHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useKeyRepeatLimit();

  // Keyboard shortcuts — đọc store trực tiếp để không phải gắn lại listener mỗi lần chọn
  useEffect(() => {
    // Đang gõ trong ô nhập (kể cả khi sửa chữ trên thiệp) thì để trình duyệt tự xử lý
    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return (
        !!el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      );
    };
    let nudged = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      // Đang xem trước: Esc quay lại chỉnh sửa, các phím tắt khác không tác động lên thiệp
      if (previewModeRef.current) {
        if (e.key === "Escape") setPreviewMode(false);
        return;
      }
      // Đang mở hộp thoại (xuất bản…) thì không thao tác lên thiệp
      if (document.querySelector('[aria-modal="true"]')) return;
      const store = useEditorStore.getState();
      const hasSelection =
        !!store.selectedElementId || store.selectedElementIds.length > 0;
      const key = e.key.toLowerCase();

      if ((e.key === "Delete" || e.key === "Backspace") && hasSelection) {
        e.preventDefault();
        store.deleteSelection();
        return;
      }

      if (e.key === "Escape") {
        store.selectElement(null);
        return;
      }

      // Mũi tên: dịch 1px, giữ Shift dịch 10px
      const arrows: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      if (arrows[e.key] && hasSelection) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        store.nudgeSelection(arrows[e.key][0] * step, arrows[e.key][1] * step);
        nudged = true;
        return;
      }

      // Shift+R: bật/tắt thước kẻ (như Figma)
      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && key === "r") {
        e.preventDefault();
        store.setViewOption("rulers", !store.viewOptions.rulers);
        return;
      }

      if (!(e.ctrlKey || e.metaKey)) return;

      // Ctrl+': bật/tắt lưới (như Figma)
      if (e.key === "'") {
        e.preventDefault();
        store.setViewOption("grid", !store.viewOptions.grid);
        return;
      }

      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        store.undo();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        store.redo();
      } else if (key === "c" && hasSelection) {
        store.copySelection();
      } else if (key === "x" && hasSelection) {
        e.preventDefault();
        store.cutSelection();
      } else if (key === "d" && hasSelection) {
        e.preventDefault();
        store.duplicateSelection();
      } else if (key === "a") {
        e.preventDefault();
        store.selectAll();
      } else if (key === "g" && hasSelection) {
        e.preventDefault();
        if (e.shiftKey) store.ungroupSelection();
        else store.groupSelection();
      }
      // Ctrl+V xử lý ở sự kiện "paste" để dán được cả ảnh chụp màn hình
    };

    // Một lần nhấn giữ mũi tên chỉ ghi một bước hoàn tác
    const handleKeyUp = (e: KeyboardEvent) => {
      if (nudged && e.key.startsWith("Arrow")) {
        nudged = false;
        useEditorStore.getState().saveHistory();
      }
    };

    const handlePaste = (e: ClipboardEvent) => {
      if (isTyping(e.target) || previewModeRef.current) return;
      const file = Array.from(e.clipboardData?.files ?? []).find((f) =>
        f.type.startsWith("image/"),
      );
      if (!file) {
        useEditorStore.getState().paste();
        return;
      }
      e.preventDefault();
      const reader = new FileReader();
      reader.onload = () => {
        const src = reader.result as string;
        if (!fitsImageQuota((content) => [content, src])) return;
        const img = new Image();
        img.onload = () => {
          const { canvasSettings: canvas } = useEditorStore.getState();
          const width = Math.min(img.width, canvas.width * 0.8);
          const height = (width * img.height) / img.width;
          useEditorStore.getState().addElement(
            createImageElement(src, {
              size: { width, height },
              position: {
                x: (canvas.width - width) / 2,
                y: Math.max(0, (canvas.height - height) / 2),
              },
            }),
          );
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("paste", handlePaste);
    };
  }, [fitsImageQuota]);

  // Panel trái/phải trượt gọn lại khi xem trước
  const panelSlide =
    "flex shrink-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-smooth motion-reduce:transition-none";

  const previewZoomControl = (
    <ZoomControl
      zoom={previewZoom}
      onZoomChange={changePreviewZoom}
      onZoomReset={() => setPreviewZoom(1)}
    />
  );

  const rightPanelProps = {
    activeTab,
    cardTitle,
    cardCategory,
    cardStatus,
    onTitleChange: setCustomTitle,
    onCategoryChange: (category: string) => setCanvasSettings({ category }),
    onStatusChange: setCardStatus,
    onSwitchToImageTab: () => {
      setActiveTab("image");
      if (isCompact) {
        setIsRightPanelOpen(false);
        setIsLeftPanelOpen(true);
      }
    },
  };

  // Nút cuối thanh tab đáy (điện thoại): mở bảng thuộc tính, có chấm khi đang chọn phần tử
  const propertiesButton = (
    <button
      type="button"
      aria-pressed={isRightPanelOpen}
      onClick={toggleRightPanel}
      className={`${bottomButton} relative ${isRightPanelOpen ? "bg-surface-muted text-link" : "text-ink hover:bg-surface-muted"}`}
    >
      <SlidersHorizontal size={20} strokeWidth={1.6} />
      <span className="whitespace-nowrap">{selectedElementId ? "Chỉnh sửa" : "Cài đặt"}</span>
      {selectedElementId && !isRightPanelOpen && (
        <span aria-hidden className="absolute top-2 right-3 h-2 w-2 rounded-full bg-primary" />
      )}
    </button>
  );

  return (
    <>
    {openingCard && <OpenCardOverlay error={openError} onRetry={retry} />}
    <div inert={openingCard} className="flex flex-col h-dvh overflow-hidden bg-white text-ink">
      {/* Header */}
      <EditorHeader
        previewMode={previewMode}
        onPreview={handlePreview}
        onExitPreview={() => setPreviewMode(false)}
        onPublish={() => setPublishOpen(true)}
        saveStatus={saveStatus}
        propertiesOpen={isRightPanelOpen}
        onToggleProperties={isCompact && !isMobile ? toggleRightPanel : undefined}
      />
      <PublishModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        initialTitle={cardTitle}
        invitationId={invitationId}
        existingProfile={existingProfile}
        initialEventDate={existingEventDate}
        onSaved={(id, content, details) => {
          setInvitationId(id);
          setCustomTitle(details.title);
          setExistingEventDate(details.eventDate);
          if (id === openedId) markSaved(content);
          void loadImageQuota(id);
        }}
      />

      {/* Body */}
      <div
        className={`relative flex flex-1 mt-16 overflow-hidden ${
          isMobile && !previewMode ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : ""
        }`}
      >
        {/* Xem trước thì thu gọn (không gỡ) các panel để giữ nguyên trạng thái khi quay lại */}
        {isMobile ? (
          !previewMode && (
            <>
              <EditorSidebar
                variant="bottom"
                activeTab={activeTab}
                onTabChange={handleTabChange}
                panelOpen={isLeftPanelOpen}
                propertiesButton={propertiesButton}
              />
              <Left
                variant="sheet"
                activeTab={activeTab}
                isOpen={isLeftPanelOpen}
                onToggle={() => setIsLeftPanelOpen(false)}
              />
            </>
          )
        ) : (
          <div inert={previewMode} className={`${panelSlide} ${previewMode ? "max-w-0 opacity-0" : "max-w-100 opacity-100"}`}>
            {/* Left Sidebar - Toolbox with vertical tabs */}
            <EditorSidebar activeTab={activeTab} onTabChange={handleTabChange} />

            {/* Left Panel - Content (tablet: lớp phủ nằm trong vùng canvas bên dưới) */}
            {!isCompact && (
              <Left
                activeTab={activeTab}
                isOpen={isLeftPanelOpen}
                onToggle={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
              />
            )}
          </div>
        )}

        {/* Canvas Area */}
        <div
          className="relative flex-1 min-w-0 flex flex-col overflow-hidden bg-canvas"
        >
          {isCompact && !isMobile && !previewMode && (
            <Left
              variant="overlay"
              activeTab={activeTab}
              isOpen={isLeftPanelOpen}
              onToggle={() => setIsLeftPanelOpen(false)}
            />
          )}
          <div className="relative flex-1 min-h-0">
          {/* Xem trước: khung điện thoại, nút thu phóng nằm sát cạnh khung. Điện thoại: thiệp chiếm trọn màn hình */}
          {previewMode ? (
            <PreviewStage cardId={openedId} zoom={previewZoom} zoomControl={previewZoomControl} fullBleed={isMobile} />
          ) : (
            <>
              {/* Cột nổi: thanh công cụ dọc (kèm nút trò chuyện) nằm phía trên thanh thay ảnh nhanh */}
              <div className="pointer-events-none absolute inset-3 z-40 flex flex-col gap-3">
                <div className="flex min-h-0 flex-1 justify-end pt-6 max-md:pt-0">
                  <CanvasSideToolbar
                    // Điện thoại: thu gọn sẵn để không che thiệp
                    key={isMobile ? "mobile" : "wide"}
                    defaultCollapsed={isMobile}
                    zoom={canvasZoom}
                    onZoomChange={changeCanvasZoom}
                    onZoomReset={resetCanvasZoom}
                    onFocusElement={scrollToElement}
                    onOpenTab={(tab) => {
                      setActiveTab(tab);
                      setIsLeftPanelOpen(true);
                      if (isCompact) setIsRightPanelOpen(false);
                    }}
                  />
                </div>
                <QuickReplaceBar
                  key={isMobile ? "mobile" : "wide"}
                  defaultOpen={!isMobile}
                  elements={elements}
                  onFocusElement={scrollToElement}
                />
              </div>
            </>
          )}
          {!previewMode && rulersOn && (
            <CanvasRulers scrollRef={canvasScrollRef} zoom={canvasZoom} />
          )}
          <div
            ref={canvasScrollRef}
            className={`absolute inset-0 overflow-auto pb-44 flex flex-col items-center ${
              rulersOn ? "pl-10 pr-6 pt-10" : "px-3 pt-4 sm:px-6 sm:pt-8"
            } ${previewMode ? "hidden" : "editor-stage-in"}`}
          >
            <div className="relative">
              <div
                ref={canvasFrameRef}
                style={{
                  width: canvasSettings.width * canvasZoom,
                  height: canvasSettings.height * canvasZoom,
                }}
              >
                <div
                  style={{
                    width: canvasSettings.width,
                    height: canvasSettings.height,
                    transform: `scale(${canvasZoom})`,
                    transformOrigin: "top left",
                  }}
                >
                  <EditorCanvas canvasHeight={canvasSettings.height} zoom={canvasZoom} />
                  {/* Chạy thử hiệu ứng rơi khi đang ở tab Hiệu ứng */}
                  {activeTab === "effect" && canvasSettings.fallingEffect && (
                    <FallingEffectLayer effect={canvasSettings.fallingEffect} />
                  )}
                </div>
                <ElementToolbar zoom={canvasZoom} />
              </div>
            </div>

            {/* Page Height Resize Control */}
            <CanvasHeightControl
              height={canvasSettings.height}
              onChange={(height) => setCanvasSettings({ height })}
            />
          </div>
          </div>
        </div>

        {/* Right Panel - Settings */}
        {!isCompact ? (
          <div inert={previewMode} className={`${panelSlide} justify-end ${previewMode ? "max-w-0 opacity-0" : "max-w-[350px] opacity-100"}`}>
            <Right {...rightPanelProps} />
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
              <Right
                {...rightPanelProps}
                className={isMobile ? "w-full" : "w-[350px] border-l border-line"}
                onClose={() => setIsRightPanelOpen(false)}
              />
            </div>
          )
        )}
      </div>
    </div>
    </>
  );
};

/** `App` (khung thông báo của antd) phải nằm ngoài EditorPage: ở trong thì nó vẽ lại theo từng lần chỉnh thiệp */
const EditorRoute: React.FC = () => (
  <ConfigProvider locale={viVN}>
    <App>
      <EditorPage />
    </App>
  </ConfigProvider>
);

export default EditorRoute;
