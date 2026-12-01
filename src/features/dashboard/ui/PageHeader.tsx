import React from "react";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Nút hành động bên phải */
  action?: React.ReactNode;
}

/** Tiêu đề trang dashboard: chữ lớn + dấu chấm màu chủ đạo, mô tả và nút hành động bên phải. */
export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action }) => (
  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="m-0 text-[28px] font-semibold leading-[1.15] text-ink lg:text-[40px]">
        {title}
        <span className="text-primary">.</span>
      </h1>
      {description && <p className="mt-2 mb-0 text-[15px] text-ink-2">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
  </div>
);
