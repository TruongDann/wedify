"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CardViewer } from "@/features/card";
import { editorTemplateHref, getEditorTemplate, withTemplateDefaults } from "@/data/editorTemplates";
import { templateDetailHref } from "../catalog";

/** Xem mẫu đúng như khách sẽ thấy, toàn màn hình (trên máy tính thiệp nằm giữa, hai bên là nền). */
export const TemplateFullPreview: React.FC<{ templateId: string }> = ({ templateId }) => {
  const template = getEditorTemplate(templateId);
  const elements = useMemo(() => template?.elements.map(withTemplateDefaults) ?? [], [template]);
  if (!template) return null;

  return (
    <main className="min-h-screen bg-renderer-gray sm:py-6 print:hidden">
      <CardViewer canvasSettings={{ ...template.canvasSettings, isMusicPlaying: false }} elements={elements} />
      <div className="template-watermark fixed! z-[999]" aria-hidden />

      <div className="pointer-events-none fixed inset-x-0 top-0 z-[1000] flex items-center justify-between gap-2 p-3">
        <Link
          href={templateDetailHref(template.id)}
          className="pointer-events-auto flex h-10 items-center gap-1.5 rounded-full bg-white/90 pr-4 pl-3 text-sm font-semibold text-ink! shadow-sm backdrop-blur hover:bg-white"
        >
          <ArrowLeft size={16} />
          Quay lại
        </Link>
        <Link
          href={editorTemplateHref(template.id)}
          className="pointer-events-auto flex h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-white! shadow-sm hover:bg-accent"
        >
          Dùng mẫu này
        </Link>
      </div>
    </main>
  );
};
