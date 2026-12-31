"use client";

import React from "react";
import { formatRelative } from "../api";
import { NOTIFICATION_TYPE, type AppNotification } from "../notifications";

interface NotificationItemProps {
  item: AppNotification;
  /** Tên thiệp liên quan, hiện cạnh thời gian */
  invitationTitle?: string;
  onOpen: (item: AppNotification) => void;
}

/** Một dòng thông báo: icon theo loại, tiêu đề, nội dung (tối đa 2 dòng), thời gian; chấm màu khi chưa đọc. */
export const NotificationItem: React.FC<NotificationItemProps> = ({ item, invitationTitle, onOpen }) => {
  const meta = NOTIFICATION_TYPE[item.type];
  const Icon = meta.icon;
  const unread = !item.readAt;

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-subtle ${
        unread ? "bg-surface-subtle/60" : ""
      }`}
    >
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${meta.tone}`}>
        <Icon size={17} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm leading-5 ${unread ? "font-semibold text-ink" : "font-medium text-ink-2"}`}>
          {item.title}
        </span>
        {item.body && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-5 text-ink-3">{item.body}</span>}
        <span className="mt-1 block truncate text-xs text-ink-4">
          {formatRelative(item.createdAt)}
          {invitationTitle && ` · ${invitationTitle}`}
        </span>
      </span>
      {unread && <span aria-label="Chưa đọc" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
    </button>
  );
};
