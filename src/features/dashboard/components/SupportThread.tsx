"use client";

import React, { useEffect, useRef, useState } from "react";
import { App, Button, Input } from "antd";
import { LifeBuoy, SendHorizontal, UserRound } from "lucide-react";
import { errorText, formatDate, uploadPhoto } from "../api";
import { MAX_SUPPORT_IMAGES, type SupportMessage, type SupportMessageInput } from "../support";
import { Card } from "../ui";
import { ImageAttachments, type PendingImage } from "./ImageAttachments";

// Cuộc hội thoại hỗ trợ, dùng chung cho khách (/dashboard/support/[id]) và quản trị (/admin/support/[id])

/** Hỏi lại cuộc hội thoại khi quay lại tab, để thấy tin nhắn mới của bên kia */
export const useRefreshOnFocus = (refresh: () => void) => {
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

interface MessageBubbleProps {
  message: SupportMessage;
  /** Người đang xem là đội hỗ trợ: tin của đội nằm bên phải */
  asStaff?: boolean;
  /** Tên khách, hiện khi đội hỗ trợ xem */
  customerName?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, asStaff = false, customerName }) => {
  const mine = message.fromStaff === asStaff;
  const Icon = asStaff ? UserRound : LifeBuoy;
  return (
    <div className={`flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
      {!mine && (
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary text-white">
          <Icon size={16} />
        </span>
      )}
      <div className={`flex max-w-[min(560px,85%)] flex-col ${mine ? "items-end" : "items-start"}`}>
        <div className="mb-1 text-xs text-ink-4">
          {mine ? (
            asStaff ? "Đội hỗ trợ" : "Bạn"
          ) : (
            <span className="font-semibold text-ink-2">{asStaff ? customerName : "Đội hỗ trợ Wedify"}</span>
          )}{" "}
          · {formatDate(message.createdAt, true)}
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

interface SupportComposerProps {
  placeholder: string;
  /** Gửi tin; ném lỗi thì nội dung đang soạn được giữ lại */
  onSend: (input: SupportMessageInput) => Promise<unknown>;
  onBusy?: (busy: boolean) => void;
}

/** Ô soạn tin: chữ, ảnh đính kèm, Ctrl + Enter để gửi */
export const SupportComposer: React.FC<SupportComposerProps> = ({ placeholder, onSend, onBusy }) => {
  const { message } = App.useApp();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<PendingImage[]>([]);
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!content.trim() || sending) return;
    setSending(true);
    onBusy?.(true);
    try {
      const imageUrls = await Promise.all(images.map((image) => uploadPhoto(image.file)));
      await onSend({ content: content.trim(), imageUrls });
      setContent("");
      images.forEach((image) => URL.revokeObjectURL(image.preview));
      setImages([]);
    } catch (err) {
      message.error(errorText(err, "Chưa gửi được tin nhắn, hãy thử lại"));
    } finally {
      setSending(false);
      onBusy?.(false);
    }
  };

  return (
    <Card className="mt-4">
      <Input.TextArea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) void send();
        }}
        autoSize={{ minRows: 3, maxRows: 10 }}
        maxLength={5000}
        placeholder={placeholder}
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
  );
};
