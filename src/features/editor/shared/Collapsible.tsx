"use client";

import React, { useEffect, useState } from "react";

interface CollapsibleProps {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Nội dung mở/gập có chuyển động: chiều cao co giãn mượt (grid-template-rows 0fr ↔ 1fr)
 * kèm mờ dần, cùng kiểu với thanh "Thay ảnh nhanh". Gập lại xong mới gỡ nội dung khỏi DOM
 * để không giữ form ẩn và không cho Tab vào.
 */
export const Collapsible: React.FC<CollapsibleProps> = ({ open, children, className }) => {
  // Giữ nội dung trong lúc chạy hiệu ứng gập, gỡ khi đã gập xong
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const [expanded, setExpanded] = useState(open);

  useEffect(() => {
    // Đợi một khung hình để trình duyệt vẽ trạng thái 0fr trước khi mở
    const frame = requestAnimationFrame(() => setExpanded(open));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <div
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-smooth motion-reduce:transition-none ${
        expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      } ${className ?? ""}`}
      inert={!open}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && !open) setMounted(false);
      }}
    >
      <div className="min-h-0 overflow-hidden">{mounted && children}</div>
    </div>
  );
};

export default Collapsible;
