"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide";
import { X } from "lucide-react";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";

/**
 * Khung panel trái / phải của editor (thiệp, màn hình LED…): tiêu đề, cách gập, lớp phủ trên màn nhỏ.
 * Nội dung bên trong do từng editor tự vẽ.
 */

interface LeftPanelShellProps {
  /** Đổi giá trị này khi đổi tab để tiêu đề và nội dung chạy hiệu ứng hiện dần */
  panelKey: string;
  title?: string;
  description?: string;
  isOpen: boolean;
  onToggle: () => void;
  /**
   * `docked`: cột cố định cạnh thanh tab (desktop).
   * `overlay`: phủ lên canvas, trượt ngang (tablet).
   * `sheet`: bảng trượt từ dưới lên, nằm trên thanh tab đáy (điện thoại).
   */
  variant?: "docked" | "overlay" | "sheet";
  children: React.ReactNode;
}

export const LeftPanelShell: React.FC<LeftPanelShellProps> = ({
  panelKey,
  title,
  description,
  isOpen,
  onToggle,
  variant = "docked",
  children,
}) => {
  // Tablet / điện thoại: panel là lớp phủ (trượt ngang) hoặc bảng trượt từ dưới lên, có nút đóng
  if (variant !== "docked") {
    const isSheet = variant === "sheet";
    return (
      <section
        aria-label={title ?? "Công cụ"}
        inert={!isOpen}
        className={`z-45 flex flex-col overflow-hidden bg-white transition-[translate,opacity] duration-300 ease-smooth motion-reduce:transition-none ${
          isSheet
            ? `fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] h-[62dvh] rounded-t-2xl border-t border-line shadow-[0_-8px_24px_rgba(31,32,64,0.12)] ${
                isOpen ? "translate-y-0" : "pointer-events-none translate-y-[calc(100%+5rem)] opacity-0"
              }`
            : `absolute inset-y-0 left-0 w-[294px] border-r border-line shadow-[8px_0_24px_rgba(31,32,64,0.1)] ${
                isOpen ? "translate-x-0" : "pointer-events-none -translate-x-full opacity-0"
              }`
        }`}
      >
        {isSheet && <div aria-hidden className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line-strong" />}
        <header className={`flex shrink-0 items-start gap-2 px-4 pb-1 ${isSheet ? "pt-2" : "pt-4.5"}`}>
          <div key={`head-${panelKey}`} className="min-w-0 flex-1 editor-fade-in">
            <h2 className="text-base font-semibold leading-6 text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-sm leading-5 text-ink-3">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-label="Đóng panel"
            className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-muted"
          >
            <X size={18} />
          </button>
        </header>
        <div key={`body-${panelKey}`} className="left-panel-scroll min-h-0 flex-1 overflow-y-auto editor-fade-in">
          {children}
        </div>
      </section>
    );
  }

  return (
    <div className="relative shrink-0">
      {/* Panel Content */}
      <div
        className={`bg-white border-r border-line flex flex-col overflow-hidden transition-[width] duration-300 ease-smooth h-full ${
          isOpen ? "w-[294px]" : "w-0 border-r-0"
        }`}
      >
        <div className="left-panel-scroll flex-1 overflow-y-auto w-[294px] flex flex-col">
          {title && (
            <header key={`head-${panelKey}`} className="px-4 pt-4.5 pb-1 shrink-0 editor-fade-in">
              <h2 className="text-base font-semibold text-ink leading-6">{title}</h2>
              {description && <p className="text-sm leading-5 text-ink-3 mt-0.5">{description}</p>}
            </header>
          )}
          <div key={`body-${panelKey}`} className="flex-1 min-h-0 editor-fade-in">
            {children}
          </div>
        </div>
      </div>

      {/* Toggle Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={isOpen ? "Thu gọn panel" : "Mở panel"}
        className="absolute top-1/2 -translate-y-1/2 left-full z-20 w-4 h-14 flex items-center justify-center bg-white border border-l-0 border-line rounded-r-lg text-ink-3 hover:text-ink transition-colors"
      >
        <MorphIcon icon={isOpen ? ChevronLeft : ChevronRight} size={14} />
      </button>
    </div>
  );
};

interface RightPanelShellProps {
  /** Dòng nhỏ phía trên tiêu đề: "Thiết lập chung", "Đang chỉnh sửa"… */
  eyebrow: string;
  title: string;
  /** Thay lớp kích thước/viền mặc định của khung (dùng khi panel là lớp phủ hoặc bảng trượt). */
  className?: string;
  /** Có thì hiện nút đóng ở đầu panel (tablet / điện thoại). */
  onClose?: () => void;
  children: React.ReactNode;
}

export const RightPanelShell: React.FC<RightPanelShellProps> = ({
  eyebrow,
  title,
  className = "w-[350px] border-l border-line",
  onClose,
  children,
}) => (
  <aside className={`${className} bg-white flex flex-col shrink-0 overflow-hidden h-full`}>
    <header className="flex shrink-0 items-start gap-2 px-4 pt-4 pb-1">
      <div key={`head-${title}`} className="min-w-0 flex-1 editor-fade-in">
        <p className="text-[13px] leading-5 text-ink-3">{eyebrow}</p>
        <h2 className="text-base font-semibold leading-6 text-ink">{title}</h2>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng thuộc tính"
          className="-mr-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-muted"
        >
          <X size={18} />
        </button>
      )}
    </header>
    <div key={`body-${title}`} className="flex-1 overflow-y-auto min-h-0 editor-fade-in">
      {children}
    </div>
  </aside>
);
