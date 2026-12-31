"use client";

import React, { useRef, useState } from "react";
import { Dropdown, Tooltip, InputNumber } from "antd";
import type { MenuProps } from "antd";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ChevronsDown,
  ChevronsUp,
  ArrowDown,
  ArrowUp,
  Copy,
  Ellipsis,
  FlipHorizontal2,
  FlipVertical2,
  Group,
  ImageUp,
  Trash2,
  Ungroup,
  Layers,
  RotateCw,
} from "lucide-react";
import { Lock, LockOpen } from "lucide";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { useReplaceImage } from "@/features/editor/hooks/useReplaceImage";
import { isSvgSource } from "@/utils/imageSource";
import { EditorElement, Position } from "@/types/editor";
import {
  elementBox,
  elementCenter,
  normalizeAngle,
  outerSize,
  rotateAround,
  unionBox,
} from "@/utils/elementBounds";

interface Props {
  zoom: number;
}

export const TOOLBAR_HEIGHT = 44;
export const TOOLBAR_GAP = 22;
export const ROTATE_GAP = 36;
const GAP = TOOLBAR_GAP;

export const toolbarBtn =
  "w-9 h-9 rounded-full flex items-center justify-center text-ink hover:bg-surface-muted transition-colors";

/** Phần tử cao hơn mức này (px màn hình) mà sát mép trên thiệp thì thanh công cụ nằm đè lên đầu phần tử */
const TALL = 240;

/**
 * Thanh công cụ nổi phía trên khung chọn (hết chỗ thì xuống dưới). Không tràn ra ngoài mép trái / phải thiệp,
 * và bám theo khi cuộn để phần tử cao hơn màn hình vẫn thấy thanh. Các số đo là px trên vùng làm việc.
 */
const FloatingBar: React.FC<{
  centerX: number;
  top: number;
  bottom: number;
  zoom: number;
  children: React.ReactNode;
}> = ({ centerX, top, bottom, zoom, children }) => {
  const frameWidth = useEditorStore((state) => state.canvasSettings.width) * zoom;
  const above = top - TOOLBAR_HEIGHT - GAP;
  const tall = bottom - top > TALL;
  // Dời xuống dưới thì chừa chỗ cho nút xoay
  const barTop = above >= 0 ? above : tall ? Math.max(top, 0) + 8 : bottom + GAP + ROTATE_GAP;
  return (
    <div
      className="absolute inset-x-0"
      style={{ top: barTop, height: Math.max(bottom - barTop, TOOLBAR_HEIGHT) }}
    >
      <div
        className="pointer-events-auto sticky top-2 flex w-max items-center gap-1 px-2 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.18)]"
        style={{
          // % trong translateX tính theo bề ngang thanh, trong marginLeft theo bề ngang thiệp
          marginLeft: centerX,
          height: TOOLBAR_HEIGHT,
          transform: `translateX(max(${-centerX}px, min(-50%, ${frameWidth - centerX}px - 100%)))`,
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

const ReplaceImageButton: React.FC<{ elementId: string }> = ({ elementId }) => {
  const replaceImage = useReplaceImage();
  return (
    <button
      type="button"
      className={`${toolbarBtn} w-auto! px-3 gap-1.5 whitespace-nowrap text-[13px] font-medium`}
      onClick={() => replaceImage(elementId)}
    >
      <ImageUp size={16} />
      Đổi ảnh
    </button>
  );
};

export interface RotateDrag {
  /** Vị trí nút xoay (px trên vùng làm việc) trong lúc kéo: chạy vòng quanh tâm theo con trỏ */
  handle: Position;
  /** Góc đang hiển thị trên nhãn */
  angle: number;
}

/**
 * Kéo nút xoay để xoay một hoặc nhiều phần tử quanh `pivot` (toạ độ thiệp).
 * Xoay theo độ lệch so với lúc bắt đầu kéo nên dùng chung cho một phần tử và cả nhóm;
 * giữ Shift để bước 15°. Phần tử bị khóa đứng yên.
 */
const useRotateHandle = (rootRef: React.RefObject<HTMLDivElement | null>, zoom: number) => {
  const { patchElements, saveHistory } = useEditorStore();
  const [drag, setDrag] = useState<RotateDrag | null>(null);

  const start = (
    e: React.PointerEvent,
    targets: EditorElement[],
    pivot: Position,
    baseAngle: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    // Giữ con trỏ trên nút để Konva không nhận pointerup và bỏ chọn phần tử
    e.currentTarget.setPointerCapture(e.pointerId);
    const root = rootRef.current;
    const movable = targets.filter((el) => !el.locked);
    if (!root || movable.length === 0) return;
    const rect = root.getBoundingClientRect();
    const scale = rect.width / (root.offsetWidth || 1);
    const cx = rect.left + pivot.x * zoom * scale;
    const cy = rect.top + pivot.y * zoom * scale;
    const pointerAngle = (ev: { clientX: number; clientY: number }) =>
      (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
    const startAngle = pointerAngle(e);
    const radius = Math.hypot(e.clientX - cx, e.clientY - cy) / scale;

    const onMove = (ev: PointerEvent) => {
      let delta = pointerAngle(ev) - startAngle;
      if (ev.shiftKey) delta = Math.round((baseAngle + delta) / 15) * 15 - baseAngle;
      patchElements(movable.map((el) => ({ id: el.id, changes: rotateAround(el, pivot, delta) })));
      const dir = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      setDrag({
        handle: {
          x: pivot.x * zoom + Math.cos(dir) * radius,
          y: pivot.y * zoom + Math.sin(dir) * radius,
        },
        angle: normalizeAngle(baseAngle + delta),
      });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDrag(null);
      saveHistory();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return { drag, start };
};

/** Nút xoay tròn dưới khung chọn, kèm nhãn số độ khi đang kéo */
export const RotateHandle: React.FC<{
  position: Position;
  drag: RotateDrag | null;
  onPointerDown: (e: React.PointerEvent) => void;
}> = ({ position, drag, onPointerDown }) => {
  const pos = drag?.handle ?? position;
  return (
    <>
      <button
        type="button"
        aria-label="Xoay (giữ Shift để xoay từng 15°)"
        title="Xoay (giữ Shift để xoay từng 15°)"
        onPointerDown={onPointerDown}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md flex items-center justify-center text-ink cursor-grab active:cursor-grabbing"
        style={{ left: pos.x, top: pos.y }}
      >
        <RotateCw size={16} />
      </button>
      {drag && (
        <div
          className="absolute -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 text-xs font-semibold tabular-nums text-white"
          style={{ left: pos.x, top: pos.y + 22 }}
        >
          {Math.round(drag.angle)}°
        </div>
      )}
    </>
  );
};

/** Thanh công cụ khi chọn nhiều phần tử: nhóm / bỏ nhóm, nhân đôi, xóa */
const MultiSelectionToolbar: React.FC<Props> = ({ zoom }) => {
  const {
    elements,
    selectedElementId,
    selectedElementIds,
    groupSelection,
    ungroupSelection,
    duplicateSelection,
    deleteSelection,
    alignSelection,
    distributeSelection,
  } = useEditorStore();
  const rootRef = useRef<HTMLDivElement>(null);
  const rotate = useRotateHandle(rootRef, zoom);

  const selected = elements.filter((e) => selectedElementIds.includes(e.id));
  if (selected.length < 2) return null;

  const alignItems: MenuProps["items"] = [
    { key: "left", icon: <AlignStartVertical size={16} />, label: "Căn trái" },
    { key: "centerX", icon: <AlignCenterVertical size={16} />, label: "Căn giữa ngang" },
    { key: "right", icon: <AlignEndVertical size={16} />, label: "Căn phải" },
    { type: "divider" },
    { key: "top", icon: <AlignStartHorizontal size={16} />, label: "Căn trên" },
    { key: "centerY", icon: <AlignCenterHorizontal size={16} />, label: "Căn giữa dọc" },
    { key: "bottom", icon: <AlignEndHorizontal size={16} />, label: "Căn dưới" },
    { type: "divider" },
    {
      key: "distributeX",
      icon: <AlignHorizontalDistributeCenter size={16} />,
      label: "Giãn đều ngang",
      disabled: selected.length < 3,
    },
    {
      key: "distributeY",
      icon: <AlignVerticalDistributeCenter size={16} />,
      label: "Giãn đều dọc",
      disabled: selected.length < 3,
    },
  ];
  const onAlign: MenuProps["onClick"] = ({ key }) => {
    if (key === "distributeX") distributeSelection("x");
    else if (key === "distributeY") distributeSelection("y");
    else alignSelection(key as Parameters<typeof alignSelection>[0]);
  };

  // Cả vùng chọn là đúng một nhóm thì hiện "Bỏ nhóm"
  const groupId = selected[0].groupId;
  const isGroup = !!groupId && selected.every((e) => e.groupId === groupId);

  const box = unionBox(selected.map((e) => elementBox(e)))!;
  const { left: minX, right: maxX, top: minY, bottom: maxY } = box;
  // Tâm xoay của cả vùng chọn
  const pivot = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
  const canRotate = selected.some((e) => !e.locked);

  // Chạm một phần tử trong nhóm là chọn cả nhóm: đổi đúng ảnh vừa chạm, hoặc ảnh chụp duy nhất của nhóm
  const photos = selected.filter((e) => e.type === "image" && !isSvgSource(e.src));
  const tapped = photos.find((e) => e.id === selectedElementId);
  const replaceable = isGroup ? (tapped ?? (photos.length === 1 ? photos[0] : undefined)) : undefined;

  return (
    <div ref={rootRef} className="absolute inset-0 z-30 pointer-events-none">
      {canRotate && (
        <RotateHandle
          position={{ x: pivot.x * zoom, y: maxY * zoom + ROTATE_GAP }}
          drag={rotate.drag}
          onPointerDown={(e) => rotate.start(e, selected, pivot, 0)}
        />
      )}
      <FloatingBar zoom={zoom} centerX={pivot.x * zoom} top={minY * zoom} bottom={maxY * zoom}>
        {replaceable && <ReplaceImageButton elementId={replaceable.id} />}
        <Tooltip title={isGroup ? "Bỏ nhóm (Ctrl+Shift+G)" : "Nhóm (Ctrl+G)"}>
          <button
            type="button"
            className={`${toolbarBtn} w-auto! px-3 gap-1.5 text-[13px] font-medium`}
            onClick={isGroup ? ungroupSelection : groupSelection}
          >
            {isGroup ? <Ungroup size={16} /> : <Group size={16} />}
            {isGroup ? "Bỏ nhóm" : "Nhóm"}
          </button>
        </Tooltip>
        <Dropdown menu={{ items: alignItems, onClick: onAlign }} trigger={["click"]}>
          <Tooltip title="Căn chỉnh">
            <button type="button" className={toolbarBtn} aria-label="Căn chỉnh">
              <AlignCenterVertical size={16} />
            </button>
          </Tooltip>
        </Dropdown>
        <Tooltip title="Nhân đôi (Ctrl+D)">
          <button
            type="button"
            className={toolbarBtn}
            onClick={duplicateSelection}
            aria-label="Nhân đôi"
          >
            <Copy size={16} />
          </button>
        </Tooltip>
        <Tooltip title="Xóa (Delete)">
          <button
            type="button"
            className={toolbarBtn}
            onClick={deleteSelection}
            aria-label="Xóa các phần tử đã chọn"
          >
            <Trash2 size={16} />
          </button>
        </Tooltip>
      </FloatingBar>
    </div>
  );
};

const ElementToolbar: React.FC<Props> = ({ zoom }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const rotate = useRotateHandle(rootRef, zoom);
  const {
    elements,
    selectedElementId,
    selectedElementIds,
    updateElement,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    duplicateSelection,
    deleteSelection,
  } = useEditorStore();

  if (selectedElementIds.length > 1) return <MultiSelectionToolbar zoom={zoom} />;

  const element = elements.find((e) => e.id === selectedElementId);
  if (!element) return null;

  const layer = [...elements]
    .sort((a, b) => a.zIndex - b.zIndex)
    .findIndex((e) => e.id === element.id);

  const setLayer = (target: number) => {
    const sorted = [...elements]
      .filter((e) => e.id !== element.id)
      .sort((a, b) => a.zIndex - b.zIndex);
    const index = Math.min(Math.max(target, 0), sorted.length);
    sorted.splice(index, 0, element);
    sorted.forEach((e, i) => {
      if (e.zIndex !== i + 1) updateElement(e.id, { zIndex: i + 1 });
    });
  };

  const menuItems: MenuProps["items"] = [
    {
      key: "front",
      icon: <ChevronsUp size={16} />,
      label: "Đưa lên trên cùng",
      onClick: () => bringToFront(element.id),
    },
    {
      key: "back",
      icon: <ChevronsDown size={16} />,
      label: "Đưa xuống dưới cùng",
      onClick: () => sendToBack(element.id),
    },
    {
      key: "forward",
      icon: <ArrowUp size={16} />,
      label: "Đưa lên một lớp",
      onClick: () => bringForward(element.id),
    },
    {
      key: "backward",
      icon: <ArrowDown size={16} />,
      label: "Đưa xuống một lớp",
      onClick: () => sendBackward(element.id),
    },
    { type: "divider" },
    {
      key: "lock",
      icon: <MorphIcon icon={element.locked ? LockOpen : Lock} size={16} />,
      label: element.locked ? "Mở khóa vị trí" : "Khóa vị trí",
      onClick: () => updateElement(element.id, { locked: !element.locked }),
    },
    {
      key: "layer",
      icon: <Layers size={16} />,
      label: (
        <div
          className="flex items-center justify-between gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <span>Chỉnh thứ lớp</span>
          <InputNumber
            size="small"
            min={0}
            max={elements.length - 1}
            value={layer}
            className="w-16"
            onChange={(v) => typeof v === "number" && setLayer(v)}
          />
        </div>
      ),
    },
    {
      key: "current",
      disabled: true,
      label: `Lớp hiện tại: ${layer}`,
    },
  ];

  // Khung thật (gồm padding của chữ, đã tính xoay)
  const { top: minY, bottom: maxY } = elementBox(element);
  const center = elementCenter(element);
  const rad = (element.rotation * Math.PI) / 180;

  // Nút xoay nằm dưới cạnh đáy của phần tử và xoay theo nó
  const reach = (outerSize(element).height / 2) * zoom + ROTATE_GAP;
  const rotator = {
    x: center.x * zoom - Math.sin(rad) * reach,
    y: center.y * zoom + Math.cos(rad) * reach,
  };

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 z-30 pointer-events-none"
    >
      {!element.locked && (
        <RotateHandle
          position={rotator}
          drag={rotate.drag}
          onPointerDown={(e) => rotate.start(e, [element], center, element.rotation)}
        />
      )}
      <FloatingBar zoom={zoom} centerX={center.x * zoom} top={minY * zoom} bottom={maxY * zoom}>
      {element.type === "image" && (
        <>
          <ReplaceImageButton elementId={element.id} />
          <Tooltip title="Lật ngang">
            <button
              type="button"
              className={toolbarBtn}
              onClick={() =>
                updateElement(element.id, { flipX: !element.flipX })
              }
              aria-label="Lật ngang"
              aria-pressed={!!element.flipX}
            >
              <FlipHorizontal2 size={16} />
            </button>
          </Tooltip>
          <Tooltip title="Lật dọc">
            <button
              type="button"
              className={toolbarBtn}
              onClick={() =>
                updateElement(element.id, { flipY: !element.flipY })
              }
              aria-label="Lật dọc"
              aria-pressed={!!element.flipY}
            >
              <FlipVertical2 size={16} />
            </button>
          </Tooltip>
        </>
      )}
      <Tooltip title="Nhân đôi (Ctrl+D)">
        <button
          type="button"
          className={toolbarBtn}
          onClick={duplicateSelection}
          aria-label="Nhân đôi"
        >
          <Copy size={16} />
        </button>
      </Tooltip>
      <Tooltip title="Xóa phần tử (Delete)">
        <button
          type="button"
          className={toolbarBtn}
          onClick={deleteSelection}
          aria-label="Xóa phần tử"
        >
          <Trash2 size={16} />
        </button>
      </Tooltip>
      <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
        <button type="button" className={toolbarBtn} aria-label="Xem thêm">
          <Ellipsis size={16} />
        </button>
      </Dropdown>
      </FloatingBar>
    </div>
  );
};

export default ElementToolbar;
