"use client";

import { useState } from "react";
import Link from "next/link";
import { Pagination, Skeleton } from "antd";
import { ChevronRight, MessagesSquare } from "lucide-react";
import { formatNumber, formatRelative } from "@/features/dashboard/api";
import { SUPPORT_STATUS, SUPPORT_TOPIC, type SupportStatus } from "@/features/dashboard/support";
import { Card, EmptyState, ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { useAdminList, type AdminTicketSummary } from "@/features/admin/api";
import { StatusTag } from "@/features/admin/components/cells";

type View = SupportStatus | "";

const VIEWS: { key: View; label: string }[] = [
  { key: "OPEN", label: "Chờ hỗ trợ" },
  { key: "ANSWERED", label: "Đã trả lời" },
  { key: "CLOSED", label: "Đã đóng" },
  { key: "", label: "Tất cả" },
];

export default function AdminSupportPage() {
  const [view, setView] = useState<View>("OPEN");
  const { data, items, loading, error, reload, pagination } = useAdminList<
    AdminTicketSummary,
    { counts: Partial<Record<SupportStatus, number>> }
  >("/admin/support/tickets", { status: view });
  const waiting = data?.counts.OPEN ?? 0;

  return (
    <>
      <PageHeader title="Yêu cầu hỗ trợ" description="Câu hỏi khách gửi. Khách nhận câu trả lời ngay trong dashboard và qua chuông thông báo." />

      <PageTabs<View>
        tabs={VIEWS.map((item) => (item.key === "OPEN" && waiting ? { ...item, label: `${item.label} (${formatNumber(waiting)})` } : item))}
        active={view}
        onChange={setView}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && !data ? (
        <Card>
          <Skeleton active paragraph={{ rows: 2 }} />
          <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
      ) : items.length === 0 ? (
        !error && (
          <Card>
            <EmptyState
              illustration="empty-support"
              title={view === "OPEN" ? "Đã trả lời hết yêu cầu" : "Không có yêu cầu nào ở mục này"}
              description="Yêu cầu khách gửi từ trang Hỗ trợ sẽ hiện ở đây."
            />
          </Card>
        )
      ) : (
        <Card className="px-2! py-2! sm:px-3!">
          <div className={`divide-y divide-line-subtle transition-opacity ${loading ? "opacity-60" : ""}`}>
            {items.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/admin/support/${ticket.id}`}
                className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-ink! transition-colors hover:bg-surface-subtle"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-start gap-2">
                    <span className="min-w-0 flex-1 text-sm leading-5 font-semibold break-words text-ink">{ticket.subject}</span>
                    <StatusTag status={SUPPORT_STATUS[ticket.status]} />
                  </span>
                  {ticket.lastMessage && (
                    <span className="mt-1 line-clamp-1 block text-[13px] leading-5 text-ink-3">
                      {ticket.lastMessage.fromStaff && <span className="font-semibold text-ink-2">Wedify: </span>}
                      {ticket.lastMessage.content}
                    </span>
                  )}
                  <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-4">
                    <span className="text-ink-3">{ticket.user.name || ticket.user.email}</span>
                    <span>· {SUPPORT_TOPIC[ticket.topic]}</span>
                    <span className="inline-flex items-center gap-1">
                      · <MessagesSquare size={12} /> {ticket._count.messages}
                    </span>
                    <span>· {formatRelative(ticket.lastMessageAt)}</span>
                  </span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-ink-4" />
              </Link>
            ))}
          </div>
        </Card>
      )}
      <Pagination {...pagination} className="mt-4!" align="end" />
    </>
  );
}
