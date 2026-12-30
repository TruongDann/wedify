"use client";

import React, { ViewTransition, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button, Tooltip } from "antd";
import { ChevronRight, Eye, Heart, Maximize2, PenLine, Send, WandSparkles } from "lucide-react";
import TemplatePreview from "@/features/invitation/components/TemplatePreview";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter } from "@/features/home/components/HomeSections";
import { editorTemplateHref, getEditorTemplate } from "@/data/editorTemplates";
import {
  EMPTY_STATS,
  bumpLikes,
  categoryLabel,
  formatCount,
  relatedTemplates,
  templateDetailHref,
  templateFeatures,
  templateMorphName,
} from "../catalog";
import { recordTemplateStat, useTemplateStats } from "../hooks/useTemplateStats";
import { useTemplateFavorites } from "../hooks/useTemplateFavorites";
import { TemplateCard, TierBadge } from "./TemplateCard";

const STEPS = [
  { icon: WandSparkles, title: "Chọn mẫu", text: "Bấm \"Dùng mẫu này\" để mở mẫu trong trình thiết kế." },
  { icon: PenLine, title: "Thay ảnh và thông tin", text: "Đổi tên, ngày, địa điểm, ảnh, nhạc nền theo ý bạn." },
  { icon: Send, title: "Gửi cho khách", text: "Xuất bản rồi gửi link, mỗi khách thấy đúng tên mình." },
];

const PREVIEW_WIDTH = 360;
const PREVIEW_HEIGHT = 700;

const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};
/** Khung điện thoại rộng 360px, co lại trên màn hình hẹp (trừ lề 16px hai bên). */
const previewWidth = () => Math.min(PREVIEW_WIDTH, window.innerWidth - 32);

/** Trang chi tiết mẫu: xem trước trong khung điện thoại, thông tin, "Có trong mẫu này", 3 bước và mẫu liên quan. */
export const TemplateDetail: React.FC<{ templateId: string }> = ({ templateId }) => {
  const frameWidth = useSyncExternalStore(subscribeResize, previewWidth, () => PREVIEW_WIDTH);
  const template = getEditorTemplate(templateId);
  const [justToggled, setJustToggled] = useState(false);
  const { stats, setStats } = useTemplateStats();
  const favorites = useTemplateFavorites((id, delta) => setStats((current) => bumpLikes(current, id, delta)));

  useEffect(() => {
    void recordTemplateStat(templateId, "view").then((next) => {
      if (next) setStats((current) => ({ ...current, [templateId]: next }));
    });
  }, [templateId, setStats]);

  if (!template) return null;
  const stat = stats[template.id] ?? EMPTY_STATS;
  const liked = favorites.favorites.includes(template.id);
  const features = templateFeatures(template);
  const related = relatedTemplates(template);

  return (
    <div className="min-h-screen bg-surface-subtle">
      <HomeHeader />

      <main className="mx-auto max-w-7xl px-4 pt-8 pb-20 lg:px-6">
        <nav aria-label="Đường dẫn" className="mb-6 flex items-center gap-1 text-[13px] leading-5 text-ink-3">
          <Link href="/templates" className="text-ink-3! hover:text-link!">
            Mẫu thiệp
          </Link>
          <ChevronRight size={14} aria-hidden />
          <span>{categoryLabel(template.category)}</span>
          <ChevronRight size={14} aria-hidden />
          <span className="truncate text-ink-2">{template.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col items-center gap-3 lg:sticky lg:top-28 lg:self-start">
            <ViewTransition name={templateMorphName(template.id)} share="template-morph" default="none">
              <div className="relative overflow-hidden rounded-[28px]">
                <TemplatePreview
                  template={template}
                  width={frameWidth}
                  height={Math.round((frameWidth * PREVIEW_HEIGHT) / PREVIEW_WIDTH)}
                  autoScroll
                  poster={template.thumbnail}
                />
                <div className="template-watermark" aria-hidden />
              </div>
            </ViewTransition>
            <Link href={`${templateDetailHref(template.id)}/preview`} target="_blank">
              <Button type="text" shape="round" icon={<Maximize2 size={15} />}>
                Xem toàn màn hình
              </Button>
            </Link>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <TierBadge template={template} className="border border-line" />
              {template.code && (
                <span className="text-[13px] font-medium leading-5 text-ink-3">Mã mẫu {template.code}</span>
              )}
            </div>
            <h1 className="mt-3 mb-0 text-[32px] font-semibold leading-[1.2] text-ink lg:text-[40px]">{template.name}</h1>
            {template.description && (
              <p className="mt-3 mb-0 max-w-2xl text-[15px] leading-6 text-ink-2">{template.description}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
              <span className="flex items-center gap-1.5">
                <Eye size={16} className="text-ink-3" />
                {formatCount(stat.views)} lượt xem
              </span>
              <span className="flex items-center gap-1.5">
                <WandSparkles size={16} className="text-ink-3" />
                {formatCount(stat.uses)} lượt dùng
              </span>
              <span className="flex items-center gap-1.5">
                <Heart size={16} className="text-ink-3" />
                {formatCount(stat.likes)} lượt thích
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={editorTemplateHref(template.id)}>
                <Button type="primary" shape="round" size="large">
                  Dùng mẫu này
                </Button>
              </Link>
              <Tooltip title={favorites.loggedIn === false ? "Đăng nhập để lưu mẫu" : undefined}>
                <Button
                  shape="round"
                  size="large"
                  aria-pressed={liked}
                  icon={<Heart size={16} className={liked ? `fill-primary text-primary ${justToggled ? "heart-pop" : ""}` : ""} />}
                  onClick={() => {
                    setJustToggled(true);
                    void favorites.toggle(template.id);
                  }}
                >
                  {liked ? "Đã lưu" : "Lưu mẫu"}
                </Button>
              </Tooltip>
            </div>

            {features.length > 0 && (
              <section className="mt-10">
                <h2 className="m-0 text-lg font-semibold text-ink">Có trong mẫu này</h2>
                <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
                  {features.map(({ key, icon: Icon, label }) => (
                    <li key={key} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-link">
                        <Icon size={17} />
                      </span>
                      <span className="text-sm font-medium text-ink">{label}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-10">
              <h2 className="m-0 text-lg font-semibold text-ink">Có thiệp chỉ với 3 bước</h2>
              <ol className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, text }, index) => (
                  <li key={title} className="rounded-2xl border border-line bg-white p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                        {index + 1}
                      </span>
                      <Icon size={16} className="text-link" />
                    </div>
                    <h3 className="mt-3 mb-1 text-[15px] font-semibold text-ink">{title}</h3>
                    <p className="m-0 text-[13px] leading-5 text-ink-3">{text}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 className="m-0 text-xl font-semibold text-ink">Mẫu liên quan</h2>
              <Link href="/templates" className="text-sm font-medium text-link!">
                Xem tất cả
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
              {related.map((item) => (
                <TemplateCard
                  key={item.id}
                  template={item}
                  stats={stats[item.id]}
                  liked={favorites.favorites.includes(item.id)}
                  onToggleLike={favorites.toggle}
                />
              ))}
            </div>
          </section>
        )}
      </main>
      <HomeFooter />
    </div>
  );
};
