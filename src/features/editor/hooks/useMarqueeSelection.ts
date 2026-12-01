import { useState, useRef, useCallback, useEffect } from "react";
import Konva from "konva";
import { EditorElement } from "@/types/editor";
import { elementBox } from "@/utils/elementBounds";
import { useEditorStore } from "@/features/editor/store/editorStore";

export interface SelectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

interface UseMarqueeSelectionProps {
  elements: EditorElement[];
  onSelectElement: (id: string | null) => void;
  onSelectElements: (ids: string[]) => void;
}

// Đọc vùng chọn hiện tại không qua React (tránh phải truyền thêm props vào hook)
const currentSelection = () => {
  const { selectedElementId, selectedElementIds } = useEditorStore.getState();
  return {
    selectedIds: selectedElementIds.length
      ? selectedElementIds
      : selectedElementId
        ? [selectedElementId]
        : [],
  };
};

/** Kéo ít hơn khoảng này (px thiệp) coi như bấm, không phải kéo chọn */
const DRAG_THRESHOLD = 4;

const HIDDEN: SelectionBox = { x: 0, y: 0, width: 0, height: 0, visible: false };

/**
 * Kéo khung trên nền thiệp để chọn nhiều phần tử (như Figma/Canva):
 * - Theo dõi chuột ở cả cửa sổ: kéo ra ngoài mép thiệp vẫn chọn tiếp, không tự huỷ.
 * - Chọn mọi phần tử chạm vào khung (dùng khung thật: đã tính xoay và padding chữ).
 * - Giữ Shift/Ctrl khi bắt đầu kéo: thêm vào vùng chọn hiện có.
 * - Cú click trình duyệt bắn ra ngay sau khi thả chuột bị bỏ qua (`consumeClick`),
 *   để không xoá mất vùng vừa chọn.
 */
export const useMarqueeSelection = ({
  elements,
  onSelectElement,
  onSelectElements,
}: UseMarqueeSelectionProps) => {
  const [selectionBox, setSelectionBox] = useState<SelectionBox>(HIDDEN);
  const drag = useRef<{
    stage: Konva.Stage;
    start: { x: number; y: number };
    additive: string[];
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const cleanup = useRef<(() => void) | null>(null);

  // Luôn đọc danh sách phần tử mới nhất trong listener của cửa sổ
  const elementsRef = useRef(elements);
  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  /** Đổi toạ độ con trỏ trên màn hình sang toạ độ thiệp (canvas được phóng bằng CSS) */
  const toStage = (stage: Konva.Stage, clientX: number, clientY: number) => {
    const rect = stage.container().getBoundingClientRect();
    const sx = rect.width / (stage.width() || 1);
    const sy = rect.height / (stage.height() || 1);
    return { x: (clientX - rect.left) / sx, y: (clientY - rect.top) / sy };
  };

  const hitIds = (box: SelectionBox) => {
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    return elementsRef.current
      .filter((el) => {
        const b = elementBox(el);
        return b.right >= box.x && b.left <= right && b.bottom >= box.y && b.top <= bottom;
      })
      .map((el) => el.id);
  };

  const handleMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.evt.button !== 0) return;
      if (e.target !== e.target.getStage() && e.target.name() !== "background") return;
      const stage = e.target.getStage();
      if (!stage) return;

      const { selectedIds } = currentSelection();
      const additive = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey ? selectedIds : [];
      const start = toStage(stage, e.evt.clientX, e.evt.clientY);
      drag.current = { stage, start, additive, moved: false };

      const onMove = (ev: MouseEvent) => {
        const d = drag.current;
        if (!d) return;
        const pos = toStage(d.stage, ev.clientX, ev.clientY);
        if (!d.moved && Math.hypot(pos.x - d.start.x, pos.y - d.start.y) < DRAG_THRESHOLD) return;
        d.moved = true;
        const box: SelectionBox = {
          x: Math.min(pos.x, d.start.x),
          y: Math.min(pos.y, d.start.y),
          width: Math.abs(pos.x - d.start.x),
          height: Math.abs(pos.y - d.start.y),
          visible: true,
        };
        setSelectionBox(box);
        // Cập nhật vùng chọn ngay khi kéo để thấy phần tử nào sẽ được chọn
        const ids = [...new Set([...d.additive, ...hitIds(box)])];
        if (ids.length > 0) onSelectElements(ids);
        else onSelectElement(null);
      };
      const onUp = () => {
        const d = drag.current;
        drag.current = null;
        cleanup.current?.();
        setSelectionBox(HIDDEN);
        if (!d) return;
        if (d.moved) {
          // Bỏ qua cú click ngay sau khi thả, kể cả khi thả ra ngoài thiệp
          suppressClick.current = true;
          setTimeout(() => (suppressClick.current = false), 0);
        } else if (d.additive.length === 0) {
          onSelectElement(null);
        }
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      cleanup.current = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        cleanup.current = null;
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onSelectElement, onSelectElements],
  );

  useEffect(() => () => cleanup.current?.(), []);

  /** Gọi trong onClick của stage: trả về true nếu click này là phần đuôi của một lần kéo chọn */
  const consumeClick = useCallback(() => {
    if (!suppressClick.current) return false;
    suppressClick.current = false;
    return true;
  }, []);

  return { selectionBox, handleMouseDown, consumeClick };
};
