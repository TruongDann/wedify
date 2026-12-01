import React from "react";
import { AlertCircle, Info } from "lucide-react";

interface CalloutProps {
  children: React.ReactNode;
  action?: React.ReactNode;
  tone?: "info" | "error";
  /** Thay icon mặc định (vd. ảnh minh hoạ) */
  media?: React.ReactNode;
  className?: string;
}

/** Khung thông tin nhỏ; `tone="error"` cho lỗi tải dữ liệu. */
export const Callout: React.FC<CalloutProps> = ({ children, action, tone = "info", media, className = "" }) => {
  const isError = tone === "error";
  const Icon = isError ? AlertCircle : Info;
  return (
    <div
      role={isError ? "alert" : undefined}
      className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
        isError ? "border-red-200 bg-red-50" : "border-primary/20 bg-primary-soft/60"
      } ${className}`}
    >
      <div className={`flex min-w-0 flex-1 gap-2.5 ${media ? "items-center" : "items-start"}`}>
        {media ?? <Icon size={16} className={`mt-0.5 shrink-0 ${isError ? "text-red-500" : "text-link"}`} />}
        <div className="text-[13px] leading-5 text-ink-2">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
