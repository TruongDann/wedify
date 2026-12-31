"use client";

import Link from "next/link";
import { Button, Skeleton, Tag } from "antd";
import {
  CalendarCheck,
  Eye,
  Gift,
  Heart,
  LayoutTemplate,
  Mails,
  MessageSquareHeart,
  PlaySquare,
  Plus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  fetchInvitations,
  fetchPerInvitation,
  fetchWallet,
  formatDate,
  formatVnd,
  INVITATION_STATUS,
  invitationEditHref,
  PLAN_NAME,
  useDashboardQuery,
  type GiftList,
  type RsvpStats,
} from "@/features/dashboard/api";
import { displayName, useDashboardSession } from "@/features/dashboard/session";
import { effectiveLimits } from "@/features/dashboard/addons";
import { ViewLimitNotice } from "@/features/dashboard/components/ViewLimitNotice";
import { InvitationThumb } from "@/features/dashboard/components/InvitationThumb";
import { Card, CardLink, EmptyState, ErrorState, Illustration, LinkList, PageHeader, UsageMeter } from "@/features/dashboard/ui";

const SHORTCUTS: { href: string; label: string; description: string; icon: LucideIcon; external?: boolean }[] = [
  { href: "/dashboard/templates", label: "Mẫu thiết kế", description: "Tìm mẫu cho lời mời của bạn", icon: LayoutTemplate },
  { href: "/dashboard/templates?tab=favorite", label: "Mẫu yêu thích", description: "Xem lại những mẫu đã lưu", icon: Heart },
  { href: "/dashboard/invitations", label: "Thiệp thực tế", description: "Thiệp bạn đã tạo và chia sẻ", icon: Mails },
  { href: "https://www.youtube.com/results?search_query=wedify", label: "Video hướng dẫn", description: "Cách tạo thiệp trên YouTube", icon: PlaySquare, external: true },
];

export default function DashboardOverviewPage() {
  const { me, tier } = useDashboardSession();

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const [invitations, wallet] = await Promise.all([fetchInvitations(), fetchWallet()]);
    const [gifts, rsvp] = await Promise.all([
      fetchPerInvitation<GiftList>(invitations, (id) => `/invitations/${id}/gifts`),
      fetchPerInvitation<RsvpStats>(invitations, (id) => `/invitations/${id}/rsvp-stats`),
    ]);
    return {
      invitations,
      wallet,
      wishCount: invitations.reduce((sum, item) => sum + (item._count?.wishes ?? 0), 0),
      giftCount: gifts.reduce((sum, { data }) => sum + (data?.gifts.length ?? 0), 0),
      attendingCount: rsvp.reduce((sum, { data }) => sum + (data?.attending ?? 0), 0),
      viewCount: invitations.reduce((sum, item) => sum + (item.viewCount ?? 0), 0),
    };
  });

  const recent = data?.invitations.slice(0, 3) ?? [];
  const plan = me?.plan;
  const limits = effectiveLimits(me);

  return (
    <>
      <PageHeader
        title={`Chào ${displayName(me)}`}
        description="Theo dõi thiệp, lời chúc, quà mừng và khách tham dự ở một nơi."
        action={
          <Link href="/dashboard/templates">
            <Button type="primary" shape="round" icon={<Plus size={16} />}>
              Tạo thiệp mới
            </Button>
          </Link>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}
      <ViewLimitNotice views={data?.viewCount ?? 0} limit={limits.maxViews} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <Card title="Thiệp gần đây" action={<CardLink href="/dashboard/invitations">Tất cả thiệp</CardLink>}>
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : recent.length === 0 ? (
              <div className="flex items-center gap-4 rounded-xl bg-surface-subtle p-5">
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-ink">Bắt đầu với lời mời đầu tiên của bạn</div>
                  <p className="mt-1 mb-3.5 text-[13px] text-ink-3">
                    Chọn một mẫu thiệp, điền thông tin và gửi tới những người thương.
                  </p>
                  <Link href="/dashboard/templates">
                    <Button shape="round" size="small">
                      Khám phá mẫu thiệp
                    </Button>
                  </Link>
                </div>
                <Illustration name="welcome-rings" size={104} className="hidden sm:block" />
              </div>
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {recent.map((item) => {
                  const status = INVITATION_STATUS[item.status] ?? { label: item.status, color: "default" };
                  return (
                    <Link
                      key={item.id}
                      href={invitationEditHref(item)}
                      className="flex items-center gap-3.5 rounded-lg px-2 py-2.5 hover:bg-surface-subtle transition-colors"
                    >
                      <InvitationThumb item={item} className="h-14 w-11 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-ink">{item.title}</div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-ink-3">
                          <span>{item.eventDate ? formatDate(item.eventDate) : "Chưa có ngày tổ chức"}</span>
                          <span className="flex items-center gap-1">
                            <Eye size={12} /> {item.viewCount ?? 0}
                          </span>
                        </div>
                      </div>
                      <Tag color={status.color} className="m-0! rounded-full!">
                        {status.label}
                      </Tag>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            title="Hạn mức & gói"
            description={plan ? `Gói ${plan.name || PLAN_NAME[tier]}` : undefined}
            action={
              <div className="flex gap-2">
                <Link href="/dashboard/addons">
                  <Button size="small" shape="round">
                    Mua thêm
                  </Button>
                </Link>
                <Link href="/dashboard/plan">
                  <Button size="small" shape="round">
                    Quản lý gói
                  </Button>
                </Link>
              </div>
            }
          >
            {loading ? (
              <Skeleton active paragraph={{ rows: 1 }} title={false} />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <UsageMeter icon={Mails} label="Thiệp" used={data?.invitations.length ?? 0} limit={limits.maxInvitations} />
                <UsageMeter icon={Eye} label="Lượt xem" used={data?.viewCount ?? 0} limit={limits.maxViews} />
              </div>
            )}
          </Card>

          <Card title="Lối tắt">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {SHORTCUTS.map(({ href, label, description, icon: Icon, external }) => (
                <Link
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-surface-subtle transition-colors"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-link">
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{label}</span>
                    <span className="block truncate text-xs text-ink-3">{description}</span>
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <Card title="Từ những người thương">
            {loading ? (
              <Skeleton active paragraph={{ rows: 3 }} title={false} />
            ) : (
              <LinkList
                items={[
                  { href: "/dashboard/wishes", label: "Lời chúc", icon: MessageSquareHeart, extra: data?.wishCount ?? 0 },
                  { href: "/dashboard/gifts", label: "Quà tặng", icon: Gift, extra: data?.giftCount ?? 0 },
                  { href: "/dashboard/rsvp", label: "Tham dự", icon: CalendarCheck, extra: data?.attendingCount ?? 0 },
                  { href: "/dashboard/wallet", label: "Ví", icon: Wallet, extra: formatVnd(data?.wallet.balance ?? 0) },
                ]}
              />
            )}
          </Card>

          {tier !== "PREMIUM" && (
            <Card>
              <EmptyState
                illustration="upgrade-premium"
                title="Mở khoá toàn bộ mẫu thiệp"
                description="Nâng cấp để dùng mẫu cao cấp, nhạc và font riêng, bỏ logo Wedify trên thiệp."
                className="py-4!"
                action={
                  <Link href="/dashboard/plan">
                    <Button type="primary" shape="round" size="small">
                      Xem các gói
                    </Button>
                  </Link>
                }
              />
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
