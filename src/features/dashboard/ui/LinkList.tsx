import React from "react";
import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

export interface LinkListItem {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Nội dung bên phải, trước mũi tên (vd. số đếm) */
  extra?: React.ReactNode;
  external?: boolean;
}

/** Danh sách hàng bấm được, ngăn bởi đường kẻ nhạt. */
export const LinkList: React.FC<{ items: LinkListItem[] }> = ({ items }) => (
  <div className="-mx-2 divide-y divide-line-subtle">
    {items.map(({ href, label, icon: Icon, extra, external }) => (
      <Link
        key={label}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="flex h-11 items-center gap-3 rounded-lg px-2 text-sm text-ink! hover:bg-surface-subtle transition-colors"
      >
        {Icon && <Icon size={16} className="shrink-0 text-ink-3" />}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {extra !== undefined && <span className="text-[15px] font-semibold text-ink tabular-nums">{extra}</span>}
        <ChevronRight size={16} className="shrink-0 text-ink-4" />
      </Link>
    ))}
  </div>
);
