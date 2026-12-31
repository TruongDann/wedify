"use client";

import { Suspense, useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button, Skeleton, Tag } from "antd";
import { Check, Crown, Eye, HeartHandshake, Image as ImageIcon, Mails, Minus, RefreshCw, UsersRound } from "lucide-react";
import {
  api,
  fetchInvitations,
  formatDate,
  formatNumber,
  formatVnd,
  giftShare,
  PAYMENT_STATUS,
  PLAN_NAME,
  useDashboardQuery,
  type PlanInfo,
  type Subscription,
} from "@/features/dashboard/api";
import { CheckoutModal } from "@/features/dashboard/components/CheckoutModal";
import { AddonStore } from "@/features/dashboard/components/AddonStore";
import { addonLabel, effectiveLimits, type AddonPurchase } from "@/features/dashboard/addons";
import { useDashboardSession } from "@/features/dashboard/session";
import { normalizePlanTier, PLAN_TIER_ORDER, type PlanTierName } from "@/lib/auth";
import { Card, DataTable, EmptyState, ErrorState, PageHeader, PageTabs, UsageMeter } from "@/features/dashboard/ui";

type Tab = "features" | "addons" | "history";

const FEATURES: { key: keyof PlanInfo; label: string }[] = [
  { key: "hasWatermarkRemoval", label: "Bỏ logo Wedify trên thiệp" },
  { key: "hasCustomMusic", label: "Nhạc nền tuỳ chọn" },
  { key: "hasCustomFont", label: "Font chữ tuỳ chọn" },
  { key: "hasZenAi", label: "Trợ lý AI viết lời mời" },
];

const Feature: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => (
  <li className={`flex items-center gap-2 text-sm ${on ? "text-ink" : "text-ink-4 line-through"}`}>
    {on ? <Check size={15} className="shrink-0 text-link" /> : <Minus size={15} className="shrink-0" />}
    {children}
  </li>
);

const limitText = (value: number, unit: string) => (value > 0 ? `${formatNumber(value)} ${unit}` : `Không giới hạn ${unit}`);
const rank = (tier: PlanTierName) => PLAN_TIER_ORDER.indexOf(tier);

function PlanContent() {
  const { me, tier, reloadMe } = useDashboardSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>("features");
  const [checkoutTier, setCheckoutTier] = useState<PlanTierName | null>(null);

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const [plans, invitations, orders, addonOrders] = await Promise.all([
      api<PlanInfo[]>("/plans"),
      fetchInvitations(),
      api<Subscription[]>("/subscriptions/mine").catch(() => [] as Subscription[]),
      api<AddonPurchase[]>("/addons/purchases/mine").catch(() => [] as AddonPurchase[]),
    ]);
    return { plans, invitations, orders, addonOrders };
  });

  const plans = data?.plans ?? [];
  const orders = data?.orders ?? [];
  const addonOrders = data?.addonOrders ?? [];
  // Hạn mức thực dùng = gói + mua thêm
  const limits = effectiveLimits(me);
  const current = me?.plan ?? plans.find((plan) => plan.tier === tier) ?? null;
  const views = (data?.invitations ?? []).reduce((sum, item) => sum + (item.viewCount ?? 0), 0);
  const nextTier: PlanTierName | null = PLAN_TIER_ORDER[rank(tier) + 1] ?? null;
  // Gói trả phí đang dùng: cho gia hạn (cộng nối tiếp hạn hiện tại)
  const canRenew = tier !== "FREE";

  // /dashboard/plan?checkout=BASIC (từ trang bảng giá) → mở thanh toán ngay
  const wanted = searchParams.get("checkout");
  const wantedTier = wanted ? normalizePlanTier(wanted) : null;
  const paramTier = me && wantedTier && wantedTier !== "FREE" && rank(wantedTier) >= rank(tier) ? wantedTier : null;
  const openTier = checkoutTier ?? paramTier;

  const handlePaid = useCallback(() => {
    void reloadMe();
    reload();
  }, [reloadMe, reload]);

  return (
    <>
      <PageHeader
        title="Gói dịch vụ của tôi"
        description="Xem gói đang dùng, hạn mức và so sánh các gói."
        action={
          nextTier ? (
            <Button type="primary" shape="round" icon={<Crown size={16} />} onClick={() => setCheckoutTier(nextTier)}>
              Nâng cấp gói
            </Button>
          ) : (
            <Button type="primary" shape="round" icon={<RefreshCw size={16} />} onClick={() => setCheckoutTier(tier)}>
              Gia hạn gói
            </Button>
          )
        }
      />

      <PageTabs<Tab>
        tabs={[
          { key: "features", label: "Tính năng gói" },
          { key: "addons", label: "Mua thêm" },
          { key: "history", label: "Lịch sử" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {tab === "addons" ? (
        <AddonStore onPurchased={reload} />
      ) : tab === "history" ? (
        <div className="flex flex-col gap-6">
          <DataTable<Subscription>
            rowKey="id"
            loading={loading}
            dataSource={orders}
            total={orders.length > 0 ? `${orders.length} giao dịch` : undefined}
            empty={
              <EmptyState
                illustration="empty-history"
                title="Chưa có giao dịch nào"
                description="Các lần mua và gia hạn gói sẽ được lưu tại đây."
              />
            }
            columns={[
              {
                title: "Ngày tạo",
                dataIndex: "createdAt",
                render: (value: string) => <span className="text-ink-2">{formatDate(value, true)}</span>,
              },
              {
                title: "Gói",
                key: "plan",
                render: (_, row) => <span className="font-medium text-ink">{row.plan?.name}</span>,
              },
              {
                title: "Số tiền",
                dataIndex: "amountPaid",
                align: "right",
                render: (value: number) => <span className="tabular-nums">{formatVnd(value)}</span>,
              },
              {
                title: "Mã chuyển khoản",
                dataIndex: "paymentCode",
                render: (value: string | null) => <span className="font-mono text-[13px] text-ink-2">{value ?? "—"}</span>,
              },
              {
                title: "Hiệu lực",
                key: "period",
                render: (_, row) =>
                  row.paymentStatus === "PAID" ? (
                    <span className="text-ink-2">
                      {formatDate(row.startedAt)} – {formatDate(row.expiresAt)}
                    </span>
                  ) : (
                    <span className="text-ink-4">—</span>
                  ),
              },
              {
                title: "Trạng thái",
                dataIndex: "paymentStatus",
                render: (value: Subscription["paymentStatus"], row) => (
                  <span className="flex items-center gap-2">
                    <Tag color={PAYMENT_STATUS[value]?.color} className="m-0! rounded-full!">
                      {PAYMENT_STATUS[value]?.label ?? value}
                    </Tag>
                    {value === "PENDING" && row.plan && rank(row.plan.tier) >= rank(tier) && (
                      <Button size="small" type="link" className="px-0!" onClick={() => setCheckoutTier(row.plan.tier)}>
                        Thanh toán
                      </Button>
                    )}
                  </span>
                ),
              },
            ]}
          />
          {addonOrders.length > 0 && (
            <div>
              <h2 className="mt-0 mb-3 text-base font-semibold text-ink">Mua thêm và nâng cấp lẻ</h2>
              <DataTable<AddonPurchase>
                rowKey="id"
                loading={loading}
                dataSource={addonOrders}
                total={`${addonOrders.length} giao dịch`}
                columns={[
                  {
                    title: "Ngày tạo",
                    dataIndex: "createdAt",
                    render: (value: string) => <span className="text-ink-2">{formatDate(value, true)}</span>,
                  },
                  {
                    title: "Nội dung",
                    key: "item",
                    render: (_, row) => (
                      <span className="font-medium text-ink">
                        {addonLabel(row)}
                        {row.ledScreen && <span className="font-normal text-ink-3"> · {row.ledScreen.title}</span>}
                      </span>
                    ),
                  },
                  {
                    title: "Số tiền",
                    dataIndex: "price",
                    align: "right",
                    render: (value: number) => <span className="tabular-nums">{formatVnd(value)}</span>,
                  },
                  {
                    title: "Mã chuyển khoản",
                    dataIndex: "paymentCode",
                    render: (value: string | null) => <span className="font-mono text-[13px] text-ink-2">{value ?? "—"}</span>,
                  },
                  {
                    title: "Trạng thái",
                    dataIndex: "paymentStatus",
                    render: (value: AddonPurchase["paymentStatus"]) => (
                      <Tag color={PAYMENT_STATUS[value]?.color} className="m-0! rounded-full!">
                        {PAYMENT_STATUS[value]?.label ?? value}
                      </Tag>
                    ),
                  },
                ]}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-primary/20 bg-primary-soft px-5 py-4.5 lg:col-span-5">
              <div className="flex items-center gap-2 text-[13px] text-ink-2">
                <Crown size={16} className="text-link" /> Gói hiện tại
              </div>
              <div className="mt-2 text-[28px] font-semibold leading-9 text-ink">
                {current?.name || PLAN_NAME[tier]}
              </div>
              <div className="mt-1 text-sm text-ink-2">
                {current && current.price > 0 ? formatVnd(current.price) : "Miễn phí"}
                {me?.planExpiresAt ? ` · Hết hạn ${formatDate(me.planExpiresAt)}` : tier === "FREE" ? " · Không thời hạn" : ""}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {nextTier && (
                  <Button type="primary" shape="round" size="small" onClick={() => setCheckoutTier(nextTier)}>
                    Nâng cấp lên {PLAN_NAME[nextTier]}
                  </Button>
                )}
                {canRenew && (
                  <Button shape="round" size="small" icon={<RefreshCw size={14} />} onClick={() => setCheckoutTier(tier)}>
                    Gia hạn
                  </Button>
                )}
              </div>
            </div>

            <Card
              title="Mức sử dụng"
              className="lg:col-span-7"
              action={
                <Button size="small" shape="round" onClick={() => setTab("addons")}>
                  Mua thêm
                </Button>
              }
            >
              {loading ? (
                <Skeleton active paragraph={{ rows: 2 }} title={false} />
              ) : (
                <div className="flex flex-col gap-4">
                  <UsageMeter icon={Mails} label="Số thiệp" used={data?.invitations.length ?? 0} limit={limits.maxInvitations} />
                  <UsageMeter icon={Eye} label="Lượt xem (tổng các thiệp)" used={views} limit={limits.maxViews} />
                </div>
              )}
            </Card>
          </div>

          <Card title="Chi tiết gói">
            {!current ? (
              <Skeleton active paragraph={{ rows: 3 }} title={false} />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <ul className="m-0 list-none flex flex-col gap-2.5 p-0">
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <ImageIcon size={15} className="text-ink-3" /> {limitText(current.maxImages, "ảnh mỗi thiệp")}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <Eye size={15} className="text-ink-3" /> {limitText(current.maxViews, "lượt xem")}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <UsersRound size={15} className="text-ink-3" />{" "}
                    {limitText(current.maxGuestsPerInvitation ?? 0, "khách mời mỗi thiệp")}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <HeartHandshake size={15} className="text-ink-3" /> {giftShare(current.giftSharePercent)}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <Mails size={15} className="text-ink-3" />
                    {current.storageDurationMonths > 0
                      ? `Lưu thiệp ${current.storageDurationMonths} tháng`
                      : "Lưu thiệp không thời hạn"}
                  </li>
                </ul>
                <ul className="m-0 list-none flex flex-col gap-2.5 p-0">
                  {FEATURES.map((f) => (
                    <Feature key={f.key} on={Boolean(current[f.key])}>
                      {f.label}
                    </Feature>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <div>
            <h2 className="mt-4 mb-3 text-base font-semibold text-ink">So sánh các gói</h2>
            {loading ? (
              <Skeleton active paragraph={{ rows: 4 }} />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {plans.map((plan) => {
                  const isCurrent = plan.tier === tier;
                  return (
                    <div
                      key={plan.id}
                      className={`flex flex-col rounded-2xl border bg-white px-5 py-4.5 ${
                        isCurrent ? "border-primary" : "border-line"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-semibold text-ink">{plan.name}</span>
                        {isCurrent && <Tag color="blue" className="m-0! rounded-full!">Đang dùng</Tag>}
                      </div>
                      <div className="mt-2 text-2xl font-semibold text-ink tabular-nums">
                        {plan.price > 0 ? formatVnd(plan.price) : "Miễn phí"}
                      </div>
                      <ul className="mt-4 mb-5 list-none flex flex-col gap-2 p-0">
                        <Feature on>{limitText(plan.maxInvitations, "thiệp")}</Feature>
                        <Feature on>{limitText(plan.maxViews, "lượt xem")}</Feature>
                        <Feature on>{limitText(plan.maxImages, "ảnh mỗi thiệp")}</Feature>
                        <Feature on>{limitText(plan.maxGuestsPerInvitation ?? 0, "khách mời mỗi thiệp")}</Feature>
                        <Feature on={Boolean(plan.giftSharePercent)}>{plan.giftSharePercent ? giftShare(plan.giftSharePercent) : "Đổi quà tim ra tiền"}</Feature>
                        {FEATURES.map((f) => (
                          <Feature key={f.key} on={Boolean(plan[f.key])}>
                            {f.label}
                          </Feature>
                        ))}
                      </ul>
                      <div className="mt-auto">
                        {isCurrent ? (
                          canRenew ? (
                            <Button block shape="round" onClick={() => setCheckoutTier(plan.tier)}>
                              Gia hạn gói {plan.name}
                            </Button>
                          ) : (
                            <Button block shape="round" disabled>
                              Gói hiện tại
                            </Button>
                          )
                        ) : rank(plan.tier) > rank(tier) ? (
                          <Button block type="primary" shape="round" onClick={() => setCheckoutTier(plan.tier)}>
                            Chọn gói {plan.name}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <CheckoutModal
        tier={openTier}
        renew={openTier !== null && openTier === tier && canRenew}
        onClose={() => {
          setCheckoutTier(null);
          if (wanted) router.replace(pathname, { scroll: false });
          reload();
        }}
        onPaid={handlePaid}
      />
    </>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<Skeleton active />}>
      <PlanContent />
    </Suspense>
  );
}
