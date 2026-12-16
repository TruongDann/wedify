"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { userAuth } from "@/lib/auth";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter } from "@/features/home/components/HomeSections";
import { MISSING_COMPANY_VALUE } from "../company";
import type { LegalBlock } from "../documents";
import { LEGAL_LINKS, legalHref } from "../links";

interface LegalPageProps {
  slug: string;
  title: string;
  summary: string;
  updatedAt: string;
  blocks: LegalBlock[];
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

/** Chữ trong một dòng: **đậm**, [liên kết](url), và làm mờ chỗ thông tin doanh nghiệp còn thiếu */
function Inline({ text }: { text: string }) {
  const parts = text.split(new RegExp(`(\\*\\*[^*]+\\*\\*|\\[[^\\]]+\\]\\([^)]+\\)|${MISSING_COMPANY_VALUE})`, "g"));
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link) {
          const [, label, href] = link;
          return href.startsWith("/") ? (
            <Link key={i} href={href} className="font-medium text-link! hover:underline">
              {label}
            </Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noreferrer" className="font-medium text-link! hover:underline">
              {label}
            </a>
          );
        }
        if (part === MISSING_COMPANY_VALUE) {
          return (
            <span key={i} className="text-ink-4 italic">
              {part}
            </span>
          );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={block.id} className="mt-10 mb-3 scroll-mt-24 text-lg font-semibold leading-7 text-ink">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 id={block.id} className="mt-6 mb-2 scroll-mt-24 text-[15px] font-semibold text-ink">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p className="my-3 text-[15px] leading-7 text-ink-2">
          <Inline text={block.text} />
        </p>
      );
    case "ul":
    case "ol": {
      const List = block.type === "ul" ? "ul" : "ol";
      return (
        <List className={`my-3 space-y-1.5 pl-5 text-[15px] leading-7 text-ink-2 marker:text-ink-4 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Inline text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "table": {
      const hasHead = block.head.some(Boolean);
      return (
        <div className="my-4 overflow-x-auto rounded-xl border border-line">
          <table className="w-full border-collapse text-left text-sm">
            {hasHead && (
              <thead className="bg-surface-subtle">
                <tr>
                  {block.head.map((cell, i) => (
                    <th key={i} className="px-4 py-2.5 text-[13px] font-semibold text-ink-2">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className={hasHead || r > 0 ? "border-t border-line" : undefined}>
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={`px-4 py-2.5 align-top leading-6 ${!hasHead && c === 0 ? "w-2/5 text-ink-3" : "text-ink-2"}`}
                    >
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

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

  const sections = blocks.filter((b): b is Extract<LegalBlock, { id: string }> => b.type === "h2");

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
            {blocks.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </div>
        </article>
      </main>

      <HomeFooter />
    </div>
  );
}
