"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { App, Button, Popconfirm, Skeleton, Tag } from "antd";
import { ChevronLeft } from "lucide-react";
import { errorText, formatDate, useDashboardQuery } from "@/features/dashboard/api";
import {
  closeSupportTicket,
  fetchSupportTicket,
  replySupportTicket,
  SUPPORT_STATUS,
  SUPPORT_TOPIC,
} from "@/features/dashboard/support";
import { MessageBubble, SupportComposer, useRefreshOnFocus } from "@/features/dashboard/components/SupportThread";
import { Callout, Card, ErrorState } from "@/features/dashboard/ui";

export default function SupportTicketPage() {
  const { id } = useParams<{ id: string }>();
  const { message } = App.useApp();
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const { data: ticket, setData, loading, error, reload } = useDashboardQuery(() => fetchSupportTicket(id), [id]);
  useRefreshOnFocus(() => {
    if (!sending) fetchSupportTicket(id).then(setData).catch(() => undefined);
  });

  const closeTicket = async () => {
    setClosing(true);
    try {
      setData(await closeSupportTicket(id));
      message.success("Đã đóng yêu cầu");
    } catch (err) {
      message.error(errorText(err));
    } finally {
      setClosing(false);
    }
  };

  const back = (
    <Link
      href="/dashboard/support"
      className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-ink-3! hover:text-ink! transition-colors"
    >
      <ChevronLeft size={16} />
      Tất cả yêu cầu
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  }

  if (loading && !ticket) {
    return (
      <>
        {back}
        <Skeleton active title={{ width: "60%" }} paragraph={{ rows: 1 }} />
        <Card className="mt-6">
          <Skeleton active avatar paragraph={{ rows: 2 }} />
        </Card>
      </>
    );
  }

  if (!ticket) return null;
  const status = SUPPORT_STATUS[ticket.status];

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 text-[22px] leading-tight font-semibold break-words text-ink lg:text-[28px]">
            {ticket.subject}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-3">
            <Tag color={status.color} className="m-0! rounded-full!">
              {status.label}
            </Tag>
            <span>{SUPPORT_TOPIC[ticket.topic]}</span>
            {ticket.invitation && (
              <>
                <span>·</span>
                <Link href={`/dashboard/invitations/${ticket.invitation.id}`} className="text-link!">
                  {ticket.invitation.title}
                </Link>
              </>
            )}
            <span>· Gửi {formatDate(ticket.createdAt, true)}</span>
          </div>
        </div>
        {ticket.status !== "CLOSED" && (
          <Popconfirm
            title="Đóng yêu cầu này?"
            description="Bạn vẫn nhắn tiếp được, yêu cầu sẽ mở lại."
            okText="Đóng yêu cầu"
            cancelText="Huỷ"
            onConfirm={closeTicket}
          >
            <Button shape="round" loading={closing} className="self-start">
              Đã xong, đóng yêu cầu
            </Button>
          </Popconfirm>
        )}
      </div>

      <Card>
        <div className="flex flex-col gap-5">
          {ticket.messages.map((item) => (
            <MessageBubble key={item.id} message={item} />
          ))}
          {ticket.status === "OPEN" && (
            <p className="m-0 text-center text-[13px] text-ink-4">
              Đội hỗ trợ sẽ trả lời tại đây và báo cho bạn qua chuông thông báo.
            </p>
          )}
        </div>
      </Card>

      {ticket.status === "CLOSED" && (
        <Callout className="mt-4">Yêu cầu đã đóng. Nếu vẫn cần giúp, cứ nhắn tiếp bên dưới, yêu cầu sẽ được mở lại.</Callout>
      )}

      <SupportComposer
        placeholder="Nhắn thêm cho đội hỗ trợ…"
        onSend={async (input) => setData(await replySupportTicket(id, input))}
        onBusy={setSending}
      />
    </>
  );
}
