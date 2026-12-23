"use client";

import React from "react";
import { Tooltip } from "antd";
import {
  CalendarDays,
  CircleHelp,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Music,
  PanelsTopLeft,
  Shapes,
  Sparkles,
  SwatchBook,
  Type,
  type LucideIcon,
} from "lucide-react";

export type TabKey =
  | "text"
  | "image"
  | "stock"
  | "background"
  | "music"
  | "widget"
  | "blocks"
  | "template"
  | "effect"
  | "layers";

export interface TabConfig<K extends string = TabKey> {
  key: K;
  icon: LucideIcon;
  label: string;
  tooltip?: string;
}

const tabs: TabConfig[] = [
  { key: "text", icon: Type, label: "Văn bản", tooltip: "Thêm văn bản" },
  { key: "image", icon: ImageIcon, label: "Hình ảnh", tooltip: "Tải lên hình ảnh" },
  {
    key: "stock",
    icon: Shapes,
    label: "Đồ họa",
    tooltip: "Họa tiết, hình dạng, sticker trang trí",
  },
  { key: "background", icon: SwatchBook, label: "Nền", tooltip: "Thay đổi nền" },
  { key: "music", icon: Music, label: "Âm nhạc", tooltip: "Thêm nhạc nền" },
  {
    key: "widget",
    icon: CalendarDays,
    label: "Tiện ích",
    tooltip: "Lịch, đếm ngược, xác nhận tham dự, bản đồ",
  },
  {
    key: "blocks",
    icon: PanelsTopLeft,
    label: "Khối mẫu",
    tooltip: "Chèn phần dựng sẵn: ảnh bìa, ngày cưới, địa điểm...",
  },
  { key: "template", icon: LayoutTemplate, label: "Mẫu", tooltip: "Chọn mẫu thiệp" },
  {
    key: "effect",
    icon: Sparkles,
    label: "Hiệu ứng",
    tooltip: "Hiệu ứng động, hiệu ứng rơi, màn mở thiệp",
  },
  {
    key: "layers",
    icon: Layers,
    label: "Lớp",
    tooltip: "Danh sách phần tử, đổi thứ tự lớp, khóa vị trí",
  },
];

const railButton =
  "w-full h-14 flex flex-col items-center justify-center gap-1 rounded-lg px-0.5 py-1.5 text-xs transition-colors";

// Component cho mỗi tab item
interface SidebarTabItemProps {
  tab: TabConfig<string>;
  isActive: boolean;
  onClick: () => void;
}

const SidebarTabItem: React.FC<SidebarTabItemProps> = ({
  tab,
  isActive,
  onClick,
}) => {
  const Icon = tab.icon;
  return (
    <Tooltip title={tab.tooltip} placement="right" mouseEnterDelay={0.4}>
      <button
        type="button"
        className={`${railButton} ${
          isActive
            ? "bg-surface-muted text-link"
            : "text-ink hover:bg-surface-muted"
        }`}
        onClick={onClick}
      >
        <Icon size={20} strokeWidth={1.6} />
        <span>{tab.label}</span>
      </button>
    </Tooltip>
  );
};

interface EditorSidebarProps<K extends string> {
  activeTab: K;
  onTabChange: (tab: K) => void;
  /** Danh sách tab; mặc định là các tab của editor thiệp (editor khác như màn hình LED truyền tab riêng). */
  tabs?: TabConfig<K>[];
  /** Nút "Hỗ trợ" cuối thanh dọc: có thì mở link này */
  helpHref?: string;
  /** `bottom`: thanh tab nằm ngang ở đáy màn hình (điện thoại). */
  variant?: "rail" | "bottom";
  /** Panel nội dung đang mở — chỉ tô sáng tab khi panel mở (thanh đáy). */
  panelOpen?: boolean;
  /** Nút cuối thanh đáy: mở bảng thuộc tính / cài đặt thiệp. */
  propertiesButton?: React.ReactNode;
}

export const bottomButton =
  "h-14 min-w-16 shrink-0 flex flex-col items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-medium transition-colors";

export function EditorSidebar<K extends string = TabKey>({
  activeTab,
  onTabChange,
  tabs: items = tabs as unknown as TabConfig<K>[],
  helpHref,
  variant = "rail",
  panelOpen = true,
  propertiesButton,
}: EditorSidebarProps<K>) {
  if (variant === "bottom") {
    return (
      <nav
        aria-label="Công cụ thiết kế"
        className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-1 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] pl-1"
      >
        <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto scrollbar-hide py-1">
          {items.map((tab) => {
            const Icon = tab.icon;
            const isActive = panelOpen && activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                className={`${bottomButton} ${isActive ? "bg-surface-muted text-link" : "text-ink hover:bg-surface-muted"}`}
                onClick={() => onTabChange(tab.key)}
              >
                <Icon size={20} strokeWidth={1.6} />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
        {propertiesButton && (
          <div className="shrink-0 border-l border-line py-1 pl-1 pr-1">{propertiesButton}</div>
        )}
      </nav>
    );
  }

  return (
    <nav className="w-sidebar bg-white border-r border-line flex flex-col shrink-0 p-1">
      <div className="flex-1 flex flex-col gap-0.5 overflow-y-auto min-h-0 scrollbar-hide">
        {items.map((tab) => (
          <SidebarTabItem
            key={tab.key}
            tab={tab}
            isActive={activeTab === tab.key}
            onClick={() => onTabChange(tab.key)}
          />
        ))}
      </div>
      <Tooltip title="Trung tâm hỗ trợ" placement="right">
        {helpHref ? (
          <a
            href={helpHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${railButton} text-ink-3! hover:bg-surface-muted hover:text-ink!`}
          >
            <CircleHelp size={20} strokeWidth={1.6} />
            <span>Hỗ trợ</span>
          </a>
        ) : (
          <button
            type="button"
            className={`${railButton} text-ink-3 hover:bg-surface-muted hover:text-ink`}
          >
            <CircleHelp size={20} strokeWidth={1.6} />
            <span>Hỗ trợ</span>
          </button>
        )}
      </Tooltip>
    </nav>
  );
}

export default EditorSidebar;
