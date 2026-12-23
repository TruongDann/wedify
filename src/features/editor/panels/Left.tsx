"use client";

import React, { useEffect } from "react";
import { LeftPanelShell } from "./PanelShell";
import { preloadCommonFonts } from "@/utils/fontLoader";
import {
  TextTab,
  ImageTab,
  StockTab,
  BackgroundTab,
  MusicTab,
  TemplateTab,
  EffectsTab,
  WidgetTab,
  BlocksTab,
  LayersTab,
} from "./left/index";

interface LeftProps {
  activeTab: string;
  isOpen: boolean;
  onToggle: () => void;
  /**
   * `docked`: cột cố định cạnh thanh tab (desktop).
   * `overlay`: phủ lên canvas, trượt ngang (tablet).
   * `sheet`: bảng trượt từ dưới lên, nằm trên thanh tab đáy (điện thoại).
   */
  variant?: "docked" | "overlay" | "sheet";
}

// Tiêu đề + mô tả ngắn ở đầu mỗi panel
const PANEL_META: Record<string, { title: string; description?: string }> = {
  text: { title: "Văn bản", description: "Bấm để thêm chữ vào thiệp." },
  image: { title: "Hình ảnh", description: "Bấm vào ảnh để thêm vào thiệp." },
  stock: { title: "Đồ họa", description: "Bấm vào họa tiết để thêm vào thiệp." },
  background: { title: "Nền" },
  music: { title: "Âm nhạc" },
  widget: { title: "Tiện ích", description: "Bấm vào tiện ích để thêm vào thiệp." },
  blocks: { title: "Khối mẫu", description: "Bấm để thêm phần dựng sẵn vào cuối thiệp." },
  template: { title: "Mẫu", description: "Xem trước và bắt đầu nhanh từ mẫu có sẵn." },
  effect: { title: "Hiệu ứng", description: "Chọn loại hiệu ứng cho thiệp." },
  layers: {
    title: "Lớp",
    description: "Bấm để chọn, kéo để đổi thứ tự. Lớp trên cùng nằm đầu danh sách.",
  },
};

const Left: React.FC<LeftProps> = ({ activeTab, isOpen, onToggle, variant = "docked" }) => {
  useEffect(() => {
    preloadCommonFonts();
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case "text":
        return <TextTab />;

      case "image":
        return <ImageTab />;
      case "stock":
        return <StockTab />;
      case "background":
        return <BackgroundTab />;
      case "blocks":
        return <BlocksTab />;
      case "template":
        return <TemplateTab />;
      case "music":
        return <MusicTab />;
      case "widget":
        return <WidgetTab />;
      case "effect":
        return <EffectsTab />;
      case "layers":
        return <LayersTab />;
      default:
        return null;
    }
  };

  const meta = PANEL_META[activeTab];

  return (
    <LeftPanelShell
      panelKey={activeTab}
      title={meta?.title}
      description={meta?.description}
      isOpen={isOpen}
      onToggle={onToggle}
      variant={variant}
    >
      {renderContent()}
    </LeftPanelShell>
  );
};

export default Left;
