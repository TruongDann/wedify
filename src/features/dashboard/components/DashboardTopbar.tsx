"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dropdown, Input, Modal, Tooltip, type InputRef } from "antd";
import { Bell, CornerDownLeft, Gem, Menu, Search } from "lucide-react";
import { APP_NAV_SECTIONS } from "@/constants/appNav";
import { AppMenuDrawer } from "@/features/editor/components/AppMenuDrawer";
import { UserMenu } from "@/features/editor/components/UserMenu";
import { useDashboardSession } from "../session";
import { Illustration } from "../ui";

const iconButton =
  "flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-muted transition-colors";

/** Các mục tìm nhanh: mọi trang có trong menu */
const SEARCH_ITEMS = APP_NAV_SECTIONS.flatMap((section) =>
  section.items.filter((item) => item.href).map((item) => ({ ...item, section: section.title, href: item.href! })),
);

/** Ô tìm kiếm (Ctrl K) mở hộp chuyển nhanh tới các trang dashboard. */
const QuickSearch: React.FC = () => {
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
    return q
      ? SEARCH_ITEMS.filter((item) => `${item.label} ${item.section}`.toLocaleLowerCase("vi").includes(q))
      : SEARCH_ITEMS;
  }, [query]);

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
          placeholder="Tìm trang trong dashboard…"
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

/** Thanh trên của dashboard: menu (mobile), tìm kiếm, nâng cấp, thông báo, tài khoản. */
export const DashboardTopbar: React.FC = () => {
  const { tier } = useDashboardSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 bg-surface-subtle/90 px-4 backdrop-blur lg:px-8">
      <Tooltip title="Menu">
        <button type="button" aria-label="Mở menu" className={`${iconButton} lg:hidden`} onClick={() => setMenuOpen(true)}>
          <Menu size={18} />
        </button>
      </Tooltip>
      <AppMenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex flex-1 justify-center">
        <QuickSearch />
      </div>

      {tier !== "PREMIUM" && (
        <Link
          href="/dashboard/plan"
          className="flex h-9 items-center gap-1.5 rounded-full bg-primary-soft px-3.5 text-[13px] font-semibold text-link! hover:bg-surface-muted transition-colors"
        >
          <Gem size={15} />
          <span className="hidden sm:inline">Nâng cấp</span>
        </Link>
      )}

      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        popupRender={() => (
          <div className="w-72 rounded-2xl border border-line bg-white p-4 shadow-[0_20px_48px_-12px_rgba(24,24,27,0.24)]">
            <div className="text-sm font-semibold text-ink">Thông báo</div>
            <div className="flex flex-col items-center gap-2 py-4 text-center text-[13px] text-ink-3">
              <Illustration name="empty-notifications" size={72} />
              Bạn chưa có thông báo nào.
            </div>
          </div>
        )}
      >
        <button type="button" aria-label="Thông báo" title="Thông báo" className={iconButton}>
          <Bell size={18} />
        </button>
      </Dropdown>

      <UserMenu />
    </header>
  );
};
