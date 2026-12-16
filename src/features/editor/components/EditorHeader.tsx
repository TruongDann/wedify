"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Tooltip, Dropdown } from "antd";
import {
  BookHeart,
  Menu,
  Redo2,
  Rocket,
  Undo2,
} from "lucide-react";
import { CloudAlert, CloudCheck, Eye, LoaderCircle, Pencil } from "lucide";
import type { IconInput } from "morphicons/react";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { message } from "antd";
import type { SaveStatus } from "../hooks/useDraftAutosave";
import { UserMenu } from "./UserMenu";
import { AppMenuDrawer } from "./AppMenuDrawer";
import { WeddingProfileModal } from "@/features/wedding-profile/WeddingProfileModal";

interface EditorHeaderProps {
  /** Đang ở chế độ xem trước (ẩn panel, thiệp chạy thật). */
  previewMode?: boolean;
  onPreview?: () => void;
  onExitPreview?: () => void;
  /** Mở hộp thoại lưu/xuất bản thiệp lên tài khoản Wedify (API). */
  onPublish?: () => void;
  saveStatus?: SaveStatus;
}

const SAVE_STATUS: Record<
  SaveStatus,
  { label: string; tooltip: string; icon: IconInput; tone: string; spin?: boolean }
> = {
  loading: {
    label: "Đang tải",
    tooltip: "Đang mở bản nháp",
    icon: LoaderCircle,
    tone: "bg-surface-muted text-ink-3",
    spin: true,
  },
  saving: {
    label: "Đang lưu",
    tooltip: "Đang lưu thay đổi",
    icon: LoaderCircle,
    tone: "bg-surface-muted text-ink-3",
    spin: true,
  },
  saved: {
    label: "Đã lưu nháp",
    tooltip: "Bản nháp được lưu trên trình duyệt này",
    icon: CloudCheck,
    tone: "bg-surface-muted text-ink-2",
  },
  error: {
    label: "Chưa lưu được",
    tooltip: "Không lưu được bản nháp — bộ nhớ trình duyệt có thể đã đầy",
    icon: CloudAlert,
    tone: "bg-red-50 text-red-600",
  },
};

// Nút icon tròn trong suốt (menu, hoàn tác, làm lại)
const iconBtn =
  "w-9.5 h-9.5 rounded-full flex items-center justify-center text-ink-2 hover:bg-surface-muted transition-colors disabled:text-ink-4 disabled:hover:bg-transparent disabled:cursor-not-allowed";

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  previewMode = false,
  onPreview,
  onExitPreview,
  onPublish,
  saveStatus = "saved",
}) => {
  const { undo, redo, history, historyIndex } = useEditorStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const status = SAVE_STATUS[saveStatus];

  const handleExport = async (format: "png" | "jpg") => {
    const canvasElement = document.querySelector(
      ".canvas-wrapper canvas",
    ) as HTMLCanvasElement;
    if (!canvasElement) {
      message.error("Không tìm thấy canvas");
      return;
    }

    try {
      message.loading({ content: "Đang xuất ảnh...", key: "export" });
      const dataUrl = canvasElement.toDataURL(`image/${format}`, 1.0);
      const link = document.createElement("a");
      link.download = `wedding-card.${format}`;
      link.href = dataUrl;
      link.click();
      message.success({ content: "Xuất ảnh thành công!", key: "export" });
    } catch {
      message.error({ content: "Có lỗi xảy ra khi xuất ảnh", key: "export" });
    }
  };

  const exportMenuItems = [
    { key: "publish", label: "Xuất bản lên Wedify…", onClick: () => onPublish?.() },
    { type: "divider" as const },
    { key: "png", label: "Xuất PNG", onClick: () => handleExport("png") },
    { key: "jpg", label: "Xuất JPG", onClick: () => handleExport("jpg") },
  ];

  return (
    <header className="h-16 bg-white border-b border-line-subtle flex items-center gap-4 px-6 z-50 fixed top-0 left-0 right-0">
      {/* Left: menu, logo, undo/redo */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          className={`${iconBtn} -ml-2`}
          aria-label="Mở menu"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={18} />
        </button>
        <AppMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

        <Link href="/" className="flex items-center">
          <Image
            src="/assets/images/brand/logo-web.png"
            alt="Logo"
            width={106}
            height={28}
            style={{ objectFit: "contain" }}
            priority
          />
        </Link>

        <div className={`flex items-center gap-0.5 ml-3 transition-opacity duration-300 ${previewMode ? "opacity-0 pointer-events-none" : ""}`}>
          <Tooltip title="Hoàn tác (Ctrl+Z)">
            <button
              type="button"
              className={iconBtn}
              onClick={undo}
              disabled={historyIndex <= 0}
              aria-label="Hoàn tác"
            >
              <Undo2 size={17} />
            </button>
          </Tooltip>
          <Tooltip title="Làm lại (Ctrl+Y)">
            <button
              type="button"
              className={iconBtn}
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              aria-label="Làm lại"
            >
              <Redo2 size={17} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Trạng thái lưu: cùng chiều cao, bo tròn như các nút bên cạnh */}
        <Tooltip
          title={
            <>
              {status.tooltip}
              <br />
              Bấm Xuất bản để lưu thiết kế vào hệ thống.
            </>
          }
        >
          <div
            className={`h-9.5 px-3.5 mr-1 rounded-full flex items-center gap-1.5 text-sm font-semibold cursor-default select-none transition-colors ${status.tone}`}
          >
            <MorphIcon
              icon={status.icon}
              size={15}
              strokeWidth={2}
              className={status.spin ? "animate-spin" : undefined}
            />
            <span className="hidden sm:inline">{status.label}</span>
          </div>
        </Tooltip>

        {!previewMode && (
          <Tooltip title="Điền tên, ngày cưới, địa điểm từ hồ sơ cưới">
            <Button
              shape="round"
              icon={<BookHeart size={16} className="block" />}
              onClick={() => setProfileOpen(true)}
              className="h-9.5! px-4! text-sm! inline-flex! items-center! justify-center! gap-1.5! leading-none!"
            >
              <span className="hidden md:inline">Hồ sơ cưới</span>
            </Button>
          </Tooltip>
        )}
        <WeddingProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />

        <Tooltip title={previewMode ? "Quay lại chỉnh sửa (Esc)" : undefined}>
          <Button
            shape="round"
            icon={<MorphIcon icon={previewMode ? Pencil : Eye} size={16} className="block" />}
            onClick={previewMode ? onExitPreview : onPreview}
            className="h-9.5! px-4! text-sm! inline-flex! items-center! justify-center! gap-1.5! leading-none!"
          >
            {previewMode ? "Chỉnh sửa" : "Xem trước"}
          </Button>
        </Tooltip>

        <Dropdown menu={{ items: exportMenuItems }}>
          <Button
            type="primary"
            shape="round"
            icon={<Rocket size={16} className="block" />}
            className="h-9.5! px-4! text-sm! inline-flex! items-center! justify-center! gap-1.5! leading-none!"
          >
            Xuất bản
          </Button>
        </Dropdown>

        <UserMenu />
      </div>
    </header>
  );
};

export default EditorHeader;
