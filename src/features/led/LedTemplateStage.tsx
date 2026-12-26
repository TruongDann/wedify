"use client";

import React, { useEffect, useMemo, useState } from "react";
import { loadGoogleFonts } from "@/utils/fontLoader";
import { type LedKind } from "./led";
import { LedStage } from "./LedStage";
import { LED_TEMPLATE_FONTS, previewTemplate, type LedPreviewInfo, type LedTemplate } from "./ledTemplates";

/** Tên, ngày minh hoạ cho khung xem trước ngoài trình sửa */
const SAMPLE: Record<LedKind, LedPreviewInfo> = {
  video: { eyebrow: "Lễ dạm ngõ", groom: "Quốc Bảo", bride: "Lan Chi", joiner: "&", date: "20.12.2026", footer: "" },
  led: { eyebrow: "Lễ thành hôn", groom: "Quốc Bảo", bride: "Lan Chi", joiner: "&", date: "20.12.2026", footer: "Cảm ơn quý khách đã đến chung vui" },
};

/** Khung xem trước một mẫu với tên minh hoạ. Đợi font tải xong mới dựng chữ vì cỡ chữ đo theo font. */
export const LedTemplateStage: React.FC<{ template: LedTemplate; kind: LedKind; paused?: boolean; className?: string; placeholder?: React.ReactNode }> = ({
  template,
  kind,
  paused,
  className = "",
  placeholder = <div className={`aspect-video animate-pulse bg-surface-muted ${className}`} />,
}) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void loadGoogleFonts(LED_TEMPLATE_FONTS).finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  const screen = useMemo(() => (ready ? previewTemplate(template, SAMPLE[kind]) : null), [ready, template, kind]);
  return screen ? <LedStage screen={screen} paused={paused} className={className} /> : <>{placeholder}</>;
};
