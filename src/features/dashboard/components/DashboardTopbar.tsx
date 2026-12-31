"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input, Modal, Tooltip, type InputRef } from "antd";
import { ChevronDown, CornerDownLeft, Gem, LayoutDashboard, Search } from "lucide-react";
import { UserMenu } from "@/features/editor/components/UserMenu";
import { USER_AREA, type DashboardArea } from "../area";
import { useDashboardSession } from "../session";
import { NotificationBell } from "./NotificationBell";

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-muted transition-colors";

/** Nút viên thuốc cạnh chuông: "Nâng cấp" ở dashboard, "Dashboard" ở khu quản trị */
const pillLink =
  "flex h-9 w-9 items-center justify-center gap-1.5 rounded-full bg-primary-soft text-[13px] font-semibold text-link! hover:bg-surface-muted transition-colors sm:w-auto sm:px-3.5";

/** Ô tìm kiếm (Ctrl K) mở hộp chuyển nhanh tới mọi trang có trong menu của khu đang mở. */
const QuickSearch: React.FC<{ area: DashboardArea }> = ({ area }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<InputRef>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("vi");
    return area.sections
      .flatMap((section) =>
        section.items.flatMap((item) => (item.href ? [{ ...item, href: item.href, section: section.title }] : [])),
      )
      .filter((item) => !q || `${item.label} ${item.section}`.toLocaleLowerCase("vi").includes(q));
  }, [query, area]);

  const go = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-80 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm text-ink-4 hover:border-line-strong transition-colors md:flex"
      >
        <Search size={16} className="text-ink-3" />
        <span className="flex-1 text-left">Tìm kiếm</span>
        <kbd className="rounded-md border border-line bg-surface-subtle px-1.5 font-sans text-[11px] leading-5 text-ink-3">
          Ctrl K
        </kbd>
      </button>
      <Tooltip title="Tìm kiếm (Ctrl+K)">
        <button type="button" aria-label="Tìm kiếm" className={`${iconButton} md:hidden`} onClick={() => setOpen(true)}>
          <Search size={18} />
        </button>
      </Tooltip>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        afterOpenChange={(visible) => visible && inputRef.current?.focus()}
        footer={null}
        closable={false}
        width={520}
        styles={{ body: { padding: 0 } }}
        destroyOnHidden
      >
        <Input
          ref={inputRef}
          autoFocus
          variant="borderless"
          size="large"
          prefix={<Search size={18} className="mr-1 text-ink-3" />}
          placeholder={area.searchPlaceholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setCursor((c) => Math.min(results.length - 1, c + 1));
            if (e.key === "ArrowUp") setCursor((c) => Math.max(0, c - 1));
            if (e.key === "Enter" && results[cursor]) go(results[cursor].href);
          }}
          className="border-b! border-line! px-1! py-2!"
        />
        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-3 py-6 text-center text-[13px] text-ink-3">Không tìm thấy trang phù hợp.</div>
          ) : (
            results.map(({ label, href, icon: Icon, section }, i) => (
              <button
                key={label}
                type="button"
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(href)}
                className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors ${
                  i === cursor ? "bg-surface-muted text-ink" : "text-ink-2"
                }`}
              >
                <Icon size={16} className="text-ink-3" />
                <span className="flex-1">{label}</span>
                <span className="text-xs text-ink-4">{section}</span>
                {i === cursor && <CornerDownLeft size={14} className="text-ink-3" />}
              </button>
            ))
          )}
        </div>
      </Modal>
    </>
  );
};

/**
 * Thanh trên của dashboard: tìm kiếm, nâng cấp, thông báo, tài khoản.
 * Dưới 1024px (thanh bên ẩn): logo bên trái, các nút gom về bên phải; menu đầy đủ nằm ở thanh đáy.
 */
export const DashboardTopbar: React.FC<{ area?: DashboardArea }> = ({ area = USER_AREA }) => {
  const { tier } = useDashboardSession();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line-subtle bg-white/90 px-3 backdrop-blur sm:h-16 sm:px-4 lg:gap-2 lg:border-0 lg:bg-surface-subtle/90 lg:px-8">
      <Link href={area.home} aria-label="Wedify – tổng quan" className="flex shrink-0 items-center lg:hidden">
        <Image
          src="/assets/images/brand/logo-web.png"
          alt="Wedify"
          width={96}
          height={26}
          style={{ objectFit: "contain" }}
          priority
        />
      </Link>

      {/* Màn rộng: ô tìm kiếm ở giữa. Màn hẹp: chỉ còn nút kính lúp, nằm cùng nhóm bên phải */}
      <div className="flex flex-1 justify-end md:justify-center">
        <QuickSearch area={area} />
      </div>

      {area.showsUpgrade ? (
        tier !== "PREMIUM" && (
          <Tooltip title="Nâng cấp gói">
            <Link href="/dashboard/plan" aria-label="Nâng cấp gói" className={pillLink}>
              <Gem size={16} />
              <span className="hidden sm:inline">Nâng cấp</span>
            </Link>
          </Tooltip>
        )
      ) : (
        <Tooltip title="Về dashboard của bạn">
          <Link href="/dashboard" aria-label="Về dashboard của bạn" className={pillLink}>
            <LayoutDashboard size={16} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </Tooltip>
      )}

      <NotificationBell />

      {/* Màn hẹp: chỉ avatar tròn cho gọn; màn rộng thêm mũi tên trong khung viền */}
      <UserMenu
        trigger={({ open, profile }) => (
          <button
            type="button"
            aria-label="Tài khoản"
            className="ml-0.5 flex items-center gap-1 rounded-full border border-line p-0.5 transition-colors hover:bg-surface-muted lg:ml-1 lg:pr-2"
          >
            {profile?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <Image
                src="/assets/images/brand/avatar.jpg"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
            )}
            <ChevronDown
              size={14}
              className={`hidden text-ink-3 transition-transform lg:block ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      />
    </header>
  );
};
