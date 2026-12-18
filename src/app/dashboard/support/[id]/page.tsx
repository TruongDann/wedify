"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { App, Button, Input, Popconfirm, Skeleton, Tag } from "antd";
import { ChevronLeft, LifeBuoy, SendHorizontal } from "lucide-react";
import { errorText, formatDate, uploadPhoto, useDashboardQuery } from "@/features/dashboard/api";
import {
  closeSupportTicket,
  fetchSupportTicket,
  MAX_SUPPORT_IMAGES,
  replySupportTicket,
  SUPPORT_STATUS,
  SUPPORT_TOPIC,
  type SupportMessage,
} from "@/features/dashboard/support";
import { ImageAttachments, type PendingImage } from "@/features/dashboard/components/ImageAttachments";
import { Callout, Card, ErrorState } from "@/features/dashboard/ui";

/** Hỏi lại cuộc hội thoại khi quay lại tab, để thấy câu trả lời mới của đội hỗ trợ */
const useRefreshOnFocus = (refresh: () => void) => {
  const ref = useRef(refresh);
  useEffect(() => {
    ref.current = refresh;
  });
  useEffect(() => {
    const onFocus = () => ref.current();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);
};

const MessageBubble: React.FC<{ message: SupportMessage }> = ({ message }) => {
  const mine = !message.fromStaff;
  return (
    <div className={`flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
      {!mine && (
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary text-white">
          <LifeBuoy size={16} />
        </span>
      )}
      <div className={`flex max-w-[min(560px,85%)] flex-col ${mine ? "items-end" : "items-start"}`}>
        <div className="mb-1 text-xs text-ink-4">
          {mine ? "Bạn" : <span className="font-semibold text-ink-2">Đội hỗ trợ Wedify</span>} ·{" "}
          {formatDate(message.createdAt, true)}
        </div>
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-6 whitespace-pre-line break-words ${
            mine ? "rounded-tr-md bg-primary-soft text-ink" : "rounded-tl-md border border-line bg-white text-ink"
          }`}
        >
          {message.content}
        </div>
        {message.imageUrls && message.imageUrls.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {message.imageUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="Ảnh đính kèm" className="h-24 rounded-lg border border-line object-cover" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default function SupportTicketPage() {
  const { id } = useParams<{ id: string }>();
  const { message } = App.useApp();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<PendingImage[]>([]);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const { data: ticket, setData, loading, error, reload } = useDashboardQuery(() => fetchSupportTicket(id), [id]);
  useRefreshOnFocus(() => {
    if (!sending) fetchSupportTicket(id).then(setData).catch(() => undefined);
  });

  const send = async () => {
    if (!content.trim()) return;
    setSending(true);
    try {
      const imageUrls = await Promise.all(images.map((image) => uploadPhoto(image.file)));
      setData(await replySupportTicket(id, { content: content.trim(), imageUrls }));
      setContent("");
      images.forEach((image) => URL.revokeObjectURL(image.preview));
      setImages([]);
    } catch (err) {
      message.error(errorText(err, "Chưa gửi được tin nhắn, hãy thử lại"));
    } finally {
      setSending(false);
    }
  };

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

      <Card className="mt-4">
        <Input.TextArea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) void send();
          }}
          autoSize={{ minRows: 3, maxRows: 10 }}
          maxLength={5000}
          placeholder="Nhắn thêm cho đội hỗ trợ…"
          disabled={sending}
          variant="borderless"
          className="px-0!"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-3">
          <ImageAttachments value={images} onChange={setImages} max={MAX_SUPPORT_IMAGES} disabled={sending} />
          <Button
            type="primary"
            shape="round"
            icon={<SendHorizontal size={16} />}
            loading={sending}
            disabled={!content.trim()}
            onClick={send}
          >
            Gửi
          </Button>
        </div>
      </Card>
    </>
  );
}
