"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dropdown, Skeleton } from "antd";
import { Bell, CheckCheck, ChevronRight } from "lucide-react";
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  publishUnreadCount,
  subscribeUnreadCount,
  type AppNotification,
} from "../notifications";
import { Illustration } from "../ui";
import { NotificationItem } from "./NotificationItem";

/** Số thông báo hiện trong khung xổ xuống; xem hết ở /dashboard/activities */
const PREVIEW_COUNT = 6;
/** Hỏi lại số chưa đọc mỗi phút (chỉ khi tab đang hiển thị) và mỗi lần quay lại tab */
const POLL_MS = 60_000;

const iconButton =
  "relative flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-muted transition-colors";

/** Chuông trên thanh trên: số chưa đọc, khung xổ xuống với các thông báo mới nhất. */
export const NotificationBell: React.FC = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      fetchUnreadCount()
        .then((result) => !cancelled && setUnread(result.unreadCount))
        .catch(() => undefined);
    };
    refresh();
    const timer = window.setInterval(refresh, POLL_MS);
    window.addEventListener("focus", refresh);
    const unsubscribe = subscribeUnreadCount(setUnread);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      unsubscribe();
    };
  }, []);

  const load = () => {
    setFailed(false);
    fetchNotifications()
      .then((page) => {
        setItems(page.items.slice(0, PREVIEW_COUNT));
        setUnread(page.unreadCount);
      })
      .catch(() => setFailed(true));
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) load();
  };

  const openItem = (item: AppNotification) => {
    setOpen(false);
    if (!item.readAt) {
      const readAt = new Date().toISOString();
      setItems((list) => list?.map((n) => (n.id === item.id ? { ...n, readAt } : n)) ?? null);
      markNotificationRead(item.id)
        .then((result) => publishUnreadCount(result.unreadCount))
        .catch(() => undefined);
    }
    if (item.link) router.push(item.link);
  };

  const readAll = () => {
    const readAt = new Date().toISOString();
    setItems((list) => list?.map((n) => (n.readAt ? n : { ...n, readAt })) ?? null);
    setUnread(0);
    markAllNotificationsRead()
      .then((result) => publishUnreadCount(result.unreadCount))
      .catch(() => undefined);
  };

  const panel = (
    <div className="ml-3 flex max-h-[min(560px,calc(100dvh-88px))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_48px_-12px_rgba(24,24,27,0.24)]">
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2">
        <div className="text-sm font-semibold text-ink">Thông báo</div>
        {unread > 0 && (
          <button
            type="button"
            onClick={readAll}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-medium text-link hover:bg-primary-soft transition-colors"
          >
            <CheckCheck size={15} />
            Đánh dấu đã đọc
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5">
        {failed ? (
          <div className="px-3 py-6 text-center text-[13px] text-ink-3">
            Không tải được thông báo.{" "}
            <button type="button" onClick={load} className="font-semibold text-link hover:underline">
              Thử lại
            </button>
          </div>
        ) : items === null ? (
          <div className="px-3 py-2">
            <Skeleton active avatar={{ size: 36 }} paragraph={{ rows: 1 }} title={{ width: "70%" }} />
            <Skeleton active avatar={{ size: 36 }} paragraph={{ rows: 1 }} title={{ width: "60%" }} />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-6 text-center text-[13px] text-ink-3">
            <Illustration name="empty-notifications" size={72} />
            Bạn chưa có thông báo nào.
          </div>
        ) : (
          items.map((item) => <NotificationItem key={item.id} item={item} onOpen={openItem} />)
        )}
      </div>

      <Link
        href="/dashboard/activities"
        onClick={() => setOpen(false)}
        className="flex h-11 shrink-0 items-center justify-center gap-0.5 border-t border-line-subtle text-[13px] font-semibold text-link! hover:bg-surface-subtle transition-colors"
      >
        Xem tất cả hoạt động
        <ChevronRight size={15} />
      </Link>
    </div>
  );

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      // Điện thoại: chuông không nằm sát mép phải nên dịch khung vào trong màn hình thay vì tràn ra mép trái
      align={{ overflow: { adjustX: true, adjustY: false, shiftX: true } }}
      open={open}
      onOpenChange={onOpenChange}
      popupRender={() => panel}
    >
      <button
        type="button"
        aria-label={unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
        title="Thông báo"
        className={iconButton}
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10.5px] leading-none font-semibold text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
    </Dropdown>
  );
};
