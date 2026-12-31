"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { ChevronRight, Clock, Search } from "lucide-react";
import { SectionTitle } from "@/features/home/components/HomeSections";
import { EmptyState } from "@/features/dashboard/ui/EmptyState";
import { GUIDE_GROUPS, GUIDES, guideHref, type Guide } from "../guides";
import { GROUP_ICONS, GuideHelpCard } from "./GuideParts";
import { SiteShell } from "@/features/home/components/SiteShell";

/** Bỏ dấu, chữ thường để tìm không phân biệt dấu */
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

const GuideLink: React.FC<{ guide: Guide }> = ({ guide }) => (
  <li className="list-none">
    <Link
      href={guideHref(guide.slug)}
      className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-subtle"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold leading-6 text-ink group-hover:text-link">{guide.title}</div>
        <div className="mt-0.5 text-[13px] leading-5 text-ink-3">{guide.summary}</div>
      </div>
      <span className="mt-1 flex shrink-0 items-center gap-1 text-xs text-ink-3">
        <Clock size={12} />
        {guide.minutes} phút
      </span>
    </Link>
  </li>
);

/** Trang /guides: tìm bài và danh sách bài theo nhóm */
export function GuidesHome() {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  const results = useMemo(() => {
    const q = fold(deferred.trim());
    if (!q) return null;
    return GUIDES.filter((guide) => fold(`${guide.title} ${guide.summary} ${guide.body}`).includes(q));
  }, [deferred]);

  return (
    <SiteShell>
      <main className="mx-auto max-w-6xl px-4 pt-12 pb-20 lg:px-6 lg:pt-16">
        <SectionTitle
          as="h1"
          eyebrow="Hướng dẫn"
          title="Hướng dẫn sử dụng Wedify"
          description="Từ chọn mẫu, thiết kế, gửi thiệp tới nhận lời chúc và quà mừng: mỗi bài một việc, đọc trong vài phút."
        />

        <div className="mx-auto -mt-4 mb-10 max-w-xl">
          <label className="flex h-12 items-center gap-2.5 rounded-full border border-line-strong bg-white px-4 transition-colors focus-within:border-primary">
            <Search size={18} aria-hidden className="shrink-0 text-ink-3" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm bài hướng dẫn, vd. link riêng, rút tiền…"
              aria-label="Tìm bài hướng dẫn"
              className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-4"
            />
          </label>
        </div>

        {results ? (
          <section className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-3 sm:p-4">
            <div className="px-3 pt-1 pb-2 text-[13px] font-medium text-ink-3">{results.length} bài phù hợp</div>
            {results.length ? (
              <ul className="m-0 p-0">
                {results.map((guide) => (
                  <GuideLink key={guide.slug} guide={guide} />
                ))}
              </ul>
            ) : (
              <EmptyState
                illustration="empty-search"
                title="Không có bài nào phù hợp"
                description="Thử từ khoá khác, hoặc gửi yêu cầu hỗ trợ để được trả lời trực tiếp."
              />
            )}
          </section>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {GUIDE_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.key];
              const guides = GUIDES.filter((guide) => guide.group === group.key);
              return (
                <section key={group.key} className="rounded-2xl border border-line bg-white p-3 sm:p-4">
                  <div className="flex items-start gap-3 px-3 pt-1 pb-2">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-link">
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="m-0 text-base font-semibold leading-6 text-ink">{group.title}</h2>
                      <p className="mt-0.5 mb-0 text-[13px] leading-5 text-ink-3">{group.description}</p>
                    </div>
                  </div>
                  <ul className="m-0 p-0">
                    {guides.map((guide) => (
                      <GuideLink key={guide.slug} guide={guide} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            href="/templates"
            className="inline-flex items-center gap-1 text-sm font-semibold text-link! hover:underline"
          >
            Bắt đầu bằng một mẫu thiệp
            <ChevronRight size={16} />
          </Link>
        </div>

        <GuideHelpCard className="mx-auto mt-10 max-w-3xl" />
      </main>
    </SiteShell>
  );
}
