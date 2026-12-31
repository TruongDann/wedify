import { useCallback, type RefObject } from "react";
import type Konva from "konva";
import { useEditorStore } from "@/features/editor/store/editorStore";

/** Ngón tay đi quá khoảng này (px màn hình) là vuốt, không phải chạm */
const TAP_SLOP = 8;

/** Phần tử thiệp chứa hình vừa chạm, và hình đó có phải núm co giãn của khung chọn không */
const findTarget = (stage: Konva.Stage, shape: Konva.Node | null) => {
  const { elements, selectedElementId, selectedElementIds } = useEditorStore.getState();
  if (shape?.hasName("_anchor")) return { isAnchor: true };
  let node: Konva.Node | null = shape;
  while (node && node !== stage) {
    const id = node.id();
    const element = id ? elements.find((el) => el.id === id) : undefined;
    if (element) {
      return {
        isAnchor: false,
        node,
        locked: !!element.locked,
        selected: selectedElementIds.includes(id) || selectedElementId === id,
      };
    }
    node = node.getParent();
  }
  return { isAnchor: false };
};

/**
 * Cảm ứng trên canvas: vuốt để cuộn trang, chạm để chọn, chỉ kéo được phần tử đang chọn (như Canva).
 * Mặc định Konva chặn cuộn ở mọi hình và kéo ngay phần tử dưới ngón tay, nên vuốt qua thiệp làm lệch phần tử.
 *
 * Trả về ref gắn vào khung bọc Stage. Lắng nghe ở pha capture để chạy trước Konva. Chuột vẫn kéo thẳng như cũ.
 */
export const useTouchScroll = (stageRef: RefObject<Konva.Stage | null>) =>
  useCallback(
    (wrapper: HTMLDivElement | null) => {
      if (!wrapper) return;
      let start: { x: number; y: number } | null = null;
      let swiped = false;
      /** Đang kéo phần tử hoặc núm co giãn: để Konva xử lý trọn tới lúc nhấc tay */
      let grabbing = false;

      const hit = (evt: MouseEvent | TouchEvent) => {
        const stage = stageRef.current;
        if (!stage) return null;
        stage.setPointersPositions(evt);
        const pos = stage.getPointerPosition();
        const shape = pos && stage.getIntersection(pos);
        return shape ? { shape, ...findTarget(stage, shape) } : null;
      };
      // Chỉ gán khi khác: mỗi lần đổi thuộc tính Konva vẽ lại cả lớp
      const setDraggable = (node: Konva.Node, value: boolean) => {
        if (node.draggable() !== value) node.draggable(value);
      };

      const onTouchStart = (evt: TouchEvent) => {
        if (grabbing) return; // ngón thứ hai chạm vào khi đang kéo
        const touch = evt.touches[0];
        const single = evt.touches.length === 1;
        start = { x: touch.clientX, y: touch.clientY };
        swiped = !single;
        const target = hit(evt);
        if (!target) return;
        const canDrag = single && (target.isAnchor || (!!target.selected && !target.locked));
        grabbing = canDrag;
        // preventDefault của Konva là chặn trình duyệt cuộn
        if (target.shape.preventDefault() !== canDrag) target.shape.preventDefault(canDrag);
        if (target.node) setDraggable(target.node, canDrag);
      };

      const onTouchMove = (evt: TouchEvent) => {
        const touch = evt.touches[0];
        if (start && Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > TAP_SLOP) swiped = true;
      };

      const onTouchEnd = (evt: TouchEvent) => {
        // Trình duyệt không giả lập thêm cú bấm chuột sau khi chạm (nếu không sẽ thành chọn và mở ô sửa chữ hai lần)
        if (evt.cancelable) evt.preventDefault();
        // Konva coi mọi lần nhấc tay trên cùng một hình là chạm, kể cả sau khi cuộn: giấu nó để không chọn nhầm
        if (swiped && !grabbing) evt.stopPropagation();
        if (evt.touches.length === 0) grabbing = false;
      };
      const onTouchCancel = () => {
        grabbing = false;
      };

      // Máy vừa cảm ứng vừa có chuột: bấm chuột thì cho kéo ngay như bình thường
      const onMouseDown = (evt: MouseEvent) => {
        const target = hit(evt);
        if (target?.node) setDraggable(target.node, !target.locked);
      };

      wrapper.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
      wrapper.addEventListener("touchmove", onTouchMove, { capture: true, passive: true });
      wrapper.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
      wrapper.addEventListener("touchcancel", onTouchCancel, { capture: true });
      wrapper.addEventListener("mousedown", onMouseDown, { capture: true });
      return () => {
        wrapper.removeEventListener("touchstart", onTouchStart, { capture: true });
        wrapper.removeEventListener("touchmove", onTouchMove, { capture: true });
        wrapper.removeEventListener("touchend", onTouchEnd, { capture: true });
        wrapper.removeEventListener("touchcancel", onTouchCancel, { capture: true });
        wrapper.removeEventListener("mousedown", onMouseDown, { capture: true });
      };
    },
    [stageRef],
  );
