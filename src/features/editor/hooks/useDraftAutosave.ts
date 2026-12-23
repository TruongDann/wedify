"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { defaultCanvasSettings, useEditorStore } from "@/features/editor/store/editorStore";
import { contentFingerprint, loadDraft, saveDraft } from "@/lib/draftStore";
import { withoutLostMusic } from "@/lib/embeddedMedia";
import type { CanvasSettings, EditorElement } from "@/types/editor";

export type SaveStatus = "loading" | "saved" | "saving" | "error";

const SAVE_DELAY = 600;

/** Nội dung thiệp như máy chủ trả về */
export type SavedContent = { elements?: EditorElement[]; canvasSettings?: Partial<CanvasSettings> } | null | undefined;

const applyDocument = (elements: EditorElement[], canvasSettings: CanvasSettings) => {
  useEditorStore.setState({
    elements,
    canvasSettings: { ...withoutLostMusic(canvasSettings), isMusicPlaying: false },
    selectedElementId: null,
    selectedElementIds: [],
    history: [],
    historyIndex: -1,
  });
  useEditorStore.getState().saveHistory();
};

/**
 * Nạp nội dung khi mở editor và tự lưu bản nháp trong trình duyệt mỗi khi thiệp thay đổi.
 *
 * `cardId`: thiệp đã lưu cần mở; `null` = thiệp mới (nạp bản nháp của thiệp mới); `undefined` = chưa đọc được URL.
 * Thiệp đã lưu luôn lấy từ máy chủ qua `fetchCard`. Bản nháp của chính thiệp đó chỉ được dùng khi nó sửa tiếp từ đúng
 * nội dung đang có trên máy chủ (vd. tải lại trang lúc chưa bấm lưu).
 *
 * Trả về trạng thái lưu, flush() để lưu ngay (vd. trước khi mở trang xem trước), lỗi mở thiệp và retry(),
 * markSaved() gọi sau khi thiệp được lưu lên máy chủ.
 */
export const useDraftAutosave = (cardId: string | null | undefined, fetchCard: (id: string) => Promise<SavedContent>) => {
  const [status, setStatus] = useState<SaveStatus>("loading");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef(false);
  const ready = useRef(false);
  const base = useRef<string | undefined>(undefined);
  const [openError, setOpenError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const save = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!ready.current || !pending.current || cardId === undefined) return;
    pending.current = false;
    const { elements, canvasSettings } = useEditorStore.getState();
    setStatus("saving");
    try {
      await saveDraft({ elements, canvasSettings, base: base.current }, cardId);
      setStatus(pending.current ? "saving" : "saved");
    } catch (error) {
      console.error("Không lưu được bản nháp:", error);
      pending.current = true;
      setStatus("error");
    }
  }, [cardId]);

  // Nạp thiệp đã lưu hoặc bản nháp của thiệp mới
  useEffect(() => {
    if (cardId === undefined) return;
    let cancelled = false;
    const open = async () => {
      const draft = await loadDraft(cardId).catch((error) => {
        console.error("Không đọc được bản nháp:", error);
        return null;
      });
      if (cancelled) return;
      if (cardId === null) {
        if (draft) applyDocument(draft.elements, draft.canvasSettings);
        ready.current = true;
        setStatus("saved");
        return;
      }
      try {
        const content = await fetchCard(cardId);
        if (cancelled) return;
        base.current = contentFingerprint(content);
        // Từ đây mọi thay đổi (kể cả lần nạp này) được ghi vào bản nháp, trang xem trước đọc từ đó
        ready.current = true;
        setStatus("saved");
        if (draft && draft.base === base.current) applyDocument(draft.elements, draft.canvasSettings);
        else applyDocument(content?.elements ?? [], { ...defaultCanvasSettings, ...content?.canvasSettings });
      } catch (error) {
        if (cancelled) return;
        setOpenError(
          error instanceof Error && !(error instanceof TypeError) ? error.message : "Mất kết nối. Kiểm tra mạng rồi thử lại.",
        );
      }
    };
    void open();
    return () => {
      cancelled = true;
    };
  }, [cardId, fetchCard, attempt]);

  const retry = useCallback(() => {
    setOpenError(null);
    setAttempt((count) => count + 1);
  }, []);

  const markSaved = useCallback(
    (content: SavedContent) => {
      base.current = contentFingerprint(content);
      pending.current = true;
      void save();
    },
    [save],
  );

  // Tự lưu khi nội dung thiệp thay đổi (bỏ qua thay đổi vùng chọn, lịch sử...)
  useEffect(() => {
    const unsubscribe = useEditorStore.subscribe((state, prev) => {
      if (!ready.current) return;
      if (state.elements === prev.elements && state.canvasSettings === prev.canvasSettings) return;
      pending.current = true;
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(save, SAVE_DELAY);
    });

    const flushOnHide = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", flushOnHide);
    window.addEventListener("pagehide", save);

    return () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", flushOnHide);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [save]);

  return { status, flush: save, openError, retry, markSaved };
};
