"use client";

import React, { ViewTransition, useState } from "react";
import Link from "next/link";
import { Button, Tooltip } from "antd";
import { Crown, Eye, Heart } from "lucide-react";
import type { Template } from "@/types/editor";
import { editorTemplateHref } from "@/data/editorTemplates";
import {
  EMPTY_STATS,
  TIER_LABEL,
  categoryLabel,
  formatCount,
  templateDetailHref,
  templateMorphName,
  templateTier,
  type TemplateStats,
} from "../catalog";

interface TemplateCardProps {
  template: Template;
  stats?: TemplateStats;
  liked: boolean;
  onToggleLike: (templateId: string) => void;
}

/** Nhãn gói trên ảnh mẫu: Free trắng, gói trả phí có vương miện. */
export const TierBadge: React.FC<{ template: Template; className?: string }> = ({ template, className = "" }) => {
  const tier = templateTier(template);
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold ${
        tier === "FREE" ? "bg-white/90 text-ink-2" : "bg-ink/80 text-white"
      } ${className}`}
    >
      {tier !== "FREE" && <Crown size={12} />}
      {TIER_LABEL[tier]}
    </span>
  );
};

/** Thẻ mẫu ở kho mẫu: ảnh (bấm để xem chi tiết), nhãn gói, nút thích, tên, mã và số liệu. */
export const TemplateCard: React.FC<TemplateCardProps> = ({ template, stats = EMPTY_STATS, liked, onToggleLike }) => {
  const detailHref = templateDetailHref(template.id);
  // Chỉ nảy khi vừa bấm, không nảy lúc danh sách đã thích tải xong
  const [justToggled, setJustToggled] = useState(false);
  const likeLabel = liked ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích";

  return (
    <article className="group min-w-0">
      <div className="relative aspect-3/4 overflow-hidden rounded-2xl border border-line bg-surface-muted transition-[border-color,scale] duration-400 ease-spring-soft group-hover:border-line-strong has-[a:active]:scale-[0.98]">
        <Link href={detailHref} aria-label={`Xem mẫu ${template.name}`} className="block h-full w-full">
          <ViewTransition name={templateMorphName(template.id)} share="template-morph" default="none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={template.thumbnail}
              alt={template.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-600 ease-spring group-hover:scale-[1.04]"
            />
          </ViewTransition>
        </Link>

        <TierBadge template={template} className="pointer-events-none absolute top-2 left-2 shadow-sm backdrop-blur" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink/55 to-transparent opacity-0 transition-opacity duration-200 md:group-hover:opacity-100 md:group-focus-within:opacity-100" />

        <Tooltip title={likeLabel}>
          <button
            type="button"
            aria-label={likeLabel}
            aria-pressed={liked}
            onClick={() => {
              setJustToggled(true);
              onToggleLike(template.id);
            }}
            className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur press hover:bg-white ${
              liked ? "" : "md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            }`}
          >
            <Heart size={15} className={liked ? `fill-primary text-primary ${justToggled ? "heart-pop" : ""}` : ""} />
          </button>
        </Tooltip>

        <div className="absolute inset-x-0 bottom-0 hidden gap-2 p-3 md:flex md:translate-y-3 md:opacity-0 md:[transition:opacity_150ms_linear,translate_400ms_var(--ease-spring-soft)] md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <Link href={detailHref} className="min-w-0 flex-1">
            <Button shape="round" block className="px-2!">
              Xem chi tiết
            </Button>
          </Link>
          <Link href={editorTemplateHref(template.id)} className="min-w-0 flex-1">
            <Button shape="round" type="primary" block className="px-2!">
              Dùng mẫu
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-3 px-0.5">
        <h3 className="m-0 truncate text-[15px] font-semibold leading-[22px] text-ink">
          <Link href={detailHref} className="text-ink! hover:text-link!">
            {template.name}
          </Link>
        </h3>
        <div className="flex items-center gap-2 text-[13px] leading-5 text-ink-3">
          <span className="min-w-0 truncate">
            {template.code ? `${template.code} · ` : ""}
            {categoryLabel(template.category)}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-2.5">
            <span className="flex items-center gap-1" title="Lượt xem">
              <Eye size={13} aria-hidden />
              <span className="sr-only">Lượt xem:</span>
              {formatCount(stats.views)}
            </span>
            <span className="flex items-center gap-1" title="Lượt thích">
              <Heart size={13} aria-hidden />
              <span className="sr-only">Lượt thích:</span>
              {formatCount(stats.likes)}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
};
