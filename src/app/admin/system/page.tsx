"use client";

import { Button, Skeleton } from "antd";
import { RefreshCw } from "lucide-react";
import { api, formatNumber, useDashboardQuery } from "@/features/dashboard/api";
import { Card, ErrorState, PageHeader, StatRow } from "@/features/dashboard/ui";
import { StatusTag } from "@/features/admin/components/cells";

interface Health {
  uptimeSeconds: number;
  databaseLatencyMs: number;
  timestamp: string;
  nodeVersion: string;
  config: Record<"bankAccount" | "sepayWebhook" | "paymentSandbox" | "googleLogin" | "facebookLogin" | "email", boolean>;
}

const CONFIG: { key: Exclude<keyof Health["config"], "paymentSandbox">; label: string; missing: string }[] = [
  { key: "bankAccount", label: "Tài khoản ngân hàng nhận tiền", missing: "Khách chưa có thông tin để chuyển khoản." },
  { key: "sepayWebhook", label: "Tự khớp chuyển khoản qua SePay", missing: "Đơn phải xác nhận tay ở trang Đơn hàng." },
  { key: "email", label: "Gửi email", missing: "Email xác minh và đặt lại mật khẩu chưa gửi được." },
  { key: "googleLogin", label: "Đăng nhập bằng Google", missing: "Khách chỉ đăng nhập được bằng cách khác." },
  { key: "facebookLogin", label: "Đăng nhập bằng Facebook", missing: "Khách chỉ đăng nhập được bằng cách khác." },
];

const uptime = (seconds: number) => {
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days) return `${days} ngày ${hours} giờ`;
  return hours ? `${hours} giờ ${minutes} phút` : `${minutes} phút`;
};

const ConfigRow: React.FC<{ label: string; note?: string; status: { label: string; color: string } }> = ({ label, note, status }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div className="min-w-0">
      <div className="text-sm font-medium text-ink">{label}</div>
      {note && <div className="mt-0.5 text-[13px] text-ink-3">{note}</div>}
    </div>
    <StatusTag status={status} />
  </div>
);

export default function AdminSystemPage() {
  const { data, loading, error, reload } = useDashboardQuery(() => api<Health>("/admin/system/health"));

  return (
    <>
      <PageHeader
        title="Hệ thống"
        description="Tình trạng máy chủ và những phần đã cấu hình."
        action={
          <Button shape="round" icon={<RefreshCw size={15} />} loading={loading} onClick={() => void reload()}>
            Kiểm tra lại
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {(data || !error) && (
        <>
          <StatRow
            loading={!data}
            items={[
              { label: "Đã chạy liên tục", value: data ? uptime(data.uptimeSeconds) : "" },
              { label: "Cơ sở dữ liệu trả lời", value: data ? `${formatNumber(data.databaseLatencyMs)} ms` : "" },
              { label: "Node.js", value: data?.nodeVersion ?? "" },
              { label: "Kiểm tra lúc", value: data ? new Date(data.timestamp).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "" },
            ]}
          />

          <Card title="Cấu hình" description="Đổi trong biến môi trường của API rồi khởi động lại máy chủ.">
            {!data ? (
              <Skeleton active paragraph={{ rows: 5 }} title={false} />
            ) : (
              <div className="divide-y divide-line-subtle">
                {CONFIG.map(({ key, label, missing }) => (
                  <ConfigRow
                    key={key}
                    label={label}
                    note={data.config[key] ? undefined : missing}
                    status={data.config[key] ? { label: "Đã bật", color: "green" } : { label: "Chưa cấu hình", color: "gold" }}
                  />
                ))}
                <ConfigRow
                  label="Thanh toán thử"
                  note={data.config.paymentSandbox ? "Khách tự xác nhận đơn mà không cần chuyển tiền. Phải tắt khi chạy thật." : undefined}
                  status={data.config.paymentSandbox ? { label: "Đang bật", color: "red" } : { label: "Đã tắt", color: "green" }}
                />
              </div>
            )}
          </Card>
        </>
      )}
    </>
  );
}
