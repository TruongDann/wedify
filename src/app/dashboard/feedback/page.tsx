"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { App, Button, Form, Input, Modal, Segmented, Skeleton, Tag, Upload } from "antd";
import { ImagePlus, Plus, X } from "lucide-react";
import { api, errorText, formatRelative, uploadPhoto, useDashboardQuery } from "@/features/dashboard/api";
import { Callout, Card, EmptyState, ErrorState, PageHeader } from "@/features/dashboard/ui";

type FeedbackType = "IDEA" | "BUG" | "OTHER";
type FeedbackStatus = "RECEIVED" | "REVIEWING" | "RESPONDED";

interface FeedbackItem {
  id: string;
  category: FeedbackType;
  content: string;
  imageUrl?: string | null;
  status: FeedbackStatus;
  adminReply?: string | null;
  createdAt: string;
}

const TYPE_LABEL: Record<FeedbackType, string> = { IDEA: "Ý tưởng", BUG: "Báo lỗi", OTHER: "Khác" };
const STATUS_TAG: Record<FeedbackStatus, { label: string; color: string }> = {
  RECEIVED: { label: "Đã nhận", color: "default" },
  REVIEWING: { label: "Đang xem", color: "gold" },
  RESPONDED: { label: "Đã phản hồi", color: "green" },
};

const UPGRADE_TEXT = "Mình muốn nâng cấp gói dịch vụ lên ";

interface FeedbackForm {
  category: FeedbackType;
  content: string;
}

function FeedbackContent() {
  const { message } = App.useApp();
  const searchParams = useSearchParams();
  // Đến từ nút "Nâng cấp gói" (?type=upgrade): mở sẵn hộp góp ý với nội dung gợi ý
  const upgradeRequested = searchParams.get("type") === "upgrade";
  const [open, setOpen] = useState(upgradeRequested);
  // URL đổi mà vẫn là ?type=upgrade: mở lại hộp ngay khi render, không chờ effect
  const [seenParams, setSeenParams] = useState(searchParams);
  if (seenParams !== searchParams) {
    setSeenParams(searchParams);
    if (upgradeRequested) setOpen(true);
  }
  const [sending, setSending] = useState(false);
  const [image, setImage] = useState<{ file: File; preview: string } | null>(null);
  const [form] = Form.useForm<FeedbackForm>();

  const { data, setData, loading, error, reload } = useDashboardQuery(() => api<FeedbackItem[]>("/feedback/mine"));
  const items = data ?? [];

  // Điền nội dung gợi ý vào form antd (hệ thống bên ngoài React nên đồng bộ trong effect)
  useEffect(() => {
    if (upgradeRequested) form.setFieldsValue({ category: "OTHER", content: UPGRADE_TEXT });
  }, [searchParams, upgradeRequested, form]);

  const close = () => {
    setOpen(false);
    setImage(null);
    form.resetFields();
  };

  const submit = async (values: FeedbackForm) => {
    setSending(true);
    try {
      const imageUrl = image ? await uploadPhoto(image.file) : undefined;
      const created = await api<FeedbackItem>("/feedback", {
        method: "POST",
        body: JSON.stringify({ category: values.category, content: values.content.trim(), imageUrl }),
      });
      setData((list) => [created, ...(list ?? [])]);
      message.success("Cảm ơn bạn! Wedify đã nhận được ý kiến.");
      close();
    } catch (err) {
      message.error(errorText(err, "Chưa gửi được ý kiến, hãy thử lại"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Đóng góp ý kiến"
        description="Mọi góp ý đều giúp Wedify tốt hơn cho những cặp đôi sau."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Gửi ý kiến mới
          </Button>
        }
      />

      <Callout
        className="mb-6"
        action={
          <Button
            size="small"
            shape="round"
            onClick={() => {
              form.setFieldsValue({ category: "BUG" });
              setOpen(true);
            }}
          >
            Báo lỗi
          </Button>
        }
      >
        Gặp lỗi khi tạo hoặc gửi thiệp? Mô tả việc bạn đang làm và đính kèm ảnh chụp màn hình để chúng tôi xử lý nhanh hơn.
      </Callout>

      {error && <ErrorState message={error} onRetry={reload} />}

      <Card title="Ý kiến đã gửi">
        {loading ? (
          <Skeleton active paragraph={{ rows: 3 }} title={false} />
        ) : items.length === 0 ? (
          <EmptyState
            illustration="empty-feedback"
            title="Bạn chưa gửi ý kiến nào"
            description="Có ý tưởng hay điều gì chưa ổn? Hãy cho Wedify biết."
            action={
              <Button shape="round" onClick={() => setOpen(true)}>
                Gửi ý kiến
              </Button>
            }
          />
        ) : (
          <div className="-mx-2 divide-y divide-line-subtle">
            {items.map((item) => {
              const status = STATUS_TAG[item.status] ?? STATUS_TAG.RECEIVED;
              return (
                <div key={item.id} className="px-2 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-ink-2">{TYPE_LABEL[item.category] ?? item.category}</span>
                    <span className="text-xs text-ink-4">· {formatRelative(item.createdAt)}</span>
                    <Tag color={status.color} className="m-0! ml-auto! rounded-full!">
                      {status.label}
                    </Tag>
                  </div>
                  <p className="mt-1 mb-0 whitespace-pre-line text-sm text-ink">{item.content}</p>
                  {item.imageUrl && (
                    <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.imageUrl} alt="Ảnh đính kèm" className="h-20 rounded-lg border border-line object-cover" />
                    </a>
                  )}
                  {item.adminReply && (
                    <div className="mt-2 rounded-xl bg-surface-subtle p-3 text-[13px] text-ink-2">
                      <span className="font-semibold text-ink">Wedify: </span>
                      {item.adminReply}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal title="Gửi ý kiến mới" open={open} onCancel={close} footer={null} destroyOnHidden={false}>
        <Form<FeedbackForm>
          form={form}
          layout="vertical"
          requiredMark={false}
          initialValues={{ category: "IDEA" }}
          onFinish={submit}
          className="mt-4"
        >
          <Form.Item label="Loại góp ý" name="category">
            <Segmented<FeedbackType>
              block
              options={(Object.keys(TYPE_LABEL) as FeedbackType[]).map((key) => ({ value: key, label: TYPE_LABEL[key] }))}
            />
          </Form.Item>
          <Form.Item
            label="Nội dung"
            name="content"
            rules={[
              { required: true, whitespace: true, message: "Hãy viết vài dòng góp ý" },
              { max: 2000, message: "Tối đa 2000 ký tự" },
            ]}
          >
            <Input.TextArea rows={5} showCount maxLength={2000} placeholder="Bạn muốn Wedify cải thiện điều gì?" />
          </Form.Item>
          <Form.Item label="Ảnh đính kèm (tuỳ chọn)">
            {image ? (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.preview} alt="" className="h-24 rounded-lg border border-line object-cover" />
                <button
                  type="button"
                  aria-label="Bỏ ảnh"
                  title="Bỏ ảnh"
                  onClick={() => setImage(null)}
                  className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-white text-ink-2 hover:bg-surface-muted"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={(file) => {
                  setImage({ file, preview: URL.createObjectURL(file) });
                  return false;
                }}
              >
                <Button icon={<ImagePlus size={15} />}>Chọn ảnh</Button>
              </Upload>
            )}
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={close}>Huỷ</Button>
            <Button type="primary" htmlType="submit" loading={sending}>
              Gửi ý kiến
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={<Skeleton active />}>
      <FeedbackContent />
    </Suspense>
  );
}
