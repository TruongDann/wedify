"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Button, Skeleton } from "antd";
import { Banknote, Gift, Heart, History, Landmark, Mails, ScrollText, Wallet } from "lucide-react";
import {
  api,
  fetchInvitations,
  fetchPerInvitation,
  fetchWallet,
  formatNumber,
  formatRelative,
  formatVnd,
  useDashboardQuery,
  type Gift as GiftItem,
  type GiftList,
} from "@/features/dashboard/api";
import { Callout, Card, EmptyState, ErrorState, LinkList, PageHeader, StatCard } from "@/features/dashboard/ui";
import { legalHref } from "@/features/legal/links";

interface GiftRow extends GiftItem {
  invitationTitle: string;
}

interface HeartInfo {
  receivedHearts: number;
  heartBalance: number;
  /** Tiền nhận được cho mỗi tim khi đổi, theo gói hiện tại (0 = gói chưa đổi được) */
  cashoutRateVnd: number;
  sharePercent: number;
  planName: string;
}

export default function GiftsPage() {
  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const invitations = await fetchInvitations();
    const [lists, wallet, hearts] = await Promise.all([
      fetchPerInvitation<GiftList>(invitations, (id) => `/invitations/${id}/gifts`),
      fetchWallet(),
      api<HeartInfo>("/hearts/me").catch(() => null),
    ]);
    const gifts: GiftRow[] = lists.flatMap(({ invitation, data: list }) =>
      (list?.gifts ?? []).map((gift) => ({ ...gift, invitationTitle: invitation.title })),
    );
    return { gifts, wallet, hearts, invitationsWithGifts: lists.filter(({ data: list }) => list?.gifts.length).length };
  });

  const gifts = useMemo(
    () => [...(data?.gifts ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [data],
  );
  const totalValue = gifts.reduce((sum, gift) => sum + Number(gift.amount ?? 0), 0);

  return (
    <>
      <PageHeader title="Quà tặng & mừng cưới" description="Theo dõi quà khách gửi qua thiệp và rút về tài khoản ngân hàng." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          highlight
          icon={Wallet}
          label="Số dư có thể rút"
          loading={loading}
          value={formatVnd(data?.wallet.balance ?? 0)}
          hint={data?.hearts ? `${formatNumber(data.hearts.receivedHearts)} tim chờ quy đổi` : undefined}
          action={
            <Link href="/dashboard/wallet">
              <Button type="primary" shape="round" size="small">
                Xem ví
              </Button>
            </Link>
          }
        />
        <StatCard icon={Gift} label="Quà đã nhận" loading={loading} value={formatNumber(gifts.length)} hint="Từ tất cả thiệp của bạn" />
        <StatCard icon={Banknote} label="Tổng giá trị quà" loading={loading} value={formatVnd(totalValue)} hint="Giá trị khách tặng, gồm chuyển khoản và quà tim" />
        <StatCard icon={Mails} label="Thiệp có quà" loading={loading} value={formatNumber(data?.invitationsWithGifts ?? 0)} hint="Số thiệp đã nhận quà" />
      </div>

      <Callout className="mb-6">
        Quà chuyển khoản đi thẳng vào tài khoản ngân hàng ghi trên thiệp. Quà tim được cộng vào ví Wedify và đổi ra tiền theo
        phần trăm của gói lúc đổi (xem ở <Link href="/dashboard/plan">trang Gói</Link>).
        {data?.hearts &&
          (data.hearts.cashoutRateVnd > 0
            ? ` Gói ${data.hearts.planName} của bạn: 1 tim = ${formatVnd(data.hearts.cashoutRateVnd)}.`
            : ` Nâng cấp gói để đổi tim ra tiền và rút về ngân hàng.`)}{" "}
        <Link href={legalHref("chinh-sach-qua-tang")}>Xem chính sách quà tặng</Link>.
      </Callout>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Quà gần đây" className="lg:col-span-8">
          {loading ? (
            <Skeleton active paragraph={{ rows: 4 }} title={false} />
          ) : gifts.length === 0 ? (
            <EmptyState
              illustration="empty-gifts"
              title="Chưa có quà nào"
              description="Chia sẻ thiệp để khách mời có thể gửi quà và lời chúc ngay trên thiệp."
              action={
                <Link href="/dashboard/invitations">
                  <Button shape="round">Thiệp của tôi</Button>
                </Link>
              }
            />
          ) : (
            <div className="-mx-2 divide-y divide-line-subtle">
              {gifts.slice(0, 12).map((gift) => {
                const isHeart = gift.type !== "BANK_QR";
                return (
                  <div key={gift.id} className="flex items-start gap-3 rounded-lg px-2 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-link">
                      {isHeart ? <Heart size={16} /> : <Banknote size={16} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">{gift.senderName || "Khách mời"}</span>
                        <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                          {isHeart && gift.hearts ? `${formatNumber(gift.hearts)} tim` : formatVnd(gift.amount)}
                        </span>
                      </div>
                      {gift.message && <p className="mt-0.5 mb-0 line-clamp-2 text-[13px] text-ink-2">{gift.message}</p>}
                      <div className="mt-0.5 text-xs text-ink-3">
                        {gift.invitationTitle} · {formatRelative(gift.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="Quản lý" className="self-start lg:col-span-4">
          <LinkList
            items={[
              { href: "/dashboard/wallet", label: "Số dư & giao dịch", icon: Wallet },
              { href: "/dashboard/wallet#withdraw", label: "Tài khoản ngân hàng", icon: Landmark },
              { href: "/dashboard/wallet#history", label: "Lịch sử rút tiền", icon: History },
              { href: legalHref("chinh-sach-qua-tang"), label: "Chính sách quà tặng", icon: ScrollText },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
