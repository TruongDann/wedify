"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Dropdown, Tooltip } from "antd";
import { BookHeart, Download, Menu, MonitorPlay, Redo2, SlidersHorizontal, Undo2 } from "lucide-react";
import { Cloud, CloudAlert, CloudCheck, Eye, LoaderCircle, Pencil } from "lucide";
import type { IconInput } from "morphicons/react";
import { MOBILE_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { AppMenuDrawer } from "@/features/editor/components/AppMenuDrawer";
import { UserMenu } from "@/features/editor/components/UserMenu";
import { headerButton, iconBtn } from "@/features/editor/components/EditorHeader";
import { LED_KIND_NOUN, type LedKind } from "./led";

export type LedSaveStatus = "loading" | "saving" | "saved" | "unsaved" | "error";

const SAVE_STATUS: Record<LedSaveStatus, { label: string; tooltip: string; icon: IconInput; tone: string; spin?: boolean }> = {
  loading: { label: "Đang tải", tooltip: "Đang mở bản thiết kế", icon: LoaderCircle, tone: "bg-surface-muted text-ink-3", spin: true },
  saving: { label: "Đang lưu", tooltip: "Đang lưu thay đổi", icon: LoaderCircle, tone: "bg-surface-muted text-ink-3", spin: true },
  saved: { label: "Đã lưu", tooltip: "Mọi thay đổi đã được lưu", icon: CloudCheck, tone: "bg-surface-muted text-ink-2" },
  unsaved: { label: "Chưa lưu", tooltip: "Thay đổi sẽ tự lưu sau giây lát", icon: Cloud, tone: "bg-surface-muted text-ink-2" },
  error: { label: "Chưa lưu được", tooltip: "Chưa lưu được thay đổi", icon: CloudAlert, tone: "bg-red-50 text-red-600" },
};

interface LedEditorHeaderProps {
  kind: LedKind;
  saveStatus: LedSaveStatus;
  /** Lý do chưa lưu được (hiện trong tooltip) */
  saveError?: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  previewMode: boolean;
  onPreview: () => void;
  onExitPreview: () => void;
  /** Điền tên, ngày cưới từ hồ sơ cưới */
  onFillProfile: () => void;
  filling: boolean;
  onSave: () => void;
  onCopyLink: () => void;
  displayPath: string;
  /** Mở hộp thoại tải MP4 */
  onExport: () => void;
  /** Tablet: nút mở/đóng bảng thuộc tính (panel phải là lớp phủ). */
  propertiesOpen?: boolean;
  onToggleProperties?: () => void;
}

/** Header editor màn hình LED và video dạm ngõ: cùng bố cục, nút và kiểu dáng với header editor thiệp. */
export const LedEditorHeader: React.FC<LedEditorHeaderProps> = ({
  kind,
  saveStatus,
  saveError,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  previewMode,
  onPreview,
  onExitPreview,
  onFillProfile,
  filling,
  onSave,
  onCopyLink,
  displayPath,
  onExport,
  propertiesOpen = false,
  onToggleProperties,
}) => {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [menuOpen, setMenuOpen] = useState(false);
  const status = SAVE_STATUS[saveStatus];

  const video = kind === "video";
  const PrimaryIcon = video ? Download : MonitorPlay;
  const primaryLabel = video ? "Tải video" : "Trình chiếu";

  const showItems = [
    ...(video ? [{ key: "export", label: "Tải video MP4", onClick: onExport }] : []),
    {
      key: "open",
      label: (
        <a href={displayPath} target="_blank" rel="noopener noreferrer">
          {video ? "Phát trên trình duyệt" : "Mở trang trình chiếu"}
        </a>
      ),
    },
    { key: "copy", label: video ? "Sao chép link phát" : "Sao chép link trình chiếu", onClick: onCopyLink },
    ...(video ? [] : [{ key: "export", label: "Tải video MP4", onClick: onExport }]),
    ...(isMobile && !previewMode
      ? [{ key: "profile", label: "Lấy tên, ngày từ hồ sơ cưới", onClick: onFillProfile }]
      : []),
    { type: "divider" as const },
    { key: "save", label: "Lưu ngay (Ctrl+S)", onClick: onSave },
  ];

  return (
    <header className="h-16 bg-white border-b border-line-subtle flex items-center gap-2 sm:gap-4 px-3 sm:px-6 z-50 shrink-0">
      {/* Trái: menu, logo, hoàn tác / làm lại */}
      <div className="flex items-center gap-1 sm:gap-3 flex-1 min-w-0">
        <button type="button" className={`${iconBtn} -ml-2`} aria-label="Mở menu" onClick={() => setMenuOpen(true)}>
          <Menu size={18} />
        </button>
        <AppMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

        <Link href="/" className="hidden sm:flex items-center shrink-0">
          <Image src="/assets/images/brand/logo-web.png" alt="Logo" width={106} height={28} style={{ objectFit: "contain" }} priority />
        </Link>

        <div className={`flex items-center gap-0.5 sm:ml-3 transition-opacity duration-300 ${previewMode ? "opacity-0 pointer-events-none" : ""}`}>
          <Tooltip title="Hoàn tác (Ctrl+Z)">
            <button type="button" className={iconBtn} onClick={onUndo} disabled={!canUndo} aria-label="Hoàn tác">
              <Undo2 size={17} />
            </button>
          </Tooltip>
          <Tooltip title="Làm lại (Ctrl+Y)">
            <button type="button" className={iconBtn} onClick={onRedo} disabled={!canRedo} aria-label="Làm lại">
              <Redo2 size={17} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Phải */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <Tooltip title={saveStatus === "error" && saveError ? saveError : status.tooltip}>
          <div
            aria-label={status.label}
            className={`h-9.5 w-9.5 lg:w-auto lg:px-3.5 lg:mr-1 rounded-full flex items-center justify-center gap-1.5 text-sm font-semibold cursor-default select-none transition-colors ${status.tone}`}
          >
            <MorphIcon icon={status.icon} size={15} strokeWidth={2} className={status.spin ? "animate-spin" : undefined} />
            <span className="hidden lg:inline">{status.label}</span>
          </div>
        </Tooltip>

        {!previewMode && (
          <Tooltip title="Điền tên cô dâu chú rể và ngày cưới từ hồ sơ cưới">
            <Button
              shape="round"
              aria-label="Hồ sơ cưới"
              icon={<BookHeart size={16} className="block" />}
              loading={filling}
              onClick={onFillProfile}
              className={`${headerButton} max-sm:hidden!`}
            >
              <span className="hidden lg:inline">Hồ sơ cưới</span>
            </Button>
          </Tooltip>
        )}

        {!previewMode && onToggleProperties && (
          <Tooltip title={propertiesOpen ? "Ẩn bảng thuộc tính" : `Thuộc tính và cài đặt ${LED_KIND_NOUN[kind]}`}>
            <Button
              shape="round"
              aria-label="Thuộc tính"
              aria-pressed={propertiesOpen}
              icon={<SlidersHorizontal size={16} className="block" />}
              onClick={onToggleProperties}
              className={`${headerButton} ${propertiesOpen ? "border-primary! bg-primary-soft! text-link!" : ""}`}
            >
              <span className="hidden lg:inline">Thuộc tính</span>
            </Button>
          </Tooltip>
        )}

        <Tooltip title={previewMode ? "Quay lại chỉnh sửa (Esc)" : undefined}>
          <Button
            shape="round"
            aria-label={previewMode ? "Chỉnh sửa" : "Xem trước"}
            icon={<MorphIcon icon={previewMode ? Pencil : Eye} size={16} className="block" />}
            onClick={previewMode ? onExitPreview : onPreview}
            className={headerButton}
          >
            <span className="hidden sm:inline">{previewMode ? "Chỉnh sửa" : "Xem trước"}</span>
          </Button>
        </Tooltip>

        <Dropdown menu={{ items: showItems }} trigger={isMobile ? ["click"] : ["hover"]}>
          <Button
            type="primary"
            shape="round"
            aria-label={primaryLabel}
            icon={<PrimaryIcon size={16} className="block" />}
            // Điện thoại: bấm để mở menu (không có rê chuột)
            onClick={isMobile || !video ? undefined : onExport}
            className={headerButton}
          >
            <span className="hidden sm:inline">{primaryLabel}</span>
          </Button>
        </Dropdown>

        <UserMenu />
      </div>
    </header>
  );
};
