"use client";

import { useCallback, useEffect, useState } from "react";
import { App, Button, Modal, Skeleton } from "antd";
import { CircleCheck, Copy, FlaskConical, Loader2, QrCode } from "lucide-react";
import type { PlanTierName } from "@/lib/auth";
import { api, errorText, formatDate, formatVnd, PLAN_NAME, type SubscriptionCheckout } from "@/features/dashboard/api";
import { Callout, ErrorState } from "@/features/dashboard/ui";
import { legalHref } from "@/features/legal/links";

const POLL_MS = 4000;

interface CheckoutModalProps {
  /** Gói muốn mua; null = đóng */
  tier: PlanTierName | null;
  /** Đang dùng đúng gói này còn hạn → mua thêm = gia hạn */
  renew?: boolean;
  onClose: () => void;
  /** Thanh toán xong (đã kích hoạt gói) */
  onPaid: (order: SubscriptionCheckout) => void;
}

export const InfoRow: React.FC<{ label: string; value: string; copy?: boolean; strong?: boolean }> = ({
  label,
  value,
  copy,
  strong,
}) => {
  const { message } = App.useApp();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
      <span className="shrink-0 text-[13px] text-ink-3">{label}</span>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className={`truncate text-right text-sm ${strong ? "font-semibold text-ink" : "text-ink"}`}>{value}</span>
        {copy && (
          <button
            type="button"
            aria-label={`Sao chép ${label.toLowerCase()}`}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-ink-3 hover:bg-surface-muted hover:text-ink"
            onClick={() => {
              void navigator.clipboard?.writeText(value);
              message.success("Đã sao chép");
            }}
          >
            <Copy size={14} />
          </button>
        )}
      </span>
    </div>
  );
};

/**
 * Thanh toán gói bằng chuyển khoản: tạo đơn → hiện QR VietQR + nội dung chuyển khoản
 * → hỏi trạng thái đơn mỗi vài giây cho tới khi webhook ngân hàng xác nhận.
 */
export function CheckoutModal({ tier, renew, onClose, onPaid }: CheckoutModalProps) {
  const { message, modal } = App.useApp();
  const [order, setOrder] = useState<SubscriptionCheckout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(Boolean(tier));
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Tạo đơn; state chỉ đổi trong callback của promise, sau khi API trả về
  const requestOrder = useCallback(
    (target: PlanTierName) =>
      api<SubscriptionCheckout>("/subscriptions/checkout", {
        method: "POST",
        body: JSON.stringify({ tier: target }),
      })
        .then(
          (created) => setOrder(created),
          (err) => setError(errorText(err, "Không tạo được đơn thanh toán, hãy thử lại.")),
        )
        .finally(() => setCreating(false)),
    [],
  );

  const create = (target: PlanTierName) => {
    setCreating(true);
    setError(null);
    setOrder(null);
    void requestOrder(target);
  };

  // Đổi gói (hoặc đóng hộp): xoá đơn cũ ngay khi render, effect bên dưới chỉ việc tạo đơn mới
  const [prevTier, setPrevTier] = useState(tier);
  if (prevTier !== tier) {
    setPrevTier(tier);
    setOrder(null);
    setError(null);
    if (tier) setCreating(true);
  }

  useEffect(() => {
    if (tier) void requestOrder(tier);
  }, [tier, requestOrder]);

  const paid = order?.paymentStatus === "PAID";
  const pending = order?.paymentStatus === "PENDING";

  // Chờ ngân hàng xác nhận
  useEffect(() => {
    if (!order || !pending) return;
    const id = order.id;
    const timer = window.setInterval(async () => {
      try {
        const next = await api<SubscriptionCheckout>(`/subscriptions/${id}`);
        setOrder(next);
        if (next.paymentStatus === "PAID") onPaid(next);
      } catch {
        // lỗi mạng tạm thời: thử lại ở lượt sau
      }
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [order, pending, onPaid]);

  const sandboxConfirm = async () => {
    if (!order) return;
    setConfirming(true);
    try {
      await api(`/subscriptions/${order.id}/sandbox-confirm`, { method: "POST" });
      const next = await api<SubscriptionCheckout>(`/subscriptions/${order.id}`);
      setOrder(next);
      if (next.paymentStatus === "PAID") onPaid(next);
    } catch (err) {
      message.error(errorText(err, "Không xác nhận được thanh toán thử."));
    } finally {
      setConfirming(false);
    }
  };

  const cancel = () => {
    if (!order) return;
    modal.confirm({
      title: "Huỷ đơn thanh toán?",
      content: "Nếu bạn đã chuyển khoản, đừng huỷ: hệ thống sẽ tự kích hoạt gói khi nhận được tiền.",
      okText: "Huỷ đơn",
      okButtonProps: { danger: true },
      cancelText: "Quay lại",
      onOk: async () => {
        setCancelling(true);
        try {
          await api(`/subscriptions/${order.id}/cancel`, { method: "POST" });
          message.success("Đã huỷ đơn");
          onClose();
        } catch (err) {
          message.error(errorText(err, "Không huỷ được đơn."));
        } finally {
          setCancelling(false);
        }
      },
    });
  };

  const planName = order?.plan?.name ?? (tier ? PLAN_NAME[tier] : "");
  const title = paid ? "Thanh toán thành công" : `${renew ? "Gia hạn" : "Đăng ký"} gói ${planName}`;

  return (
    <Modal title={title} open={Boolean(tier)} onCancel={onClose} footer={null} centered width={720} destroyOnHidden>
      {error ? (
        <ErrorState message={error} onRetry={() => tier && create(tier)} />
      ) : creating || !order ? (
        <div className="grid grid-cols-1 gap-6 py-2 md:grid-cols-[240px_1fr]">
          <Skeleton.Node active className="size-60! rounded-2xl" />
          <Skeleton active paragraph={{ rows: 6 }} />
        </div>
      ) : paid ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-link">
            <CircleCheck size={30} />
          </span>
          <h3 className="mt-4 mb-1 text-lg font-semibold text-ink">Gói {planName} đã được kích hoạt</h3>
          <p className="m-0 text-sm text-ink-2">
            Có hiệu lực đến <span className="font-medium text-ink">{formatDate(order.expiresAt)}</span>. Cảm ơn bạn đã
            tin dùng Wedify.
          </p>
          <Button type="primary" shape="round" className="mt-6!" onClick={onClose}>
            Xong
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 pt-1 md:grid-cols-[240px_1fr]">
            <div className="flex flex-col items-center">
              {/* VietQR "compact2" is portrait (540x640): account number and amount sit under the code, so keep its ratio. */}
              <div className="flex aspect-[27/32] w-60 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-2">
                {order.qrUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={order.qrUrl} alt="Mã QR chuyển khoản" className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center gap-2 px-4 text-center text-[13px] text-ink-3">
                    <QrCode size={32} />
                    Chưa cấu hình tài khoản nhận tiền
                  </div>
                )}
              </div>
              <p className="mt-2 mb-0 text-center text-xs text-ink-3">Mở app ngân hàng và quét mã để thanh toán</p>
            </div>

            <div className="min-w-0">
              <div className="rounded-2xl bg-surface-subtle px-4 py-3">
                <div className="text-[13px] text-ink-3">Số tiền cần thanh toán</div>
                <div className="mt-0.5 text-[26px] font-semibold leading-8 text-ink tabular-nums">
                  {formatVnd(order.amountPaid)}
                </div>
                <div className="mt-0.5 text-[13px] text-ink-2">
                  Gói {planName} · {order.plan?.storageDurationMonths || 12} tháng
                  {renew ? " · cộng nối tiếp hạn hiện tại" : ""}
                </div>
              </div>

              <div className="mt-2">
                {order.bank && (
                  <>
                    <InfoRow label="Ngân hàng" value={order.bank.bankName} />
                    <InfoRow label="Số tài khoản" value={order.bank.accountNumber} copy />
                    {order.bank.accountHolder && <InfoRow label="Chủ tài khoản" value={order.bank.accountHolder} />}
                  </>
                )}
                <InfoRow label="Số tiền" value={String(order.amountPaid)} copy />
                {order.paymentCode && <InfoRow label="Nội dung" value={order.paymentCode} copy strong />}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Callout>
              Ghi đúng nội dung <span className="font-semibold">{order.paymentCode}</span> để gói được kích hoạt tự động.
              Đơn giữ trong 24 giờ.
            </Callout>
            <p className="mt-2 mb-0 text-xs leading-5 text-ink-3">
              Khi thanh toán, bạn đồng ý với{" "}
              <a href={legalHref("dieu-khoan-dich-vu")} target="_blank" rel="noreferrer" className="text-link! hover:underline">
                Điều khoản dịch vụ
              </a>{" "}
              và{" "}
              <a href={legalHref("chinh-sach-hoan-tien")} target="_blank" rel="noreferrer" className="text-link! hover:underline">
                Chính sách hoàn tiền
              </a>{" "}
              của Wedify.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-[13px] text-ink-2">
              <Loader2 size={15} className="animate-spin text-link" /> Đang chờ xác nhận thanh toán…
            </span>
            <div className="flex flex-wrap gap-2">
              <Button shape="round" onClick={cancel} loading={cancelling}>
                Huỷ đơn
              </Button>
              {order.sandbox && (
                <Button shape="round" icon={<FlaskConical size={15} />} onClick={sandboxConfirm} loading={confirming}>
                  Xác nhận thanh toán thử
                </Button>
              )}
              <Button
                type="primary"
                shape="round"
                onClick={() => {
                  message.info("Gói sẽ tự kích hoạt khi Wedify nhận được tiền. Theo dõi ở tab Lịch sử.");
                  onClose();
                }}
              >
                Tôi đã chuyển khoản
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
