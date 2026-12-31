"use client";

import { useRef, useState } from "react";
import { App, Button, Form, Input } from "antd";
import { Link2 } from "lucide-react";
import { api, errorText, type Invitation } from "@/features/dashboard/api";
import { Card } from "@/features/dashboard/ui";

interface SlugCheck {
  slug: string;
  available: boolean;
  reason: string | null;
}

type Status = "idle" | "checking" | "ok" | "error";

const CHECK_DELAY = 400;

/** Đặt đường dẫn riêng cho thiệp. Đường dẫn cũ vẫn mở được (máy chủ chuyển sang đường dẫn mới). */
export function SlugSettings<T extends Invitation>({
  invitation,
  onChange,
}: {
  invitation: T;
  onChange: (next: T) => void;
}) {
  const { message, modal } = App.useApp();
  const [value, setValue] = useState(invitation.slug);
  const [status, setStatus] = useState<Status>("idle");
  const [help, setHelp] = useState<string | null>(null);
  const [normalized, setNormalized] = useState(invitation.slug);
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef("");

  const prefix =
    typeof window === "undefined" ? "/invitation/" : `${window.location.host}/invitation/`;

  const check = (next: string) => {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    latest.current = next;
    if (!next.trim() || next === invitation.slug) {
      setStatus("idle");
      setHelp(null);
      setNormalized(invitation.slug);
      return;
    }
    setStatus("checking");
    setHelp("Đang kiểm tra…");
    timer.current = setTimeout(async () => {
      try {
        const result = await api<SlugCheck>(
          `/invitations/${invitation.id}/slug-check?slug=${encodeURIComponent(next)}`,
        );
        if (latest.current !== next) return;
        setNormalized(result.slug);
        if (result.slug === invitation.slug) {
          setStatus("idle");
          setHelp("Đây là đường dẫn hiện tại.");
        } else if (result.available) {
          setStatus("ok");
          setHelp(`Dùng được: ${prefix}${result.slug}`);
        } else {
          setStatus("error");
          setHelp(result.reason ?? "Không dùng được đường dẫn này");
        }
      } catch (err) {
        if (latest.current !== next) return;
        setStatus("error");
        setHelp(errorText(err, "Chưa kiểm tra được đường dẫn"));
      }
    }, CHECK_DELAY);
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api<Invitation>(`/invitations/${invitation.id}/slug`, {
        method: "PATCH",
        body: JSON.stringify({ slug: normalized }),
      });
      onChange({ ...invitation, slug: updated.slug });
      setValue(updated.slug);
      setStatus("idle");
      setHelp(null);
      message.success("Đã đổi đường dẫn thiệp");
    } catch (err) {
      setStatus("error");
      setHelp(errorText(err, "Chưa đổi được đường dẫn, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const confirmSave = () => {
    if (status !== "ok") return;
    modal.confirm({
      title: "Đổi đường dẫn thiệp?",
      content:
        "Khách mở đường dẫn cũ hoặc quét mã QR đã in vẫn vào được thiệp và được chuyển sang đường dẫn mới. Link riêng của từng khách cũng đổi theo.",
      okText: "Đổi đường dẫn",
      cancelText: "Huỷ",
      onOk: save,
    });
  };

  return (
    <Card
      title="Đường dẫn thiệp"
      description="Đặt tên dễ nhớ cho đường dẫn, ví dụ tên người trong thiệp, trước khi in mã QR."
    >
      <Form layout="vertical" requiredMark={false} onFinish={confirmSave}>
        <Form.Item
          className="mb-3!"
          validateStatus={
            status === "checking" ? "validating" : status === "ok" ? "success" : status === "error" ? "error" : undefined
          }
          hasFeedback={status !== "idle"}
          help={help ?? `Chỉ gồm chữ không dấu, số và dấu gạch ngang. Tối thiểu 3 ký tự.`}
        >
          <Input
            size="large"
            value={value}
            maxLength={60}
            onChange={(e) => check(e.target.value)}
            prefix={
              <span className="flex min-w-0 items-center gap-2 text-sm text-ink-3">
                <Link2 size={16} className="shrink-0" />
                <span className="hidden truncate sm:inline">{prefix}</span>
              </span>
            }
            aria-label="Đường dẫn thiệp"
            placeholder="minh-va-lan"
          />
        </Form.Item>
        <div className="flex justify-end gap-2">
          {value !== invitation.slug && (
            <Button shape="round" onClick={() => check(invitation.slug)} disabled={saving}>
              Huỷ
            </Button>
          )}
          <Button type="primary" shape="round" htmlType="submit" loading={saving} disabled={status !== "ok"}>
            Lưu đường dẫn
          </Button>
        </div>
      </Form>
    </Card>
  );
}
