"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Button, Skeleton } from "antd";
import { Check } from "lucide-react";
import { api, formatDate, formatNumber, formatVnd, useDashboardQuery } from "@/features/dashboard/api";
import { ADDON_GROUP, ADDON_KINDS, addonLabel, effectiveLimits, type Addon, type AddonKind } from "@/features/dashboard/addons";
import { AddonCheckoutModal } from "@/features/dashboard/components/AddonCheckoutModal";
import { useDashboardSession } from "@/features/dashboard/session";
import { EmptyState, ErrorState, Illustration } from "@/features/dashboard/ui";

/** Dòng "đang có" dưới mô tả mỗi nhóm */
function currentText(kind: AddonKind, limits: ReturnType<typeof effectiveLimits>, planExpiresAt?: string | null) {
  const value = { VIEWS: limits.maxViews, IMAGES: limits.maxImages, INVITATIONS: limits.maxInvitations }[kind as "VIEWS" | "IMAGES" | "INVITATIONS"];
  if (kind === "MONTHS") return planExpiresAt ? `Gói hết hạn ${formatDate(planExpiresAt)}` : "Đang dùng gói Free";
  if (value === undefined) return null;
  return value > 0 ? `Đang có ${formatNumber(value)} ${ADDON_GROUP[kind].unit}` : `Đang không giới hạn ${ADDON_GROUP[kind].unit}`;
}

/**
 * Cửa hàng Add-on: mỗi nhóm (lượt xem, ảnh, thiệp, thời hạn) một thẻ, chọn một mức rồi bấm "Mua · giá".
 * Dùng ở /dashboard/addons và tab Add-on của trang Gói dịch vụ.
 */
export function AddonStore({ onPurchased }: { onPurchased?: () => void }) {
  const { me, reloadMe } = useDashboardSession();
  const { data, loading, error, reload } = useDashboardQuery(() => api<Addon[]>("/addons"));
  const [picked, setPicked] = useState<Partial<Record<AddonKind, string>>>({});
  const [buying, setBuying] = useState<Addon | null>(null);

  const handlePaid = useCallback(() => {
    void reloadMe();
    onPurchased?.();
  }, [reloadMe, onPurchased]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ADDON_KINDS.map((kind) => (
          <div key={kind} className="rounded-2xl border border-line bg-white px-5 py-4.5">
            <Skeleton active paragraph={{ rows: 5 }} />
          </div>
        ))}
      </div>
    );
  }

  const addons = data ?? [];
  if (addons.length === 0) {
    return <EmptyState illustration="empty-search" title="Chưa có gói mua thêm" description="Hãy quay lại sau nhé." />;
  }

  const limits = effectiveLimits(me);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {ADDON_KINDS.map((kind) => {
          const items = addons.filter((addon) => addon.kind === kind);
          if (items.length === 0) return null;
          const group = ADDON_GROUP[kind];
          // Mặc định chọn mức có nhãn "Phổ biến", không có thì mức đầu
          const selectedId = picked[kind] ?? items.find((item) => item.badge === "Phổ biến")?.id ?? items[0].id;
          const selected = items.find((item) => item.id === selectedId) ?? items[0];
          const current = currentText(kind, limits, me?.planExpiresAt);

          return (
            <section key={kind} className="flex flex-col rounded-2xl border border-line bg-white px-5 py-4.5">
              <div className="flex items-start gap-3">
                <Illustration name={group.illustration} size={56} className="-my-1" />
                <div className="min-w-0">
                  <h2 className="m-0 text-base font-semibold leading-6 text-ink">{group.title}</h2>
                  <p className="mt-0.5 mb-0 text-[13px] leading-5 text-ink-3">{group.description}</p>
                </div>
              </div>
              {current && <div className="mt-3 text-[13px] text-ink-2">{current}</div>}

              <div role="radiogroup" aria-label={`Chọn mức ${group.title.toLowerCase()}`} className="mt-3 flex flex-col gap-2">
                {items.map((item) => {
                  const active = item.id === selected.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPicked((prev) => ({ ...prev, [kind]: item.id }))}
                      className={`flex cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-2.5 text-left transition-colors ${
                        active ? "border-primary bg-primary-soft" : "border-line bg-white hover:border-line-strong hover:bg-surface-subtle"
                      }`}
                    >
                      <span
                        className={`grid size-4.5 shrink-0 place-items-center rounded-full border ${
                          active ? "border-primary bg-primary text-white" : "border-line-strong bg-white"
                        }`}
                      >
                        {active && <Check size={12} strokeWidth={3} />}
                      </span>
                      {/* Màn hẹp: nhãn "Phổ biến / Tiết kiệm" xuống dòng dưới để tên mức luôn hiện đủ */}
                      <span className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
                        <span className={`text-sm whitespace-nowrap ${active ? "font-semibold text-link" : "font-medium text-ink"}`}>
                          {addonLabel(item)}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-lavender/30 px-2 py-0.5 text-xs font-medium text-ink-2">{item.badge}</span>
                        )}
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">{formatVnd(item.price)}</span>
                    </button>
                  );
                })}
              </div>

              <Button type="primary" shape="round" block className="mt-4!" onClick={() => setBuying(selected)}>
                Mua · {formatVnd(selected.price)}
              </Button>
            </section>
          );
        })}
      </div>

      <p className="mt-4 mb-0 text-[13px] leading-5 text-ink-3">
        Hạn mức mua thêm cộng vào hạn mức của gói và giữ nguyên khi bạn đổi hoặc gia hạn gói. Muốn nâng cấp lẻ một{" "}
        <Link href="/dashboard/videos" className="text-link! hover:underline">
          video dạm ngõ
        </Link>{" "}
        hoặc{" "}
        <Link href="/dashboard/led" className="text-link! hover:underline">
          màn hình LED
        </Link>
        , mở trang danh sách, bấm nút ba chấm ở bản đó rồi chọn Nâng cấp lẻ.
      </p>

      <AddonCheckoutModal addon={buying} onClose={() => setBuying(null)} onPaid={handlePaid} />
    </>
  );
}
