import React from "react";
import type { LucideIcon } from "lucide-react";
import { Illustration, type IllustrationName } from "./Illustration";

interface EmptyStateProps {
  /** Ảnh minh hoạ 3D (ưu tiên); không có thì dùng icon trong ô tròn */
  illustration?: IllustrationName;
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Trạng thái trống: ảnh minh hoạ (hoặc icon), tiêu đề, mô tả và nút dẫn tới việc cần làm. */
export const EmptyState: React.FC<EmptyStateProps> = ({
  illustration,
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) => (
  <div className={`flex flex-col items-center px-4 py-10 text-center ${className}`}>
    {illustration ? (
      <Illustration name={illustration} size={112} />
    ) : (
      Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft">
          <Icon size={22} className="text-link" />
        </div>
      )
    )}
    <div className="mt-3.5 text-base font-semibold leading-6 text-ink">{title}</div>
    {description && <p className="mt-1 mb-0 max-w-sm text-[13px] leading-5 text-ink-3">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
