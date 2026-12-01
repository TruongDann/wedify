import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface CardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Hành động ở góc phải tiêu đề, thường là `CardLink` */
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

/** Thẻ nền trắng, viền mảnh, không đổ bóng. */
export const Card: React.FC<CardProps> = ({ title, description, action, className = "", children }) => (
  <section className={`rounded-2xl border border-line bg-white px-5 py-4.5 ${className}`}>
    {(title || action) && (
      <div className={`flex items-start justify-between gap-3 ${children ? "mb-3.5" : ""}`}>
        <div className="min-w-0">
          {title && <h2 className="m-0 text-base font-semibold leading-6 text-ink">{title}</h2>}
          {description && <p className="mt-0.5 mb-0 text-[13px] leading-5 text-ink-3">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

/** Link hành động nhỏ ở góc thẻ ("Tất cả thiệp ›") */
export const CardLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <Link
    href={href}
    className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-link! hover:text-primary-dark! transition-colors"
  >
    {children}
    <ChevronRight size={14} />
  </Link>
);
