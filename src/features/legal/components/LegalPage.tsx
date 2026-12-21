"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { userAuth } from "@/lib/auth";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter } from "@/features/home/components/HomeSections";
import type { ContentBlock } from "@/features/content/markdown";
import { MarkdownBlocks } from "@/features/content/MarkdownBlocks";
import { MISSING_COMPANY_VALUE } from "../company";
import { LEGAL_LINKS, legalHref } from "../links";

interface LegalPageProps {
  slug: string;
  title: string;
  summary: string;
  updatedAt: string;
  blocks: ContentBlock[];
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

/** Trang văn bản pháp lý: menu các văn bản bên trái (hàng cuộn ngang trên điện thoại), nội dung bên phải */
export function LegalPage({ slug, title, summary, updatedAt, blocks }: LegalPageProps) {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    void userAuth.hydrateSession().then(() => setIsLoggedIn(Boolean(userAuth.getAccess())));
  }, []);

  // Điện thoại: menu là hàng cuộn ngang, đưa văn bản đang xem vào tầm nhìn
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [slug]);

  const sections = blocks.filter((b): b is Extract<ContentBlock, { id: string }> => b.type === "h2");

  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      <HomeHeader isLoggedIn={isLoggedIn} onSearch={(q) => router.push(`/templates${q ? `?q=${encodeURIComponent(q)}` : ""}`)} />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 pt-8 pb-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-12">
        <nav aria-label="Văn bản pháp lý" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="mb-3 hidden text-[13px] font-semibold text-ink-2 lg:block">Pháp lý</div>
          <ul className="m-0 flex gap-2 overflow-x-auto p-0 pb-1 scrollbar-hide lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {LEGAL_LINKS.map((item) => {
              const active = item.slug === slug;
              return (
                <li key={item.slug} className="shrink-0 list-none">
                  <Link
                    ref={active ? activeRef : undefined}
                    href={legalHref(item.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-full border px-3.5 py-1.5 text-sm transition-colors lg:rounded-xl lg:border-0 lg:px-3 lg:py-2 ${
                      active
                        ? "border-primary bg-primary-soft font-semibold text-link!"
                        : "border-line-strong bg-white text-ink-2! hover:bg-surface-muted lg:bg-transparent"
                    }`}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <article className="min-w-0 rounded-2xl border border-line bg-white px-5 py-7 sm:px-8 lg:px-12 lg:py-10">
          <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-link">Pháp lý</div>
          <h1 className="mt-2 mb-0 text-[28px] font-semibold leading-tight text-ink lg:text-[34px]">{title}</h1>
          <p className="mt-3 mb-0 text-[15px] leading-6 text-ink-2">{summary}</p>
          <div className="mt-4 flex items-center gap-1.5 text-[13px] text-ink-3">
            <CalendarClock size={14} />
            Cập nhật ngày {formatDate(updatedAt)}
          </div>

          {sections.length >= 3 && (
            <div className="mt-6 rounded-xl bg-surface-subtle px-4 py-3">
              <div className="text-[13px] font-semibold text-ink-2">Nội dung</div>
              <ul className="mt-2 mb-0 grid gap-x-6 gap-y-1 p-0 text-sm sm:grid-cols-2">
                {sections.map((s, i) => (
                  <li key={s.id} className="list-none">
                    <a href={`#${s.id}`} className="text-ink-2! transition-colors hover:text-link!">
                      {/^\d+\./.test(s.text) ? s.text : `${i + 1}. ${s.text}`}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6">
            <MarkdownBlocks blocks={blocks} muted={MISSING_COMPANY_VALUE} />
          </div>
        </article>
      </main>

      <HomeFooter />
    </div>
  );
}
