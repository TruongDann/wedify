"use client";

import { useState } from "react";
import { Input, Modal, Typography } from "antd";
import { ActionButton } from "@/features/admin/components/ActionButton";
import type { AnyRow } from "@/features/admin/types";

/** Nút trả lời góp ý: mở hộp soạn câu trả lời, gửi xong góp ý chuyển sang "Đã phản hồi". */
export function FeedbackReplyButton({ record, onSubmit }: { record: AnyRow; onSubmit: (reply: string) => Promise<void> | void }) {
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [saving, setSaving] = useState(false);

  const show = () => {
    setReply(record.adminReply ?? "");
    setOpen(true);
  };

  const submit = async () => {
    setSaving(true);
    try {
      await onSubmit(reply.trim());
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return <>
    <ActionButton size="small" onClick={show}>{record.adminReply ? "Sửa trả lời" : "Trả lời"}</ActionButton>
    <Modal title="Trả lời góp ý" open={open} onCancel={() => setOpen(false)} onOk={submit} okText="Gửi trả lời" cancelText="Huỷ" confirmLoading={saving} okButtonProps={{ disabled: !reply.trim() }} destroyOnHidden>
      <Typography.Paragraph type="secondary" className="whitespace-pre-line">{record.content}</Typography.Paragraph>
      <Input.TextArea rows={5} maxLength={2000} showCount value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Câu trả lời hiện cho người dùng ở trang Góp ý" />
    </Modal>
  </>;
}
