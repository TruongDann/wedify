"use client";

import React, { useState } from "react";
import Link from "next/link";

/** Khu dùng antd, konva: mở trang giới thiệu mà tải sẵn cả các khu này thì điện thoại phải tải thêm hơn nửa MB */
const HEAVY = /^\/(admin|dashboard|editor|login|register|templates)(?=[/?#]|$)/;

/** Link trên trang công khai. Đích nhẹ thì tải trước như thường, đích nặng chỉ tải trước khi người xem chạm hoặc đưa chuột vào. */
export function SiteLink({ onPointerEnter, onTouchStart, onFocus, ...props }: React.ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  const heavy = HEAVY.test(String(props.href));

  return (
    <Link
      {...props}
      prefetch={heavy && !intent ? false : undefined}
      onPointerEnter={(event) => {
        setIntent(true);
        onPointerEnter?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
    />
  );
}
