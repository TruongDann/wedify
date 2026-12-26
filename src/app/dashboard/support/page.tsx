"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input, Modal, Select, Skeleton, Tag } from "antd";
import { ChevronRight, MessagesSquare, Plus } from "lucide-react";
import {
  errorText,
  fetchInvitations,
  formatRelative,
  uploadPhoto,
  useDashboardQuery,
  type Invitation,
} from "@/features/dashboard/api";
import {
  createSupportTicket,
  fetchSupportTickets,
  MAX_SUPPORT_IMAGES,
  SUPPORT_STATUS,
  SUPPORT_TOPIC,
  type SupportStatus,
  type SupportTopic,
} from "@/features/dashboard/support";
import { ImageAttachments, type PendingImage } from "@/features/dashboard/components/ImageAttachments";
import { Card, EmptyState, ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";

type Filter = "ALL" | SupportStatus;

const TABS: { key: Filter; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  { key: "OPEN", label: "Chờ hỗ trợ" },
  { key: "ANSWERED", label: "Đã trả lời" },
  { key: "CLOSED", label: "Đã đóng" },
];

interface TicketForm {
  topic: SupportTopic;
  subject: string;
  invitationId?: string;
  content: string;
}

export default function SupportPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [images, setImages] = useState<PendingImage[]>([]);
  const [form] = Form.useForm<TicketForm>();

  const { data, loading, error, reload } = useDashboardQuery(fetchSupportTickets);
  const { data: invitations } = useDashboardQuery(() => fetchInvitations().catch(() => [] as Invitation[]));

  const tickets = useMemo(
    () => (data ?? []).filter((ticket) => filter === "ALL" || ticket.status === filter),
    [data, filter],
  );
  const waiting = (data ?? []).filter((ticket) => ticket.status === "OPEN").length;

  const close = () => {
    setOpen(false);
    images.forEach((image) => URL.revokeObjectURL(image.preview));
    setImages([]);
    form.resetFields();
  };

  const submit = async (values: TicketForm) => {
    setSending(true);
    try {
      const imageUrls = await Promise.all(images.map((image) => uploadPhoto(image.file)));
      const ticket = await createSupportTicket({
        topic: values.topic,
        subject: values.subject.trim(),
        invitationId: values.invitationId || undefined,
        content: values.content.trim(),
        imageUrls,
      });
      message.success("Đã gửi yêu cầu, đội hỗ trợ sẽ trả lời tại đây");
      close();
      router.push(`/dashboard/support/${ticket.id}`);
    } catch (err) {
      message.error(errorText(err, "Chưa gửi được yêu cầu, hãy thử lại"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Hỗ trợ"
        description="Gửi câu hỏi cho đội ngũ Wedify. Câu trả lời hiện ngay tại đây và báo qua chuông thông báo."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Tạo yêu cầu
          </Button>
        }
      />

      <PageTabs
        tabs={TABS.map((tab) => (tab.key === "OPEN" && waiting ? { ...tab, label: `${tab.label} (${waiting})` } : tab))}
        active={filter}
        onChange={setFilter}
      />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading && !data ? (
        <Card>
          <Skeleton active paragraph={{ rows: 2 }} />
          <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
      ) : tickets.length === 0 ? (
        <Card>
          <EmptyState
            illustration={filter === "ALL" ? "empty-support" : "empty-search"}
            title={filter === "ALL" ? "Bạn chưa có yêu cầu hỗ trợ nào" : "Không có yêu cầu nào ở mục này"}
            description="Gặp khó khi thiết kế, gửi thiệp hay thanh toán? Mô tả vấn đề, đính kèm ảnh chụp màn hình để được giúp nhanh hơn."
            action={
              filter === "ALL" && (
                <Button shape="round" onClick={() => setOpen(true)}>
                  Tạo yêu cầu
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <Card className="px-2! py-2! sm:px-3!">
          <div className="divide-y divide-line-subtle">
            {tickets.map((ticket) => {
              const status = SUPPORT_STATUS[ticket.status];
              return (
                <Link
                  key={ticket.id}
                  href={`/dashboard/support/${ticket.id}`}
                  className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-ink! transition-colors hover:bg-surface-subtle"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      <span className="min-w-0 flex-1 text-sm leading-5 font-semibold text-ink">{ticket.subject}</span>
                      <Tag color={status.color} className="m-0! shrink-0 rounded-full!">
                        {status.label}
                      </Tag>
                    </span>
                    {ticket.lastMessage && (
                      <span className="mt-1 line-clamp-1 block text-[13px] leading-5 text-ink-3">
                        {ticket.lastMessage.fromStaff && <span className="font-semibold text-ink-2">Wedify: </span>}
                        {ticket.lastMessage.content}
                      </span>
                    )}
                    <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-4">
                      <span>{SUPPORT_TOPIC[ticket.topic]}</span>
                      {ticket.invitation && <span>· {ticket.invitation.title}</span>}
                      <span className="inline-flex items-center gap-1">
                        · <MessagesSquare size={12} /> {ticket._count.messages}
                      </span>
                      <span>· {formatRelative(ticket.lastMessageAt)}</span>
                    </span>
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-ink-4" />
                </Link>
              );
            })}
          </div>
        </Card>
      )}

      <Modal title="Tạo yêu cầu hỗ trợ" open={open} onCancel={close} footer={null} destroyOnHidden={false}>
        <Form<TicketForm>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{ topic: "EDITOR" }}
          onFinish={submit}
          className="mt-4"
          disabled={sending}
        >
          <Form.Item label="Chủ đề" name="topic">
            <Select<SupportTopic>
              options={(Object.keys(SUPPORT_TOPIC) as SupportTopic[]).map((key) => ({
                value: key,
                label: SUPPORT_TOPIC[key],
              }))}
            />
          </Form.Item>
          <Form.Item
            label="Tiêu đề"
            name="subject"
            rules={[
              { required: true, whitespace: true, message: "Hãy đặt tiêu đề ngắn cho vấn đề" },
              { min: 3, message: "Tiêu đề quá ngắn" },
            ]}
          >
            <Input maxLength={200} placeholder="Ví dụ: Đã chuyển khoản nhưng gói chưa kích hoạt" />
          </Form.Item>
          <Form.Item label="Thiệp liên quan (tuỳ chọn)" name="invitationId">
            <Select
              allowClear
              placeholder="Chọn thiệp đang gặp vấn đề"
              options={(invitations ?? []).map((item) => ({ value: item.id, label: item.title }))}
              notFoundContent="Bạn chưa có thiệp nào"
            />
          </Form.Item>
          <Form.Item
            label="Nội dung"
            name="content"
            rules={[{ required: true, whitespace: true, message: "Hãy mô tả vấn đề bạn gặp" }]}
          >
            <Input.TextArea
              rows={5}
              showCount
              maxLength={5000}
              placeholder="Bạn đang làm gì thì gặp vấn đề, thấy thông báo gì?"
            />
          </Form.Item>
          <Form.Item label="Ảnh chụp màn hình (tuỳ chọn)">
            <ImageAttachments value={images} onChange={setImages} max={MAX_SUPPORT_IMAGES} disabled={sending} />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={close} disabled={false}>
              Huỷ
            </Button>
            <Button type="primary" htmlType="submit" loading={sending}>
              Gửi yêu cầu
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}
