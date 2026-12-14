"use client";

import React, { useMemo, useState } from "react";
import { Input, Modal, Tooltip } from "antd";
import { LocateFixed } from "lucide-react";
import { useEditorStore } from "@/features/editor/store/editorStore";
import type { EditorElement, TextElement } from "@/types/editor";

interface QuickTextModalProps {
  open: boolean;
  onClose: () => void;
  /** Cuộn khung canvas tới phần tử (do trang editor cung cấp) */
  onFocusElement?: (element: EditorElement) => void;
}

/** Một ô chữ: sửa tại chỗ, chỉ lưu (và ghi lịch sử hoàn tác) khi rời ô */
const QuickTextRow: React.FC<{
  index: number;
  element: TextElement;
  onLocate: () => void;
}> = ({ index, element, onLocate }) => {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null && draft !== element.content) {
      useEditorStore.getState().updateElement(element.id, { content: draft });
    }
    setDraft(null);
  };

  return (
    <li className="flex items-center gap-3">
      <span className="w-6 shrink-0 text-right text-xs tabular-nums text-ink-2">{index}</span>
      <Input.TextArea
        value={draft ?? element.content}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        autoSize={{ minRows: 1, maxRows: 6 }}
        aria-label={`Ô chữ ${index}`}
        className="flex-1 rounded-[10px]! px-3.5! py-2.5! text-sm! text-ink!"
      />
      <Tooltip title="Xem trên thiệp" placement="left">
        <button
          type="button"
          onClick={onLocate}
          aria-label={`Xem ô chữ ${index} trên thiệp`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <LocateFixed size={18} />
        </button>
      </Tooltip>
    </li>
  );
};

/** Sửa nhanh mọi ô chữ trên thiệp trong một danh sách, xếp từ trên xuống. */
export const QuickTextModal: React.FC<QuickTextModalProps> = ({ open, onClose, onFocusElement }) => {
  const elements = useEditorStore((s) => s.elements);

  const texts = useMemo(
    () =>
      (elements.filter((el) => el.type === "text") as TextElement[]).sort(
        (a, b) => a.position.y - b.position.y || a.position.x - b.position.x,
      ),
    [elements],
  );

  const locate = (element: TextElement) => {
    useEditorStore.setState({ selectedElementId: element.id, selectedElementIds: [element.id] });
    onClose();
    onFocusElement?.(element);
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Sửa nhanh chữ"
      width={560}
      centered
      destroyOnHidden
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-10 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Xong
        </button>
      }
    >
      <p className="mb-4 text-sm text-ink-2">
        Mọi ô chữ trên thiệp, xếp từ trên xuống. Bấm biểu tượng định vị để xem ô chữ đó trên thiệp.
      </p>
      <p className="mb-2 text-xs text-ink-2">{texts.length} ô chữ</p>
      {texts.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-2">Thiệp chưa có ô chữ nào</p>
      ) : (
        <ul className="-mr-2 flex max-h-[60vh] flex-col gap-2.5 overflow-y-auto pr-2">
          {texts.map((el, i) => (
            <QuickTextRow key={el.id} index={i + 1} element={el} onLocate={() => locate(el)} />
          ))}
        </ul>
      )}
    </Modal>
  );
};

export default QuickTextModal;
