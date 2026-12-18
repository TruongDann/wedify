"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Mails, Menu, MessageSquareHeart, SquarePen, type LucideIcon } from "lucide-react";
import { isNavItemActive } from "@/constants/appNav";
import { AppMenuDrawer } from "@/features/editor/components/AppMenuDrawer";

interface TabItem {
  label: string;
  icon: LucideIcon;
  href: string;
}

const TABS: TabItem[] = [
  { label: "Tổng quan", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Thiệp", icon: Mails, href: "/dashboard/invitations" },
  { label: "Tạo thiệp", icon: SquarePen, href: "/dashboard/templates" },
  { label: "Lời chúc", icon: MessageSquareHeart, href: "/dashboard/wishes" },
];

/**
 * Ô trong thanh: chưa chọn chỉ có icon (tròn 48px); đang chọn giãn thành viên thuốc màu chính có thêm chữ.
 * Chữ mở rộng bằng grid 0fr → 1fr để trượt mượt, không giật bề ngang.
 */
const TabContent: React.FC<{ icon: LucideIcon; label: string; active: boolean }> = ({ icon: Icon, label, active }) => (
  <span
    className={`flex h-12 items-center justify-center rounded-full transition-[background-color,padding,color] duration-300 ease-smooth ${
      active ? "bg-primary px-4 text-white" : "px-3 text-ink-3 group-hover:bg-surface-muted group-hover:text-ink"
    }`}
  >
    <Icon size={22} strokeWidth={active ? 2 : 1.7} className="shrink-0" />
    <span
      className={`grid transition-[grid-template-columns,opacity,margin] duration-300 ease-smooth ${
        active ? "ml-2 grid-cols-[1fr] opacity-100" : "ml-0 grid-cols-[0fr] opacity-0"
      }`}
    >
      <span className="overflow-hidden whitespace-nowrap text-sm font-semibold">{label}</span>
    </span>
  </span>
);

/** Thanh điều hướng nổi ở đáy màn hình cho dashboard khi thanh bên bị ẩn (< 1024px). */
export const DashboardBottomNav: React.FC = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Trang không có ô riêng (Quà tặng, Hồ sơ, Gói…) thì sáng ô "Menu"
  const menuActive = !TABS.some((tab) => isNavItemActive(tab.href, pathname));

  return (
    <>
      <nav
        aria-label="Điều hướng nhanh"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="pointer-events-auto mx-auto flex h-16 max-w-md items-center justify-between rounded-full border border-line bg-white/95 px-2 shadow-[0_12px_32px_-8px_rgba(31,32,64,0.28)] backdrop-blur">
          {TABS.map(({ label, icon, href }) => {
            const active = isNavItemActive(href, pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className="group flex shrink-0 rounded-full"
              >
                <TabContent icon={icon} label={label} active={active} />
              </Link>
            );
          })}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="group flex shrink-0 rounded-full"
          >
            <TabContent icon={Menu} label="Menu" active={menuActive} />
          </button>
        </div>
      </nav>
      <AppMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
};

export default DashboardBottomNav;
