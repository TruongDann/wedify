"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { App, Button, Skeleton } from "antd";
import { ChevronLeft } from "lucide-react";
import { api, errorText, formatDate, useDashboardQuery } from "@/features/dashboard/api";
import { SUPPORT_STATUS, SUPPORT_TOPIC, type SupportStatus } from "@/features/dashboard/support";
import { MessageBubble, SupportComposer, useRefreshOnFocus } from "@/features/dashboard/components/SupportThread";
import { Callout, Card, ErrorState } from "@/features/dashboard/ui";
import { send, type AdminTicket } from "@/features/admin/api";
import { StatusTag } from "@/features/admin/components/cells";

export default function AdminSupportTicketPage() {
  const { id } = useParams<{ id: string }>();
  const { message } = App.useApp();
  const [sending, setSending] = useState(false);
  const [changing, setChanging] = useState(false);
  const path = `/admin/support/tickets/${encodeURIComponent(id)}`;
  const fetchTicket = () => api<AdminTicket>(path);

  const { data: ticket, setData, error, reload } = useDashboardQuery(fetchTicket, [id]);
  useRefreshOnFocus(() => {
    if (!sending) fetchTicket().then(setData).catch(() => undefined);
  });

  const setStatus = async (status: SupportStatus, done: string) => {
    setChanging(true);
    try {
      setData(await send<AdminTicket>("PATCH", path, { status }));
      message.success(done);
    } catch (err) {
      message.error(errorText(err, "Chưa đổi được trạng thái, hãy thử lại"));
    } finally {
      setChanging(false);
    }
  };

  const back = (
    <Link
      href="/admin/support"
      className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-ink-3! transition-colors hover:text-ink!"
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

  if (!ticket) {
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

  const customer = ticket.user.name || ticket.user.email;

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 text-[22px] leading-tight font-semibold break-words text-ink lg:text-[28px]">{ticket.subject}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-3">
            <StatusTag status={SUPPORT_STATUS[ticket.status]} />
            <Link href={`/admin/users/${ticket.user.id}`} className="text-link!">
              {customer}
            </Link>
            <span>· {SUPPORT_TOPIC[ticket.topic]}</span>
            {ticket.invitation && <span>· Thiệp {ticket.invitation.title}</span>}
            <span>· Gửi {formatDate(ticket.createdAt, true)}</span>
          </div>
        </div>
        {ticket.status === "CLOSED" ? (
          <Button shape="round" loading={changing} className="self-start" onClick={() => setStatus("OPEN", "Đã mở lại yêu cầu")}>
            Mở lại
          </Button>
        ) : (
          <Button shape="round" loading={changing} className="self-start" onClick={() => setStatus("CLOSED", "Đã đóng yêu cầu")}>
            Đóng yêu cầu
          </Button>
        )}
      </div>

      <Card>
        <div className="flex flex-col gap-5">
          {ticket.messages.map((item) => (
            <MessageBubble key={item.id} message={item} asStaff customerName={customer} />
          ))}
        </div>
      </Card>

      {ticket.status === "CLOSED" && (
        <Callout className="mt-4">Yêu cầu đã đóng. Trả lời bên dưới sẽ mở lại và khách vẫn nhận được thông báo.</Callout>
      )}

      <SupportComposer
        placeholder={`Trả lời ${customer}…`}
        onSend={async (input) => setData(await send<AdminTicket>("POST", `${path}/messages`, input))}
        onBusy={setSending}
      />
    </>
  );
}
