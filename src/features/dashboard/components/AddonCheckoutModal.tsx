"use client";

import { useCallback, useEffect, useState } from "react";
import { App, Button, Modal, Skeleton } from "antd";
import { CircleCheck, FlaskConical, Loader2, QrCode } from "lucide-react";
import { api, errorText, formatVnd } from "@/features/dashboard/api";
import { ADDON_GROUP, addonLabel, isUpgrade, type Addon, type AddonCheckout } from "@/features/dashboard/addons";
import { InfoRow } from "@/features/dashboard/components/CheckoutModal";
import { Callout, ErrorState } from "@/features/dashboard/ui";
import { legalHref } from "@/features/legal/links";

const POLL_MS = 4000;

interface AddonCheckoutModalProps {
  /** Add-on muốn mua; null = đóng */
  addon: Addon | null;
  /** Nâng cấp lẻ: video / màn hình LED được nâng cấp */
  target?: { id: string; title: string } | null;
  onClose: () => void;
  /** Thanh toán xong (đã cộng hạn mức) */
  onPaid: (order: AddonCheckout) => void;
}

/** Kết quả sau khi mua, theo loại Add-on */
const paidText = (order: AddonCheckout, targetTitle?: string) =>
  isUpgrade(order.kind)
    ? `${targetTitle ? `"${targetTitle}"` : "Bản này"} không còn tính vào hạn mức ${ADDON_GROUP[order.kind].unit} của gói.`
    : order.kind === "MONTHS"
    ? `Gói trả phí đang dùng và các thiệp đã đăng được cộng thêm ${order.amount} tháng.`
    : `Đã cộng ${addonLabel(order)} vào tài khoản, dùng được ngay.`;

/**
 * Thanh toán Add-on bằng chuyển khoản, cùng luồng với mua gói: tạo đơn → QR VietQR + nội dung chuyển khoản
 * → hỏi trạng thái mỗi vài giây tới khi ngân hàng xác nhận.
 */
export function AddonCheckoutModal({ addon, target, onClose, onPaid }: AddonCheckoutModalProps) {
  const { message, modal } = App.useApp();
  const [order, setOrder] = useState<AddonCheckout | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(Boolean(addon));
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Tạo đơn; state chỉ đổi trong callback của promise, sau khi API trả về
  const requestOrder = useCallback(
    (item: Addon, ledScreenId?: string) =>
      api<AddonCheckout>("/addons/checkout", { method: "POST", body: JSON.stringify({ addonId: item.id, ledScreenId }) })
        .then(
          (created) => setOrder(created),
          (err) => setError(errorText(err, "Không tạo được đơn thanh toán, hãy thử lại.")),
        )
        .finally(() => setCreating(false)),
    [],
  );

  const targetId = target?.id;
  const create = (item: Addon) => {
    setCreating(true);
    setError(null);
    setOrder(null);
    void requestOrder(item, targetId);
  };

  // Đổi Add-on (hoặc đóng hộp): xoá đơn cũ ngay khi render, effect bên dưới tạo đơn mới
  const [prevAddon, setPrevAddon] = useState(addon);
  if (prevAddon !== addon) {
    setPrevAddon(addon);
    setOrder(null);
    setError(null);
    if (addon) setCreating(true);
  }

  useEffect(() => {
    if (addon) void requestOrder(addon, targetId);
  }, [addon, targetId, requestOrder]);

  const paid = order?.paymentStatus === "PAID";
  const pending = order?.paymentStatus === "PENDING";

  useEffect(() => {
    if (!order || !pending) return;
    const id = order.id;
    const timer = window.setInterval(async () => {
      try {
        const next = await api<AddonCheckout>(`/addons/purchases/${id}`);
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
      await api(`/addons/purchases/${order.id}/sandbox-confirm`, { method: "POST" });
      const next = await api<AddonCheckout>(`/addons/purchases/${order.id}`);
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
      content: "Nếu bạn đã chuyển khoản, đừng huỷ: hệ thống sẽ tự xác nhận khi nhận được tiền.",
      okText: "Huỷ đơn",
      okButtonProps: { danger: true },
      cancelText: "Quay lại",
      onOk: async () => {
        setCancelling(true);
        try {
          await api(`/addons/purchases/${order.id}/cancel`, { method: "POST" });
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

  const item = order ?? addon;
  const upgrade = Boolean(item && isUpgrade(item.kind));
  const title = paid
    ? "Thanh toán thành công"
    : !item
      ? "Mua thêm"
      : upgrade
        ? `Nâng cấp ${ADDON_GROUP[item.kind].unit}${target ? ` "${target.title}"` : ""}`
        : `Mua thêm ${addonLabel(item)}`;

  return (
    <Modal title={title} open={Boolean(addon)} onCancel={onClose} footer={null} centered width={720} destroyOnHidden>
      {error ? (
        <ErrorState message={error} onRetry={() => addon && create(addon)} />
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
          <h3 className="mt-4 mb-1 text-lg font-semibold text-ink">{upgrade ? `Đã nâng cấp ${ADDON_GROUP[order.kind].unit}` : `Đã mua ${addonLabel(order)}`}</h3>
          <p className="m-0 max-w-md text-sm text-ink-2">{paidText(order, target?.title)}</p>
          <Button type="primary" shape="round" className="mt-6!" onClick={onClose}>
            Xong
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 pt-1 md:grid-cols-[240px_1fr]">
            <div className="flex flex-col items-center">
              {/* VietQR "compact2" dạng đứng (540x640): giữ đúng tỉ lệ */}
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
                <div className="mt-0.5 text-[26px] font-semibold leading-8 text-ink tabular-nums">{formatVnd(order.price)}</div>
                <div className="mt-0.5 text-[13px] text-ink-2">
                  {upgrade ? addonLabel(order) : `${ADDON_GROUP[order.kind].title} · ${addonLabel(order)}`}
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
                <InfoRow label="Số tiền" value={String(order.price)} copy />
                {order.paymentCode && <InfoRow label="Nội dung" value={order.paymentCode} copy strong />}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Callout>
              Ghi đúng nội dung <span className="font-semibold">{order.paymentCode}</span> để {upgrade ? "bản này được nâng cấp" : "hạn mức được cộng"} tự động.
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
                  message.info("Đơn tự xác nhận khi Wedify nhận được tiền. Theo dõi ở tab Lịch sử của trang Gói dịch vụ.");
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
