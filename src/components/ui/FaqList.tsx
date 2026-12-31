import React from "react";
import { ChevronDown } from "lucide-react";
import { JsonLd } from "@/features/seo/JsonLd";
import { faqSchema } from "@/features/seo/schema";

export interface FaqItem {
  q: string;
  a: string;
}

/** Câu hỏi thường gặp: mở một câu thì câu kia tự gập (`name`). Câu trả lời luôn có trong HTML, kèm dữ liệu có cấu trúc. */
export const FaqList: React.FC<{ items: FaqItem[]; name?: string }> = ({ items, name = "faq" }) => (
  <div className="flex flex-col gap-3">
    <JsonLd data={faqSchema(items)} />
    {items.map((item, i) => (
      <details key={item.q} name={name} open={i === 0} className="ui-accordion group rounded-2xl border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3.5 text-[15px] font-semibold leading-6 text-ink [&::-webkit-details-marker]:hidden">
          {item.q}
          <ChevronDown size={16} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-400 ease-spring group-open:rotate-180" />
        </summary>
        <p className="m-0 px-4 pb-4 text-sm leading-6 text-ink-2">{item.a}</p>
      </details>
    ))}
  </div>
);
