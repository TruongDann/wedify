"use client";

import React, { useEffect, useState } from "react";
import { LedTemplateStage } from "@/features/led/LedTemplateStage";
import { templatesOf } from "@/features/led/ledTemplates";

/** Khung chiếu thật (nền chuyển động) đặt đè lên ảnh tĩnh của cùng mẫu, hiện dần khi các lớp nền đã tải */
const HomeLiveScreen: React.FC<{ templateKey: string; paused: boolean }> = ({ templateKey, paused }) => {
  const [shown, setShown] = useState(false);
  const template = templatesOf("led").find((item) => item.key === templateKey);

  useEffect(() => {
    const timer = setTimeout(() => setShown(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (!template) return null;
  return (
    <div className={`absolute inset-0 transition-opacity duration-700 ${shown ? "" : "opacity-0"}`}>
      <LedTemplateStage template={template} kind="led" paused={paused} placeholder={null} className="w-full" />
    </div>
  );
};

export default HomeLiveScreen;
