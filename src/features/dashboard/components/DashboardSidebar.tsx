"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDown } from "lucide-react";
import { isNavItemActive } from "@/constants/appNav";
import { UserMenu, PLAN_LABEL } from "@/features/editor/components/UserMenu";
import { USER_AREA, type DashboardArea } from "../area";
import { displayName, useDashboardSession } from "../session";

const rowClass =
  "flex h-9 items-center gap-3 rounded-full px-3 text-[14.5px] transition-colors";

/** Thanh bên cố định của dashboard (màn hình ≥ 1024px). */
export const DashboardSidebar: React.FC<{ area?: DashboardArea }> = ({ area = USER_AREA }) => {
  const pathname = usePathname();
  const { me, tier } = useDashboardSession();

  return (
    <aside className="sticky top-0 hidden h-screen w-65 shrink-0 flex-col border-r border-line bg-white lg:flex">
      <Link href="/" className="flex h-16 shrink-0 items-center px-6">
        <Image
          src="/assets/images/brand/logo-web.png"
          alt="Wedify"
          width={106}
          height={28}
          style={{ objectFit: "contain" }}
          priority
        />
        {area.badge && (
          <span className="ml-2.5 rounded-full bg-primary-soft px-2 text-[11.5px] font-semibold leading-5 text-link">
            {area.badge}
          </span>
        )}
      </Link>

      <nav aria-label={area.navLabel} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {area.sections.map((section, i) => (
          <div key={section.title} className={i === 0 ? "mt-1" : "mt-4.5"}>
            <div className="mb-1.5 px-3 text-[11.5px] font-semibold uppercase leading-4 tracking-[0.08em] text-ink-3">
              {section.title}
            </div>
            <div className="flex flex-col gap-0.5">
              {section.items.map(({ label, icon: Icon, href }) => {
                if (!href) {
                  return (
                    <div
                      key={label}
                      aria-disabled="true"
                      title="Sắp có"
                      className={`${rowClass} cursor-not-allowed font-medium text-ink-4`}
                    >
                      <Icon size={18} strokeWidth={1.6} className="shrink-0" />
                      <span className="truncate">{label}</span>
                    </div>
                  );
                }
                const active = isNavItemActive(href, pathname);
                return (
                  <Link
                    key={label}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`${rowClass} ${
                      active
                        ? "bg-primary-soft font-semibold text-link!"
                        : "font-medium text-ink-2! hover:bg-surface-muted hover:text-ink!"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.6} className={`shrink-0 ${active ? "text-link" : "text-ink-3"}`} />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-line-subtle p-3">
        <UserMenu
          placement="topLeft"
          trigger={() => (
            <button
              type="button"
              aria-label="Tài khoản"
              className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left hover:bg-surface-muted transition-colors"
            >
              {me?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={me.avatarUrl} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
              ) : (
                <Image
                  src="/assets/images/brand/avatar.jpg"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold leading-5 text-ink">{displayName(me)}</span>
                <span className="block truncate text-xs leading-4 text-ink-3">{area.accountLabel ?? PLAN_LABEL[tier]}</span>
              </span>
              <ChevronsUpDown size={16} className="shrink-0 text-ink-3" />
            </button>
          )}
        />
      </div>
    </aside>
  );
};
