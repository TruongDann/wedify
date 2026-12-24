"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { Tooltip } from "antd";
import { ImagePlay, Replace } from "lucide-react";
import { ChevronDown, ChevronUp } from "lucide";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { ChipRow } from "@/features/editor/panels/left/ui";
import { EditorElement, ImageElement } from "@/types/editor";
import { useEditorStore } from "@/features/editor/store/editorStore";

interface QuickReplaceBarProps {
  elements: EditorElement[];
  /** Cuộn khung canvas tới phần tử vừa chọn */
  onFocusElement?: (element: EditorElement) => void;
  /** Mở sẵn danh sách ảnh (mặc định có; điện thoại để thu gọn cho đỡ che thiệp). */
  defaultOpen?: boolean;
}

// Lề ngang khi thu gọn (px), như px-3.5 để nút không sát mép bo tròn
const COLLAPSED_PADDING_X = 14;

// Thumbnail component cho mỗi ảnh
interface ImageThumbnailProps {
  src: string;
  alt: string;
  onClick?: () => void;
}

const ImageThumbnail: React.FC<ImageThumbnailProps> = ({
  src,
  alt,
  onClick,
}) => (
  <Tooltip title="Bấm để tới ảnh này">
    <div
      onClick={onClick}
      className="relative w-14 h-14 rounded-lg overflow-hidden border-2 border-transparent hover:border-ink cursor-pointer group shrink-0 transition-all bg-surface-muted"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="block w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <Replace size={20} className="text-white" />
      </div>
    </div>
  </Tooltip>
);

export const QuickReplaceBar: React.FC<QuickReplaceBarProps> = ({
  elements,
  onFocusElement,
  defaultOpen = true,
}) => {
  const imageElements = elements.filter(
    (el) => el.type === "image",
  ) as ImageElement[];

  const [open, setOpen] = useState(defaultOpen);
  // Khi thu gọn, khung co vừa khít nút tiêu đề (đo thật, tránh dư khoảng trắng)
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [collapsedWidth, setCollapsedWidth] = useState<number>();
  useLayoutEffect(() => {
    const button = toggleRef.current;
    if (!button) return;
    const update = () => setCollapsedWidth(button.offsetWidth + COLLAPSED_PADDING_X * 2);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  // Chọn riêng ảnh đó (kể cả khi nằm trong nhóm) rồi cuộn canvas tới ảnh
  const handleImageClick = (element: ImageElement) => {
    useEditorStore.setState({ selectedElementId: element.id, selectedElementIds: [element.id] });
    onFocusElement?.(element);
  };

  return (
    <div
      className={`pointer-events-auto w-full overflow-hidden rounded-2xl bg-white py-2 shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-[max-width,padding] duration-300 ease-smooth ${
        open ? "px-3" : ""
      }`}
      style={{
        maxWidth: open ? "100%" : collapsedWidth ?? 200,
        ...(open ? null : { paddingInline: COLLAPSED_PADDING_X }),
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-ink"
          aria-expanded={open}
        >
          <ImagePlay size={14} />
          Thay ảnh nhanh
          <MorphIcon icon={open ? ChevronUp : ChevronDown} size={14} />
        </button>
        <span
          aria-hidden={!open}
          className={`whitespace-nowrap text-xs text-ink-2 transition-opacity duration-200 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        >
          {imageElements.length} ảnh
        </span>
      </div>

      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-smooth ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-2">
            {imageElements.length > 0 ? (
              <ChipRow>
                {imageElements.map((el) => (
                  <ImageThumbnail
                    key={el.id}
                    src={el.src}
                    alt="Quick replace"
                    onClick={() => handleImageClick(el)}
                  />
                ))}
              </ChipRow>
            ) : (
              <span className="block py-4 text-xs text-ink-2">
                Chưa có ảnh nào trong thiệp
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickReplaceBar;
