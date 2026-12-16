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
  type TabKey,
} from "@/features/editor/components";
import { useDraftAutosave } from "@/features/editor/hooks/useDraftAutosave";
import { useIsClient } from "@/hooks/useIsClient";
import { getEditorTemplate, withTemplateDefaults } from "@/data/editorTemplates";
import { recordTemplateStat } from "@/features/templates/hooks/useTemplateStats";
import { userAuth } from "@/lib/auth";
import { FallingEffectLayer } from "@/features/card/components/FallingEffectLayer";
import ElementToolbar from "@/features/editor/components/ElementToolbar";
import type { CanvasSettings, EditorElement, InvitationProfile } from "@/types/editor";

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

/** id thiệp đã lưu trên URL (/editor?id=...), chỉ dùng khi đã đăng nhập. */
const readSavedInvitationId = () => {
  const id = new URLSearchParams(window.location.search).get("id");
  return id && userAuth.getAccess() ? id : null;
};

const EditorPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("text");
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [canvasZoom, setCanvasZoom] = useState(1);

  // Card settings state
  const [cardTitle, setCardTitle] = useState("Thiệp cưới của tôi");
  const [cardCategory, setCardCategory] = useState("wedding");
  const [cardStatus, setCardStatus] = useState("draft");

  const {
    saveHistory,
    elements,
    canvasSettings,
    setCanvasSettings,
    viewOptions,
    setViewOption,
  } = useEditorStore();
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

  const { status: saveStatus, flush } = useDraftAutosave();

  const changeCanvasZoom = (delta: number) => {
    setCanvasZoom((zoom) => Math.min(2, Math.max(0.25, Math.round((zoom + delta) * 100) / 100)));
  };

  // Lưu / xuất bản lên tài khoản (API)
  const [publishOpen, setPublishOpen] = useState(false);
  const [invitationId, setInvitationId] = useState<string | null>(null);
  const [existingProfile, setExistingProfile] = useState<InvitationProfile | null>(null);
  const [existingEventDate, setExistingEventDate] = useState<string | undefined>();

  // Mở thiệp đã lưu: /editor?id=... (chỉ khi đã đăng nhập). Ghi nhận id ngay lần render đầu sau khi hydrate,
  // effect bên dưới chỉ tải nội dung thiệp.
  const isClient = useIsClient();
  const [urlIdChecked, setUrlIdChecked] = useState(false);
  if (isClient && !urlIdChecked) {
    setUrlIdChecked(true);
    const id = readSavedInvitationId();
    if (id) setInvitationId(id);
  }
  useEffect(() => {
    const id = readSavedInvitationId();
    if (!id) return;
    userAuth
      .apiFetch<{ title?: string; eventDate?: string; profileJson?: InvitationProfile; contentJson?: { elements?: EditorElement[]; canvasSettings?: Partial<CanvasSettings> } }>(`/invitations/${id}`)
      .then((invitation) => {
        if (invitation.title) setCardTitle(invitation.title);
        if (invitation.eventDate) setExistingEventDate(invitation.eventDate.slice(0, 10));
        setExistingProfile(invitation.profileJson && typeof invitation.profileJson === "object" ? invitation.profileJson : null);
        const content = invitation.contentJson;
        if (Array.isArray(content?.elements) && content.elements.length > 0) {
          useEditorStore.setState({
            elements: content.elements,
            canvasSettings: { ...useEditorStore.getState().canvasSettings, ...content.canvasSettings, isMusicPlaying: false },
            selectedElementId: null,
            selectedElementIds: [],
            history: [],
            historyIndex: -1,
          });
          useEditorStore.getState().saveHistory();
        }
      })
      .catch(() => undefined);
  }, []);

  // Mở editor từ thư viện mẫu: /editor?template=... — nạp sau khi bản nháp đã khôi phục để không bị ghi đè,
  // rồi bỏ tham số khỏi URL để tải lại trang không nạp mẫu lần nữa.
  useEffect(() => {
    if (saveStatus === "loading") return;
    const params = new URLSearchParams(window.location.search);
    const template = getEditorTemplate(params.get("template"));
    if (!template || params.get("id")) return;
    useEditorStore
      .getState()
      .loadTemplate(template.elements.map(withTemplateDefaults), { ...template.canvasSettings, isMusicPlaying: false });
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
  }, []);

  // Panel trái/phải trượt gọn lại khi xem trước
  const panelSlide =
    "flex shrink-0 overflow-hidden transition-[max-width,opacity] duration-300 ease-smooth motion-reduce:transition-none";

  const zoomControl = (
    <ZoomControl
      zoom={canvasZoom}
      onZoomChange={changeCanvasZoom}
      onZoomReset={() => setCanvasZoom(1)}
    />
  );

  return (
    <ConfigProvider locale={viVN}>
      <App>
        <div className="flex flex-col h-screen overflow-hidden bg-white text-ink">
          {/* Header */}
          <EditorHeader
            previewMode={previewMode}
            onPreview={handlePreview}
            onExitPreview={() => setPreviewMode(false)}
            onPublish={() => setPublishOpen(true)}
            saveStatus={saveStatus}
          />
          <PublishModal
            open={publishOpen}
            onClose={() => setPublishOpen(false)}
            initialTitle={cardTitle}
            invitationId={invitationId}
            existingProfile={existingProfile}
            initialEventDate={existingEventDate}
            onSaved={(id) => setInvitationId(id)}
          />

          {/* Body */}
          <div className="flex flex-1 mt-16 overflow-hidden">
            {/* Xem trước thì thu gọn (không gỡ) các panel để giữ nguyên trạng thái khi quay lại */}
            <div inert={previewMode} className={`${panelSlide} ${previewMode ? "max-w-0 opacity-0" : "max-w-100 opacity-100"}`}>
              {/* Left Sidebar - Toolbox with vertical tabs */}
              <EditorSidebar activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Left Panel - Content */}
              <Left
                activeTab={activeTab}
                isOpen={isLeftPanelOpen}
                onToggle={() => setIsLeftPanelOpen(!isLeftPanelOpen)}
              />
            </div>

            {/* Canvas Area */}
            <div
              className="relative flex-1 min-w-0 flex flex-col overflow-hidden bg-canvas"
            >
              <div className="relative flex-1 min-h-0">
              {/* Xem trước: khung điện thoại, nút thu phóng nằm sát cạnh khung */}
              {previewMode ? (
                <PreviewStage zoom={canvasZoom} zoomControl={zoomControl} />
              ) : (
                <>
                  {/* Cột nổi: thanh công cụ dọc (kèm nút trò chuyện) nằm phía trên thanh thay ảnh nhanh */}
                  <div className="pointer-events-none absolute inset-3 z-40 flex flex-col gap-3">
                    <div className="flex min-h-0 flex-1 justify-end pt-6">
                      <CanvasSideToolbar
                        zoom={canvasZoom}
                        onZoomChange={changeCanvasZoom}
                        onZoomReset={() => setCanvasZoom(1)}
                        onFocusElement={scrollToElement}
                        onOpenTab={(tab) => {
                          setActiveTab(tab);
                          setIsLeftPanelOpen(true);
                        }}
                      />
                    </div>
                    <QuickReplaceBar elements={elements} onFocusElement={scrollToElement} />
                  </div>
                </>
              )}
              {!previewMode && viewOptions.rulers && (
                <CanvasRulers scrollRef={canvasScrollRef} zoom={canvasZoom} />
              )}
              <div
                ref={canvasScrollRef}
                className={`absolute inset-0 overflow-auto pb-44 flex flex-col items-center ${
                  viewOptions.rulers ? "pl-10 pr-6 pt-10" : "px-6 pt-8"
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
            <div inert={previewMode} className={`${panelSlide} justify-end ${previewMode ? "max-w-0 opacity-0" : "max-w-[350px] opacity-100"}`}>
              <Right
                activeTab={activeTab}
                cardTitle={cardTitle}
                cardCategory={cardCategory}
                cardStatus={cardStatus}
                onTitleChange={setCardTitle}
                onCategoryChange={setCardCategory}
                onStatusChange={setCardStatus}
                onSwitchToImageTab={() => setActiveTab("image")}
              />
            </div>
          </div>
        </div>
      </App>
    </ConfigProvider>
  );
};

export default EditorPage;
