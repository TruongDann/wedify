"use client";

import { useState } from "react";
import Link from "next/link";
import { Segmented, Skeleton } from "antd";
import {
  ArrowLeftRight,
  Banknote,
  Crown,
  Heart,
  LifeBuoy,
  MessageSquarePlus,
  PackagePlus,
  Share2,
  UserX,
  type LucideIcon,
} from "lucide-react";
import {
  api,
  formatNumber,
  formatRelative,
  formatVnd,
  PAYMENT_STATUS,
  useDashboardQuery,
  type PaymentStatus,
} from "@/features/dashboard/api";
import { displayName, useDashboardSession } from "@/features/dashboard/session";
import { Card, CardLink, EmptyState, ErrorState, LinkList, PageHeader, StatRow } from "@/features/dashboard/ui";
import type { AdminUserRef } from "@/features/admin/api";
import { StatusTag } from "@/features/admin/components/cells";
import { RevenueChart, type RevenueDay } from "@/features/admin/components/RevenueChart";

type Days = 7 | 30 | 90;

interface Overview {
  revenue: {
    days: number;
    series: RevenueDay[];
    totals: { plans: number; addons: number; hearts: number };
    total: number;
    previous: number;
  };
  metrics: { users: number; newUsers: number; paidUsers: number; invitations: number; published: number; views: number };
  pending: {
    withdrawals: number;
    withdrawalAmount: number;
    transactions: number;
    tickets: number;
    feedback: number;
    affiliates: number;
    deletions: number;
  };
  recentUsers: (AdminUserRef & { createdAt: string })[];
  recentOrders: {
    id: string;
    amountPaid: number;
    paymentStatus: PaymentStatus;
    createdAt: string;
    user: AdminUserRef;
    plan: { name: string };
  }[];
}

const SOURCES: { key: keyof Overview["revenue"]["totals"]; label: string; icon: LucideIcon }[] = [
  { key: "plans", label: "Gói dịch vụ", icon: Crown },
  { key: "addons", label: "Mua thêm", icon: PackagePlus },
  { key: "hearts", label: "Nạp tim", icon: Heart },
];

/** "Tăng 20% so với 30 ngày trước đó" */
const compare = ({ total, previous, days }: Overview["revenue"]) => {
  if (!previous) return total ? `Chưa có doanh thu ở ${days} ngày trước đó để so sánh` : `Chưa có doanh thu trong ${days} ngày qua`;
  const change = Math.round(((total - previous) / previous) * 100);
  if (change === 0) return `Bằng ${days} ngày trước đó (${formatVnd(previous)})`;
  return `${change > 0 ? "Tăng" : "Giảm"} ${formatNumber(Math.abs(change))}% so với ${days} ngày trước đó (${formatVnd(previous)})`;
};

export default function AdminOverviewPage() {
  const { me } = useDashboardSession();
  const [days, setDays] = useState<Days>(30);
  const { data, loading, error, reload } = useDashboardQuery(() => api<Overview>(`/admin/dashboard?days=${days}`), [days]);
  const first = loading && !data;
  const pending = data?.pending;

  return (
    <>
      <PageHeader
        title={`Chào ${displayName(me)}`}
        description="Doanh thu, khách hàng và những việc đang chờ bạn xử lý."
        action={
          <Segmented<Days>
            value={days}
            onChange={setDays}
            options={[
              { value: 7, label: "7 ngày" },
              { value: 30, label: "30 ngày" },
              { value: 90, label: "90 ngày" },
            ]}
          />
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <StatRow
        loading={first}
        items={[
          { label: `Người dùng mới (${days} ngày)`, value: formatNumber(data?.metrics.newUsers ?? 0) },
          { label: "Tổng người dùng", value: formatNumber(data?.metrics.users ?? 0) },
          { label: "Đang dùng gói trả phí", value: formatNumber(data?.metrics.paidUsers ?? 0) },
          { label: "Thiệp đang mở", value: formatNumber(data?.metrics.published ?? 0) },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <Card
            title="Doanh thu"
            description={data ? compare(data.revenue) : undefined}
            action={<CardLink href="/admin/orders">Đơn hàng</CardLink>}
          >
            {first ? (
              <Skeleton active paragraph={{ rows: 5 }} title={false} />
            ) : (
              data && (
                <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
                  <div className="mb-4 text-[28px] leading-9 font-semibold text-ink tabular-nums">
                    {formatVnd(data.revenue.total)}
                  </div>
                  <RevenueChart series={data.revenue.series} />
                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-line-subtle pt-4 sm:grid-cols-3">
                    {SOURCES.map(({ key, label, icon: Icon }) => (
                      <div key={key} className="flex items-center justify-between gap-2 sm:block">
                        <div className="flex items-center gap-1.5 text-[13px] text-ink-2">
                          <Icon size={14} className="text-ink-3" /> {label}
                        </div>
                        <div className="text-[15px] font-semibold text-ink tabular-nums sm:mt-1">
                          {formatVnd(data.revenue.totals[key])}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </Card>

          <Card title="Đơn gói gần đây" action={<CardLink href="/admin/orders">Tất cả đơn</CardLink>}>
            {first ? (
              <Skeleton active paragraph={{ rows: 3 }} title={false} />
            ) : !data?.recentOrders.length ? (
              <EmptyState illustration="empty-history" title="Chưa có đơn nào" description="Đơn mua và gia hạn gói sẽ hiện ở đây." />
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {data.recentOrders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/admin/users/${order.user.id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-subtle"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink">{order.user.name || order.user.email}</div>
                      <div className="mt-0.5 truncate text-xs text-ink-3">
                        Gói {order.plan.name} · {formatRelative(order.createdAt)}
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">{formatVnd(order.amountPaid)}</span>
                    <StatusTag status={PAYMENT_STATUS[order.paymentStatus]} />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          <Card
            title="Cần xử lý"
            description={pending?.withdrawalAmount ? `${formatVnd(pending.withdrawalAmount)} đang chờ chuyển cho khách` : undefined}
          >
            {first ? (
              <Skeleton active paragraph={{ rows: 5 }} title={false} />
            ) : (
              <LinkList
                items={[
                  { href: "/admin/withdrawals", label: "Yêu cầu rút tiền", icon: Banknote, extra: pending?.withdrawals ?? 0 },
                  { href: "/admin/transactions", label: "Chuyển khoản chưa khớp", icon: ArrowLeftRight, extra: pending?.transactions ?? 0 },
                  { href: "/admin/support", label: "Yêu cầu hỗ trợ", icon: LifeBuoy, extra: pending?.tickets ?? 0 },
                  { href: "/admin/feedback", label: "Góp ý mới", icon: MessageSquarePlus, extra: pending?.feedback ?? 0 },
                  { href: "/admin/users?state=deleting", label: "Yêu cầu xoá tài khoản", icon: UserX, extra: pending?.deletions ?? 0 },
                  { href: "/admin/affiliates", label: "Cộng tác viên chờ duyệt", icon: Share2, extra: pending?.affiliates ?? 0 },
                ]}
              />
            )}
          </Card>

          <Card title="Người dùng mới" action={<CardLink href="/admin/users">Tất cả</CardLink>}>
            {first ? (
              <Skeleton active paragraph={{ rows: 4 }} title={false} />
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {(data?.recentUsers ?? []).map((user) => (
                  <Link
                    key={user.id}
                    href={`/admin/users/${user.id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-subtle"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-ink">{user.name || user.email.split("@")[0]}</div>
                      <div className="truncate text-xs text-ink-3">{user.email}</div>
                    </div>
                    <span className="shrink-0 text-xs text-ink-4">{formatRelative(user.createdAt)}</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
