import React from "react";
import Link from "next/link";
import { Lightbulb } from "lucide-react";
import type { ContentBlock } from "./markdown";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Chữ trong một dòng: **đậm**, [liên kết](url). `muted` là chuỗi được làm mờ ở mọi chỗ xuất hiện
 * (vd. "đang cập nhật" ở văn bản pháp lý khi còn thiếu thông tin doanh nghiệp).
 */
export function Inline({ text, muted }: { text: string; muted?: string }) {
  const tokens = ["\\*\\*[^*]+\\*\\*", "\\[[^\\]]+\\]\\([^)]+\\)", ...(muted ? [escapeRegExp(muted)] : [])];
  const parts = text.split(new RegExp(`(${tokens.join("|")})`, "g"));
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
          return href.startsWith("/") || href.startsWith("#") ? (
            <Link key={i} href={href} className="font-medium text-link! hover:underline">
              {label}
            </Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noreferrer" className="font-medium text-link! hover:underline">
              {label}
            </a>
          );
        }
        if (muted && part === muted) {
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

function Block({ block, muted }: { block: ContentBlock; muted?: string }) {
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
          <Inline text={block.text} muted={muted} />
        </p>
      );
    case "ul":
    case "ol": {
      const List = block.type === "ul" ? "ul" : "ol";
      return (
        <List
          className={`my-3 space-y-1.5 pl-5 text-[15px] leading-7 text-ink-2 marker:text-ink-4 ${
            block.type === "ul" ? "list-disc" : "list-decimal"
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Inline text={item} muted={muted} />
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
                      <Inline text={cell} muted={muted} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "image":
      return (
        <figure className="my-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.src}
            alt={block.alt}
            loading="lazy"
            className="mx-auto block h-auto max-w-full rounded-xl border border-line bg-surface-subtle"
          />
          {block.alt && <figcaption className="mt-2 text-center text-[13px] text-ink-3">{block.alt}</figcaption>}
        </figure>
      );
    case "tip":
      return (
        <div className="my-5 flex gap-3 rounded-xl bg-primary-soft px-4 py-3.5 text-[15px] leading-7 text-ink-2">
          <Lightbulb size={18} className="mt-1 shrink-0 text-link" />
          <div>
            <Inline text={block.text} muted={muted} />
          </div>
        </div>
      );
  }
}

/** Hiện các khối nội dung đã tách bằng `parseMarkdown` */
export function MarkdownBlocks({ blocks, muted }: { blocks: ContentBlock[]; muted?: string }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} muted={muted} />
      ))}
    </>
  );
}
