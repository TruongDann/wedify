"use client";

import React from "react";
import { SiteLink as Link } from "@/components/ui/SiteLink";
import { useIsLoggedIn } from "../hooks/useIsLoggedIn";

interface MemberLinkProps {
  /** Đích và chữ cho khách chưa đăng nhập, cũng là bản có trong HTML */
  href: string;
  children: React.ReactNode;
  /** Đích (và chữ, nếu khác) khi đã đăng nhập */
  memberHref: string;
  memberLabel?: string;
  className?: string;
}

/** Link đổi đích theo trạng thái đăng nhập, để phần còn lại của trang dựng sẵn ở server */
export const MemberLink: React.FC<MemberLinkProps> = ({ href, memberHref, memberLabel, className, children }) => {
  const isLoggedIn = useIsLoggedIn();
  return (
    <Link href={isLoggedIn ? memberHref : href} className={className}>
      {isLoggedIn && memberLabel ? memberLabel : children}
    </Link>
  );
};
