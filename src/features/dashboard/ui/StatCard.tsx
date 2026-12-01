import React from "react";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "antd";
import { Illustration, type IllustrationName } from "./Illustration";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  /** Thẻ nổi bật (vd. số dư) */
  highlight?: boolean;
  action?: React.ReactNode;
  loading?: boolean;
  /** Ảnh minh hoạ nhỏ ở góc phải */
  illustration?: IllustrationName;
}

/** Thẻ số liệu nhỏ có icon. */
export const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, hint, highlight, action, loading, illustration }) => (
  <div
    className={`relative overflow-hidden rounded-2xl border px-5 py-4.5 ${
      highlight ? "border-primary/20 bg-primary-soft" : "border-line bg-white"
    }`}
  >
    <div className="flex items-center gap-2 text-[13px] leading-5 text-ink-2">
      <Icon size={16} className={highlight ? "text-link" : "text-ink-3"} />
      {label}
    </div>
    <div className="mt-2 flex items-center justify-between gap-2">
      <div className="truncate text-2xl font-semibold leading-8 text-ink tabular-nums">
        {loading ? <Skeleton.Button active size="small" className="w-20! min-w-0!" /> : value}
      </div>
      {action}
    </div>
    {hint && <div className="mt-1 text-xs leading-4 text-ink-3">{hint}</div>}
    {illustration && <Illustration name={illustration} size={72} className="absolute right-3 bottom-1" />}
  </div>
);
