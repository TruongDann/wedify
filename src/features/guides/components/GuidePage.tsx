import React from "react";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { CalendarClock, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import type { ContentBlock } from "@/features/content/markdown";
import { MarkdownBlocks } from "@/features/content/MarkdownBlocks";
import { findGuideGroup, GUIDE_GROUPS, guideHref, GUIDES, neighbourGuides, type Guide } from "../guides";
import { formatGuideDate, GuideHelpCard } from "./GuideParts";
import { SiteShell } from "@/features/home/components/SiteShell";

/** Trang một bài hướng dẫn: danh sách bài theo nhóm bên trái (máy tính), nội dung, bài trước / sau */
export function GuidePage({ guide, blocks }: { guide: Guide; blocks: ContentBlock[] }) {
  const group = findGuideGroup(guide.group);
  const { prev, next } = neighbourGuides(guide.slug);
  const sections = blocks.filter((b): b is Extract<ContentBlock, { id: string }> => b.type === "h2");

  return (
    <SiteShell>
      <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-8 pb-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-12">
        <nav aria-label="Bài hướng dẫn" className="hidden min-w-0 lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="flex flex-col gap-6">
            {GUIDE_GROUPS.map((g) => (
              <div key={g.key}>
                <div className="mb-3 text-[13px] font-semibold text-ink-2">{g.title}</div>
                <ul className="m-0 flex flex-col gap-1 p-0">
                  {GUIDES.filter((item) => item.group === g.key).map((item) => {
                    const active = item.slug === guide.slug;
                    return (
                      <li key={item.slug} className="list-none">
                        <Link
                          href={guideHref(item.slug)}
                          aria-current={active ? "page" : undefined}
                          className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                            active ? "bg-primary-soft font-semibold text-link!" : "text-ink-2! hover:bg-surface-muted"
                          }`}
                        >
                          {item.navTitle ?? item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="min-w-0">
          <Link
            href="/guides"
            className="mb-4 inline-flex items-center gap-1 text-[13px] font-semibold text-ink-2! hover:text-link!"
          >
            <ChevronLeft size={15} />
            Tất cả hướng dẫn
          </Link>

          <article className="rounded-2xl border border-line bg-white px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
            <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-link">{group.title}</div>
            <h1 className="mt-2 mb-0 text-[28px] font-semibold leading-tight text-ink lg:text-[34px]">{guide.title}</h1>
            <p className="mt-3 mb-0 text-[15px] leading-6 text-ink-2">{guide.summary}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-3">
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {guide.minutes} phút đọc
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarClock size={14} />
                Cập nhật ngày {formatGuideDate(guide.updatedAt)}
              </span>
            </div>

            {sections.length >= 3 && (
              <div className="mt-6 rounded-xl bg-surface-subtle px-4 py-3">
                <div className="text-[13px] font-semibold text-ink-2">Trong bài này</div>
                <ul className="mt-2 mb-0 grid gap-x-6 gap-y-1 p-0 text-sm sm:grid-cols-2">
                  {sections.map((s) => (
                    <li key={s.id} className="list-none">
                      <a href={`#${s.id}`} className="text-ink-2! transition-colors hover:text-link!">
                        {s.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6">
              <MarkdownBlocks blocks={blocks} />
            </div>
          </article>

          {(prev || next) && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={guideHref(prev.slug)}
                  className="group flex flex-col rounded-2xl border border-line bg-white px-5 py-4 transition-colors hover:border-primary"
                >
                  <span className="flex items-center gap-1 text-xs text-ink-3">
                    <ChevronLeft size={14} /> Bài trước
                  </span>
                  <span className="mt-1 text-[15px] font-semibold leading-6 text-ink group-hover:text-link">{prev.title}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next && (
                <Link
                  href={guideHref(next.slug)}
                  className="group flex flex-col rounded-2xl border border-line bg-white px-5 py-4 text-right transition-colors hover:border-primary"
                >
                  <span className="flex items-center justify-end gap-1 text-xs text-ink-3">
                    Bài tiếp theo <ChevronRight size={14} />
                  </span>
                  <span className="mt-1 text-[15px] font-semibold leading-6 text-ink group-hover:text-link">{next.title}</span>
                </Link>
              )}
            </div>
          )}

          <GuideHelpCard className="mt-6" />
        </div>
      </main>
    </SiteShell>
  );
}
