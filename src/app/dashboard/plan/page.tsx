"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Modal, Skeleton, Tag } from "antd";
import { Check, Crown, Eye, Image as ImageIcon, Mails, Minus } from "lucide-react";
import {
  api,
  fetchInvitations,
  formatDate,
  formatNumber,
  formatVnd,
  PLAN_NAME,
  useDashboardQuery,
  type PlanInfo,
} from "@/features/dashboard/api";
import { useDashboardSession } from "@/features/dashboard/session";
import { PLAN_TIER_ORDER } from "@/lib/auth";
import { Card, EmptyState, ErrorState, PageHeader, PageTabs, UsageMeter } from "@/features/dashboard/ui";

type Tab = "features" | "history";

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

export default function PlanPage() {
  const { me, tier } = useDashboardSession();
  const [tab, setTab] = useState<Tab>("features");
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const [plans, invitations] = await Promise.all([api<PlanInfo[]>("/plans"), fetchInvitations()]);
    return { plans, invitations };
  });

  const plans = data?.plans ?? [];
  const current = me?.plan ?? plans.find((plan) => plan.tier === tier) ?? null;
  const views = (data?.invitations ?? []).reduce((sum, item) => sum + (item.viewCount ?? 0), 0);
  const isTop = tier === PLAN_TIER_ORDER[PLAN_TIER_ORDER.length - 1];

  return (
    <>
      <PageHeader
        title="Gói dịch vụ của tôi"
        description="Xem gói đang dùng, hạn mức và so sánh các gói."
        action={
          !isTop && (
            <Button type="primary" shape="round" icon={<Crown size={16} />} onClick={() => setUpgradeOpen(true)}>
              Nâng cấp gói
            </Button>
          )
        }
      />

      <PageTabs<Tab>
        tabs={[
          { key: "features", label: "Tính năng gói" },
          { key: "history", label: "Lịch sử" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      {tab === "history" ? (
        <Card>
          <EmptyState
            illustration="empty-history"
            title="Chưa có giao dịch nào"
            description="Các lần mua và gia hạn gói sẽ được lưu tại đây."
          />
        </Card>
      ) : (
        <div className="space-y-4">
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
              {!isTop && (
                <Button type="primary" shape="round" size="small" className="mt-4" onClick={() => setUpgradeOpen(true)}>
                  Nâng cấp gói
                </Button>
              )}
            </div>

            <Card title="Mức sử dụng" className="lg:col-span-7">
              {loading ? (
                <Skeleton active paragraph={{ rows: 2 }} title={false} />
              ) : (
                <div className="space-y-4">
                  <UsageMeter icon={Mails} label="Số thiệp" used={data?.invitations.length ?? 0} limit={current?.maxInvitations} />
                  <UsageMeter icon={Eye} label="Lượt xem (tổng các thiệp)" used={views} limit={current?.maxViews} />
                </div>
              )}
            </Card>
          </div>

          <Card title="Chi tiết gói">
            {!current ? (
              <Skeleton active paragraph={{ rows: 3 }} title={false} />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <ul className="m-0 list-none space-y-2.5 p-0">
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <ImageIcon size={15} className="text-ink-3" /> {limitText(current.maxImages, "ảnh mỗi thiệp")}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <Eye size={15} className="text-ink-3" /> {limitText(current.maxViews, "lượt xem")}
                  </li>
                  <li className="flex items-center gap-2 text-sm text-ink">
                    <Mails size={15} className="text-ink-3" />
                    {current.storageDurationMonths > 0
                      ? `Lưu thiệp ${current.storageDurationMonths} tháng`
                      : "Lưu thiệp không thời hạn"}
                  </li>
                </ul>
                <ul className="m-0 list-none space-y-2.5 p-0">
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
                      <ul className="mt-4 mb-5 list-none space-y-2 p-0">
                        <Feature on>{limitText(plan.maxInvitations, "thiệp")}</Feature>
                        <Feature on>{limitText(plan.maxViews, "lượt xem")}</Feature>
                        <Feature on>{limitText(plan.maxImages, "ảnh mỗi thiệp")}</Feature>
                        {FEATURES.map((f) => (
                          <Feature key={f.key} on={Boolean(plan[f.key])}>
                            {f.label}
                          </Feature>
                        ))}
                      </ul>
                      <div className="mt-auto">
                        {isCurrent ? (
                          <Button block shape="round" disabled>
                            Gói hiện tại
                          </Button>
                        ) : PLAN_TIER_ORDER.indexOf(plan.tier) > PLAN_TIER_ORDER.indexOf(tier) ? (
                          <Button block type="primary" shape="round" onClick={() => setUpgradeOpen(true)}>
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

      <Modal title="Nâng cấp gói" open={upgradeOpen} onCancel={() => setUpgradeOpen(false)} footer={null} centered>
        <p className="text-sm text-ink-2">
          Thanh toán online đang được hoàn thiện. Gửi yêu cầu nâng cấp cho Wedify, chúng tôi sẽ liên hệ và kích hoạt gói cho bạn.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button onClick={() => setUpgradeOpen(false)}>Để sau</Button>
          <Link href="/dashboard/feedback?type=upgrade">
            <Button type="primary">Gửi yêu cầu nâng cấp</Button>
          </Link>
        </div>
      </Modal>
    </>
  );
}
