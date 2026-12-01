import React from "react";
import { Skeleton } from "antd";

export interface StatItem {
  label: string;
  value: React.ReactNode;
}

/** Hàng số liệu không đóng khung, kẻ một đường dưới cả hàng. */
export const StatRow: React.FC<{ items: StatItem[]; loading?: boolean }> = ({ items, loading }) => (
  <div className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 border-b border-line pb-5 md:grid-cols-4">
    {items.map((item) => (
      <div key={item.label} className="min-w-0">
        <div className="text-[13px] leading-5 text-ink-3">{item.label}</div>
        <div className="mt-1 truncate text-2xl font-semibold leading-8 text-ink tabular-nums">
          {loading ? <Skeleton.Button active size="small" className="w-16! min-w-0!" /> : item.value}
        </div>
      </div>
    ))}
  </div>
);
