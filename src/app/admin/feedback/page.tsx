"use client";

import { useState } from "react";
import Link from "next/link";
import { App, Button, Form, Input, Modal, Pagination, Select, Skeleton } from "antd";
import { Eye, MessageSquareReply, Trash2 } from "lucide-react";
import { errorText, formatNumber, formatRelative } from "@/features/dashboard/api";
import {
  FEEDBACK_STATUS,
  FEEDBACK_TYPE,
  type FeedbackItem,
  type FeedbackStatus,
  type FeedbackType,
} from "@/features/dashboard/feedback";
import { Card, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, useAdminList, type AdminUserRef } from "@/features/admin/api";
import { RowMenu, StatusTag, useConfirmAction } from "@/features/admin/components/cells";

type AdminFeedback = FeedbackItem & { user: AdminUserRef };
type View = FeedbackStatus | "";

const VIEWS: { key: View; label: string }[] = [
  { key: "RECEIVED", label: "Mới" },
  { key: "REVIEWING", label: "Đang xem" },
  { key: "RESPONDED", label: "Đã phản hồi" },
  { key: "", label: "Tất cả" },
];

export default function AdminFeedbackPage() {
  const { message } = App.useApp();
  const confirm = useConfirmAction();
  const [view, setView] = useState<View>("RECEIVED");
  const [category, setCategory] = useState<FeedbackType | "">("");
  const [replying, setReplying] = useState<AdminFeedback | null>(null);
  const [saving, setSaving] = useState(false);
  const { data, items, loading, error, reload, pagination } = useAdminList<
    AdminFeedback,
    { counts: Partial<Record<FeedbackStatus, number>> }
  >("/admin/feedback", { status: view, category });

  const update = async (id: string, body: { status?: FeedbackStatus; adminReply?: string }, done: string) => {
    setSaving(true);
    try {
      await send("PATCH", `/admin/feedback/${id}`, body);
      message.success(done);
      setReplying(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const remove = (item: AdminFeedback) =>
    confirm({
      title: "Xoá góp ý này?",
      content: `Góp ý của ${item.user.email} bị xoá vĩnh viễn, khách cũng không còn thấy trong trang của họ.`,
      okText: "Xoá góp ý",
      danger: true,
      done: "Đã xoá góp ý",
      run: () => send("DELETE", `/admin/feedback/${item.id}`).then(reload),
    });

  return (
    <>
      <PageHeader title="Góp ý" description="Ý tưởng và báo lỗi khách gửi. Câu trả lời hiện ở trang Đóng góp ý kiến của họ." />

      <PageTabs<View>
        tabs={VIEWS.map((item) => {
          const count = item.key && item.key !== "RESPONDED" ? data?.counts[item.key] : 0;
          return count ? { ...item, label: `${item.label} (${formatNumber(count)})` } : item;
        })}
        active={view}
        onChange={setView}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar
        fields={[
          {
            label: "Loại góp ý",
            control: (
              <Select<FeedbackType | "">
                value={category}
                onChange={setCategory}
                className="w-full"
                options={[
                  { value: "", label: "Mọi loại" },
                  ...(Object.keys(FEEDBACK_TYPE) as FeedbackType[]).map((key) => ({ value: key, label: FEEDBACK_TYPE[key] })),
                ]}
              />
            ),
          },
        ]}
      />

      <Card>
        {loading && !data ? (
          <Skeleton active paragraph={{ rows: 4 }} title={false} />
        ) : items.length === 0 ? (
          !error && (
            <EmptyState
              illustration="empty-feedback"
              title={view === "RECEIVED" ? "Không có góp ý mới" : "Không có góp ý nào ở mục này"}
              description="Góp ý khách gửi từ dashboard sẽ hiện ở đây."
            />
          )
        ) : (
          <div className={`-mx-2 divide-y divide-line-subtle transition-opacity ${loading ? "opacity-60" : ""}`}>
            {items.map((item) => (
              <div key={item.id} className="px-2 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-4">
                    <span className="text-[13px] font-semibold text-ink-2">{FEEDBACK_TYPE[item.category] ?? item.category}</span> ·{" "}
                    <Link href={`/admin/users/${item.user.id}`} className="text-link!">
                      {item.user.name || item.user.email}
                    </Link>{" "}
                    · {formatRelative(item.createdAt)}
                  </span>
                  <StatusTag status={FEEDBACK_STATUS[item.status]} fallback={item.status} />
                  <RowMenu
                    items={[
                      ...(item.status === "RECEIVED"
                        ? [
                            {
                              key: "review",
                              icon: <Eye size={14} />,
                              label: "Chuyển sang đang xem",
                              onClick: () => void update(item.id, { status: "REVIEWING" }, "Đã chuyển sang đang xem"),
                            },
                          ]
                        : []),
                      { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá góp ý", onClick: () => remove(item) },
                    ]}
                  />
                </div>
                <p className="mt-1 mb-0 text-sm break-words whitespace-pre-line text-ink">{item.content}</p>
                {item.imageUrl && (
                  <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl} alt="Ảnh đính kèm" className="h-20 rounded-lg border border-line object-cover" />
                  </a>
                )}
                {item.adminReply && (
                  <div className="mt-2 rounded-xl bg-surface-subtle p-3 text-[13px] whitespace-pre-line text-ink-2">
                    <span className="font-semibold text-ink">Wedify: </span>
                    {item.adminReply}
                  </div>
                )}
                <Button
                  size="small"
                  shape="round"
                  className="mt-2.5"
                  icon={<MessageSquareReply size={14} />}
                  onClick={() => setReplying(item)}
                >
                  {item.adminReply ? "Sửa câu trả lời" : "Trả lời"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Pagination {...pagination} className="mt-4!" align="end" />

      <Modal title="Trả lời góp ý" open={replying !== null} onCancel={() => setReplying(null)} footer={null} destroyOnHidden>
        {replying && (
          <Form
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            initialValues={{ adminReply: replying.adminReply ?? "" }}
            onFinish={({ adminReply }: { adminReply: string }) =>
              update(replying.id, { adminReply: adminReply.trim(), status: "RESPONDED" }, "Đã gửi câu trả lời")
            }
          >
            <p className="mt-0 mb-4 line-clamp-4 rounded-xl bg-surface-subtle p-3 text-[13px] whitespace-pre-line text-ink-2">
              {replying.content}
            </p>
            <Form.Item
              label="Câu trả lời"
              name="adminReply"
              rules={[{ required: true, whitespace: true, message: "Hãy viết câu trả lời" }]}
            >
              <Input.TextArea rows={5} maxLength={2000} showCount placeholder="Cảm ơn bạn, …" />
            </Form.Item>
            <div className="mt-6 flex justify-end gap-2">
              <Button onClick={() => setReplying(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Gửi trả lời
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
