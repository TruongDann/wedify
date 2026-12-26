"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { vietQrUrl } from "@/utils/vietqr";
import { Alert, Button, Drawer, Input, Modal, Segmented } from "antd";
import { Copy, Heart } from "lucide-react";
import { userAuth } from "@/lib/auth";
import { EmptyState, Illustration } from "@/features/dashboard/ui";
import { GiftArt } from "@/features/invitation/giftArt";
import { PrivacyNote } from "@/features/legal/components/PrivacyNote";
import type { InvitationProfile } from "@/types/editor";

const fmt = (n: number) => new Intl.NumberFormat("vi-VN").format(n);

export type GiftCatalogItem = { code: string; name: string; emoji: string; heartPrice: number; animationType?: string | null };
type Catalog = { gifts: GiftCatalogItem[]; packages: number[]; buyRateVnd: number };
type Topup = {
  id: string;
  hearts: number;
  amountVnd: number;
  paymentCode: string;
  status: string;
  qrUrl: string | null;
  bank: { bankName: string; accountNumber: string; accountHolder?: string } | null;
  sandbox: boolean;
};

interface GiftModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  profile: InvitationProfile;
  catalog: Catalog | null;
  /** Gọi sau khi tặng quà thành công để trang chủ làm mới lời chúc + chạy hiệu ứng. */
  onSent: (gift: GiftCatalogItem) => void;
  notify: { success: (m: string) => void; error: (m: string) => void; warning: (m: string) => void };
  /** Mobile: mở dạng ngăn kéo từ dưới lên thay cho hộp thoại giữa màn hình. */
  mobile?: boolean;
  /** Mã quà chọn sẵn khi mở (vd. nút "Bắn tim"). */
  initialGift?: string | null;
  /** Chạy thử hiệu ứng khi khách chọn một món quà. */
  onPreview?: (gift: GiftCatalogItem) => void;
}

/**
 * Quà mừng: khách đăng nhập -> nạp tiền mua tim -> dùng tim tặng quà (kèm lời chúc).
 * Tab "Chuyển khoản" giữ lại cách mừng trực tiếp vào tài khoản của chủ thiệp.
 */
const GiftModal: React.FC<GiftModalProps> = ({ open, onClose, slug, profile, catalog, onSent, notify, mobile = false, initialGift = null, onPreview }) => {
  const hasBank = Boolean(profile.accountNumber);
  const [tab, setTab] = useState<"hearts" | "bank">("hearts");
  const [loggedIn, setLoggedIn] = useState(false);
  const [hearts, setHearts] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const [topupOpen, setTopupOpen] = useState(false);
  const [pkg, setPkg] = useState<number | null>(null);
  const [topup, setTopup] = useState<Topup | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // State chỉ đổi trong callback của promise, sau khi API trả về
  const refreshBalance = useCallback(
    () =>
      userAuth.apiFetch<{ heartBalance: number }>("/hearts/me").then(
        (me) => {
          setHearts(me.heartBalance);
          return me.heartBalance;
        },
        () => null,
      ),
    [],
  );

  // Mỗi lần mở hộp: đặt lại tab / quà chọn sẵn ngay khi render
  const openKey = { open, hasBank, initialGift };
  const [prevOpenKey, setPrevOpenKey] = useState({ ...openKey, open: false });
  if (prevOpenKey.open !== open || prevOpenKey.hasBank !== hasBank || prevOpenKey.initialGift !== initialGift) {
    setPrevOpenKey(openKey);
    if (open) {
      const has = userAuth.isLoggedIn();
      setLoggedIn(has);
      if (initialGift) {
        setSelected(initialGift);
        setTab("hearts");
      }
      // Khách chưa đăng nhập mà chủ thiệp có tài khoản nhận quà: mở thẳng tab chuyển khoản cho nhanh.
      else if (!has && hasBank) setTab("bank");
    }
  }

  // …và lấy số tim hiện có (gọi API nên để trong effect)
  useEffect(() => {
    if (open && userAuth.isLoggedIn()) void refreshBalance();
  }, [open, refreshBalance, hasBank, initialGift]);

  const stopPoll = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
  };
  useEffect(() => stopPoll, []);

  const goLogin = () => {
    window.location.href = `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  };

  const finishTopup = async (amount: number) => {
    setTopup(null);
    setTopupOpen(false);
    await refreshBalance();
    notify.success(`Đã nạp ${fmt(amount)} tim`);
  };

  const startTopup = async () => {
    if (!pkg) return notify.warning("Hãy chọn gói tim");
    setCreating(true);
    try {
      const order = await userAuth.apiFetch<Topup>("/hearts/topups", { method: "POST", body: JSON.stringify({ hearts: pkg }) });
      setTopup(order);
      // Cổng thanh toán thật sẽ gọi webhook; trang này chỉ hỏi lại trạng thái đơn.
      stopPoll();
      pollRef.current = setInterval(async () => {
        try {
          const list = await userAuth.apiFetch<Array<{ id: string; status: string }>>("/hearts/topups");
          if (list.find((t) => t.id === order.id)?.status === "PAID") {
            stopPoll();
            await finishTopup(order.hearts);
          }
        } catch {
          /* thử lại ở lần sau */
        }
      }, 4000);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Không thể tạo đơn nạp");
    } finally {
      setCreating(false);
    }
  };

  const sandboxConfirm = async () => {
    if (!topup) return;
    setConfirming(true);
    try {
      await userAuth.apiFetch(`/hearts/topups/${topup.id}/sandbox-confirm`, { method: "POST" });
      stopPoll();
      await finishTopup(topup.hearts);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Không thể xác nhận");
    } finally {
      setConfirming(false);
    }
  };

  const closeTopup = () => {
    stopPoll();
    setTopup(null);
    setTopupOpen(false);
  };

  const selectedGift = catalog?.gifts.find((g) => g.code === selected) ?? null;

  const send = async () => {
    if (!selectedGift) return notify.warning("Hãy chọn một món quà");
    if (hearts !== null && hearts < selectedGift.heartPrice) {
      notify.warning("Bạn không đủ tim, hãy nạp thêm");
      setTopupOpen(true);
      return;
    }
    setSending(true);
    try {
      await userAuth.apiFetch(`/invitations/by-slug/${slug}/gifts`, {
        method: "POST",
        body: JSON.stringify({ giftCode: selectedGift.code, message: message.trim() || undefined }),
      });
      notify.success(`Đã tặng ${selectedGift.name}!`);
      setMessage("");
      setSelected(null);
      await refreshBalance();
      onSent(selectedGift);
      onClose();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Không thể tặng quà");
    } finally {
      setSending(false);
    }
  };

  const bankQrUrl = hasBank && profile.bankName ? vietQrUrl(profile.bankName, profile.accountNumber ?? "", profile.accountHolder || "") : null;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify.success("Đã sao chép");
    } catch {
      notify.error("Không thể sao chép, hãy chọn và sao chép thủ công");
    }
  };

  const pick = (gift: GiftCatalogItem) => {
    setSelected(gift.code);
    onPreview?.(gift);
  };

  const body = (
    <>
        {mobile ? null : (
          <div className="mb-4 flex flex-col items-center gap-1 text-center">
            <Illustration name="empty-gifts" size={72} />
            <h3 className="mb-0 text-base font-semibold leading-6 text-ink">Gửi quà mừng</h3>
            <p className="mb-0 text-sm leading-5 text-ink-3">Tặng quà bằng tim hoặc chuyển khoản trực tiếp cho cô dâu chú rể.</p>
          </div>
        )}
        <Segmented
          block
          className="mb-4!"
          value={tab}
          onChange={(v) => setTab(v as "hearts" | "bank")}
          options={[
            { label: "Tặng quà bằng tim", value: "hearts" },
            { label: "Chuyển khoản", value: "bank" },
          ]}
        />

        {tab === "hearts" ? (
          <>
            <div className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-surface-subtle px-4 py-2.5 text-sm">
              {loggedIn ? (
                <>
                  <span className="flex items-center gap-1.5 text-ink-2">
                    Số dư: <span className="text-base font-semibold text-link">{hearts === null ? "…" : fmt(hearts)}</span>
                    <Heart size={14} className="text-link" fill="currentColor" />
                  </span>
                  <Button size="small" type="primary" shape="round" onClick={() => setTopupOpen(true)}>
                    Nạp tim
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-ink-2">Đăng nhập để mua tim và tặng quà</span>
                  <Button size="small" type="primary" shape="round" onClick={goLogin}>
                    Đăng nhập
                  </Button>
                </>
              )}
            </div>

            <div className={`grid gap-2 overflow-y-auto ${mobile ? "max-h-[38dvh] grid-cols-4" : "max-h-[46vh] grid-cols-2 sm:grid-cols-4"}`}>
              {(catalog?.gifts ?? []).map((gift) => {
                const active = selected === gift.code;
                return (
                  <button
                    key={gift.code}
                    type="button"
                    onClick={() => pick(gift)}
                    aria-pressed={active}
                    className={`flex flex-col items-center gap-1 rounded-[10px] border transition-colors ${mobile ? "px-1 py-2" : "p-3"} ${
                      active ? "border-primary bg-primary-soft" : "border-transparent hover:border-line hover:bg-surface-subtle"
                    }`}
                  >
                    <GiftArt code={gift.code} emoji={gift.emoji} size={mobile ? 52 : 64} />
                    <span className={`text-center ${mobile ? "text-xs" : "text-sm"} ${active ? "font-semibold text-link" : "font-medium text-ink"}`}>{gift.name}</span>
                    <span className="flex items-center gap-1 text-xs text-ink-3">
                      {fmt(gift.heartPrice)} <Heart size={12} className="text-link" fill="currentColor" />
                    </span>
                  </button>
                );
              })}
              {!catalog ? <p className="col-span-full py-6 text-center text-[13px] text-ink-3">Đang tải quà tặng…</p> : null}
            </div>

            <Input.TextArea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1000}
              autoSize={{ minRows: 2, maxRows: 4 }}
              placeholder="Lời chúc đi kèm (không bắt buộc)"
              className="mt-3!"
            />
            <Button type="primary" block size="large" className="mt-3!" loading={sending} disabled={!loggedIn || !selectedGift} onClick={send}>
              {sending ? "Đang tặng…" : selectedGift ? `Tặng ${selectedGift.name} · ${fmt(selectedGift.heartPrice)} tim` : "Chọn quà để tặng"}
            </Button>
            <PrivacyNote className="mt-2 text-center text-xs leading-4 text-ink-3">Tên và lời chúc có thể hiện trên thiệp, được xử lý theo</PrivacyNote>
          </>
        ) : hasBank ? (
          <div className="flex flex-col items-center gap-3 text-center">
            {bankQrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bankQrUrl} alt="Mã QR chuyển khoản" className="w-56 rounded-xl border border-line" />
            ) : null}
            <div className="w-full flex flex-col gap-1.5 rounded-xl bg-surface-subtle p-4 text-left text-sm text-ink-3">
              {profile.bankName ? (
                <div className="flex justify-between gap-3">
                  Ngân hàng <span className="font-semibold text-ink">{profile.bankName}</span>
                </div>
              ) : null}
              {profile.accountHolder ? (
                <div className="flex justify-between gap-3">
                  Chủ tài khoản <span className="font-semibold text-ink">{profile.accountHolder}</span>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                Số tài khoản <span className="font-semibold text-ink">{profile.accountNumber}</span>
              </div>
            </div>
            <Button shape="round" icon={<Copy size={14} />} onClick={() => copy(String(profile.accountNumber))}>
              Sao chép số tài khoản
            </Button>
          </div>
        ) : (
          <EmptyState
            illustration="wallet"
            title="Chưa có tài khoản nhận quà"
            description="Chủ thiệp chưa cập nhật tài khoản nhận quà mừng. Bạn vẫn có thể tặng quà bằng tim."
          />
        )}
    </>
  );

  return (
    <>
      {mobile ? (
        <Drawer
          title="Tặng quà"
          placement="bottom"
          open={open}
          onClose={onClose}
          height="auto"
          className="rounded-t-2xl"
          styles={{ header: { textAlign: "center" }, body: { padding: "12px 16px max(16px, env(safe-area-inset-bottom))" } }}
        >
          {body}
        </Drawer>
      ) : (
        <Modal open={open} onCancel={onClose} footer={null} centered width={560} title={null} styles={{ body: { padding: 20 } }}>
          {body}
        </Modal>
      )}

      <Modal open={topupOpen} onCancel={closeTopup} footer={null} centered title="Nạp tim" width={460}>
        {!topup ? (
          <>
            <p className="mb-3 text-sm leading-5 text-ink-3">
              1 tim = {fmt(catalog?.buyRateVnd ?? 1000)}đ. Tim dùng để tặng quà trên thiệp, không thể rút lại thành tiền.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(catalog?.packages ?? [10, 20, 50, 100, 200, 500]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPkg(p)}
                  aria-pressed={pkg === p}
                  className={`rounded-[10px] border p-3 text-center transition-colors ${
                    pkg === p ? "border-primary bg-primary-soft text-link" : "border-line text-ink hover:border-line-strong hover:bg-surface-subtle"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 text-base font-semibold">
                    {fmt(p)} <Heart size={14} className="text-link" fill="currentColor" />
                  </div>
                  <div className="text-xs text-ink-3">{fmt(p * (catalog?.buyRateVnd ?? 1000))}đ</div>
                </button>
              ))}
            </div>
            <Button type="primary" block size="large" className="mt-4!" loading={creating} disabled={!pkg} onClick={startTopup}>
              {creating ? "Đang tạo đơn…" : "Tiếp tục thanh toán"}
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="text-sm text-ink-2">
              Thanh toán <span className="font-semibold text-ink">{fmt(topup.amountVnd)}đ</span> để nhận{" "}
              <span className="font-semibold text-ink">{fmt(topup.hearts)} tim</span>
            </div>
            {topup.qrUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={topup.qrUrl} alt="Mã QR thanh toán" className="w-56 rounded-xl border border-line" />
                <div className="text-xs text-ink-3">
                  Nội dung chuyển khoản: <span className="font-semibold text-ink">{topup.paymentCode}</span>. Tim sẽ được cộng tự động sau khi nhận
                  được tiền.
                </div>
              </>
            ) : (
              <Alert
                type="warning"
                showIcon
                className="w-full text-left"
                message={`Chưa cấu hình tài khoản nhận tiền / cổng thanh toán. Mã đơn: ${topup.paymentCode}`}
              />
            )}
            {topup.sandbox ? (
              <Button block loading={confirming} onClick={sandboxConfirm}>
                Xác nhận đã thanh toán (chế độ thử nghiệm)
              </Button>
            ) : null}
            <div className="text-xs text-ink-4">Đang chờ thanh toán…</div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default GiftModal;
