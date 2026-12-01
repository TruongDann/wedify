import React from "react";
import type { LucideIcon } from "lucide-react";
import { formatNumber } from "../api";

interface UsageMeterProps {
  icon?: LucideIcon;
  label: string;
  used: number;
  /** Giới hạn; 0 hoặc không có = không giới hạn */
  limit?: number | null;
}

/** Nhãn + số đã dùng / giới hạn + thanh tiến độ mảnh. */
export const UsageMeter: React.FC<UsageMeterProps> = ({ icon: Icon, label, used, limit }) => {
  const max = limit && limit > 0 ? limit : null;
  const percent = max ? Math.min(100, (used / max) * 100) : 0;
  // Màu trạng thái: gần chạm (80%) và đã chạm giới hạn
  const tone = percent >= 100 ? "bg-red-500" : percent >= 80 ? "bg-amber-500" : "bg-primary";

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-[13px] leading-5 text-ink-2">
          {Icon && <Icon size={14} className="shrink-0 text-ink-3" />}
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 text-[13px] tabular-nums text-ink-3">
          <span className="text-[15px] font-semibold text-ink">{formatNumber(used)}</span>
          {max ? ` / ${formatNumber(max)}` : " / Không giới hạn"}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${tone} transition-[width] duration-500`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
};
