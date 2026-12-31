"use client";

import React, { useEffect, useRef } from "react";
import { Dropdown, Tooltip, type MenuProps } from "antd";
import { ArrowLeft, ArrowRight, CopyPlus, EllipsisVertical, Plus, Trash2 } from "lucide-react";
import { LED_PAGE_LIMIT, LED_PAGE_SECONDS, type LedScreenData } from "./led";
import { LED_PAGE_PRESETS, pageViews, sameView } from "./ledPages";
import { LedStage } from "./LedStage";

// Dải trang dưới khung của trình sửa màn hình LED: chọn, thêm, nhân bản, đổi chỗ, xoá trang.

const Thumbnail = React.memo<{ view: LedScreenData }>(
  function Thumbnail({ view }) {
    // Vách LED rất dài: giới hạn bề ngang ảnh thu nhỏ, không thì một trang đã chiếm hết dải
    return <LedStage screen={view} paused className="pointer-events-none" style={{ width: `min(9rem, ${(3.5 * view.width) / view.height}rem)` }} />;
  },
  (before, after) => sameView(before.view, after.view),
);

const seconds = (view: LedScreenData) => view.content.duration ?? LED_PAGE_SECONDS;

interface LedPageStripProps {
  screen: LedScreenData;
  page: number;
  onSelect: (page: number) => void;
  /** preset: khoá trong LED_PAGE_PRESETS */
  onAdd: (preset: string) => void;
  onDuplicate: (page: number) => void;
  onMove: (page: number, to: number) => void;
  onDelete: (page: number) => void;
}

export const LedPageStrip: React.FC<LedPageStripProps> = ({ screen, page, onSelect, onAdd, onDuplicate, onMove, onDelete }) => {
  const views = pageViews(screen);
  // Trang vừa thêm hoặc vừa mở có thể nằm ngoài dải: cuộn ngang tới đó
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    strip.current?.children[page]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [page, views.length]);
  const many = views.length > 1;
  const full = views.length >= LED_PAGE_LIMIT;
  const total = views.reduce((sum, view) => sum + seconds(view), 0);

  const menu = (index: number): MenuProps => ({
    items: [
      { key: "duplicate", icon: <CopyPlus size={15} />, label: "Nhân bản trang", disabled: full, onClick: () => onDuplicate(index) },
      { key: "left", icon: <ArrowLeft size={15} />, label: "Chuyển lên trước", disabled: index === 0, onClick: () => onMove(index, index - 1) },
      { key: "right", icon: <ArrowRight size={15} />, label: "Chuyển ra sau", disabled: index === views.length - 1, onClick: () => onMove(index, index + 1) },
      { type: "divider" },
      { key: "delete", icon: <Trash2 size={15} />, label: "Xoá trang", danger: true, disabled: !many, onClick: () => onDelete(index) },
    ],
  });

  const addMenu: MenuProps = {
    items: [
      { key: "copy", label: "Giống trang đang mở", onClick: () => onDuplicate(page) },
      { type: "divider" },
      ...LED_PAGE_PRESETS.map((preset) => ({ key: preset.key, label: preset.label, onClick: () => onAdd(preset.key) })),
    ],
  };

  return (
    <div className="shrink-0 border-t border-line bg-white px-3 py-2">
      <div ref={strip} className="flex items-center gap-2 overflow-x-auto p-0.5" role="group" aria-label="Các trang của màn hình">
        {views.map((view, index) => {
          const active = index === page;
          return (
            <div key={index === 0 ? "first" : screen.content.pages?.[index - 1].id} className="relative shrink-0">
              <button
                type="button"
                aria-label={`Trang ${index + 1}`}
                aria-pressed={active}
                onClick={() => onSelect(index)}
                className={`flex h-14 min-w-14 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-ink ring-2 transition-shadow ${
                  active ? "ring-primary" : "ring-transparent hover:ring-line-strong"
                }`}
              >
                <Thumbnail view={view} />
              </button>
              {many && (
                <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[11px] leading-4 text-white tabular-nums">
                  {index + 1} · {seconds(view)}s
                </span>
              )}
              {many && active && (
                <Dropdown menu={menu(index)} trigger={["click"]} placement="top">
                  <button
                    type="button"
                    aria-label={`Tuỳ chọn trang ${index + 1}`}
                    className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-md bg-black/60 text-white hover:bg-black/80"
                  >
                    <EllipsisVertical size={14} />
                  </button>
                </Dropdown>
              )}
            </div>
          );
        })}
        <Tooltip title={full ? `Tối đa ${LED_PAGE_LIMIT} trang` : undefined}>
          <span className="shrink-0">
            <Dropdown menu={addMenu} trigger={["click"]} placement="top" disabled={full}>
              <button
                type="button"
                disabled={full}
                className="flex h-14 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-line-strong px-3 text-[13px] font-medium text-ink-2 transition-colors hover:border-primary hover:text-link disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} /> Thêm trang
              </button>
            </Dropdown>
          </span>
        </Tooltip>
        <span className="ml-1 shrink-0 text-xs text-ink-3 max-md:hidden">
          {many ? `${views.length} trang, một vòng ${total} giây` : "Thêm trang để màn hình tự chuyển cảnh"}
        </span>
      </div>
    </div>
  );
};
