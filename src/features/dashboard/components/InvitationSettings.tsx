"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { App, Button, Skeleton, Switch } from "antd";
import {
  CalendarClock,
  CopyPlus,
  Eye,
  Globe,
  Lock,
  Trash2,
} from "lucide-react";
import {
  api,
  errorText,
  fetchInvitations,
  formatDate,
  formatNumber,
  PLAN_NAME,
  useDashboardQuery,
  type Invitation,
} from "@/features/dashboard/api";
import { useDashboardSession } from "@/features/dashboard/session";
import { effectiveLimits } from "@/features/dashboard/addons";
import { Card } from "@/features/dashboard/ui";
import { SlugSettings } from "@/features/dashboard/components/SlugSettings";

/** Bản ghi đầy đủ từ GET /invitations/:id (thêm các trường danh sách không có). */
type InvitationDetail = Invitation & {
  expiresAt?: string | null;
  templateId?: string | null;
  contentJson?: Record<string, unknown> | null;
};

const DAY = 24 * 60 * 60 * 1000;

/** Thanh tiến độ mảnh; gần chạm (80%) và đã chạm giới hạn đổi màu trạng thái. */
function Meter({ percent }: { percent: number }) {
  const value = Math.max(0, Math.min(100, percent));
  const tone =
    value >= 100 ? "bg-red-500" : value >= 80 ? "bg-amber-500" : "bg-primary";
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full ${tone} transition-[width] duration-500`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function QuotaBlock({
  icon: Icon,
  label,
  headline,
  percentLabel,
  percent,
  rows,
}: {
  icon: typeof Eye;
  label: string;
  headline: string;
  percentLabel: string;
  percent: number;
  rows: [string, string][];
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface-subtle p-4">
      <div className="flex items-center gap-2 text-[13px] text-ink-2">
        <Icon size={15} className="text-ink-3" />
        {label}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold leading-8 text-ink tabular-nums">
          {headline}
        </span>
        <span className="text-xs text-ink-3">{percentLabel}</span>
      </div>
      <Meter percent={percent} />
      <dl className="m-0 flex flex-col gap-1 text-[13px]">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-2">
            <dt className="text-ink-3">{term}</dt>
            <dd className="m-0 font-medium text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function InvitationSettings({
  invitation,
  onChange,
  onDelete,
}: {
  invitation: InvitationDetail;
  onChange: (next: InvitationDetail) => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { me } = useDashboardSession();
  const { data: all, loading: loadingAll } =
    useDashboardQuery(fetchInvitations);
  const [toggling, setToggling] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  // Mốc "bây giờ" cho thời hạn thiệp, lấy một lần khi mở (render phải thuần, không gọi Date.now())
  const [now] = useState(() => Date.now());
  const isPublished = invitation.status === "PUBLISHED";

  // Bật / tắt công khai
  const setPublished = async (next: boolean) => {
    setToggling(true);
    try {
      const updated = await api<InvitationDetail>(
        `/invitations/${invitation.id}/${next ? "publish" : "unpublish"}`,
        { method: "POST" },
      );
      onChange({
        ...invitation,
        status: updated.status,
        expiresAt: updated.expiresAt ?? invitation.expiresAt,
      });
      message.success(
        next
          ? "Đã mở thiệp cho khách"
          : "Đã tắt công khai, khách tạm thời không xem được thiệp",
      );
    } catch (err) {
      message.error(errorText(err, "Không đổi được trạng thái thiệp"));
    } finally {
      setToggling(false);
    }
  };

  const confirmUnpublish = () =>
    modal.confirm({
      title: "Tắt công khai thiệp?",
      content:
        "Khách mở đường dẫn sẽ thấy thiệp chưa được công bố cho tới khi bạn bật lại. Khách mời, lời chúc và quà tặng vẫn được giữ.",
      okText: "Tắt công khai",
      cancelText: "Huỷ",
      onOk: () => setPublished(false),
    });

  // Nhân bản: tạo thiệp nháp mới từ nội dung hiện tại (khách mời, lời chúc không đi kèm)
  const duplicate = async () => {
    setDuplicating(true);
    try {
      const profile = { ...(invitation.profileJson ?? {}) };
      const copy = await api<Invitation>("/invitations", {
        method: "POST",
        body: JSON.stringify({
          title: `${invitation.title} (bản sao)`,
          templateId: invitation.templateId ?? undefined,
          eventDate: invitation.eventDate ?? undefined,
          location: invitation.location ?? undefined,
          profileJson: profile,
          contentJson: invitation.contentJson ?? {},
        }),
      });
      message.success("Đã tạo bản sao");
      router.push(`/dashboard/invitations/${copy.id}`);
    } catch (err) {
      message.error(errorText(err, "Không tạo được bản sao, hãy thử lại"));
    } finally {
      setDuplicating(false);
    }
  };

  // Lượt xem: tổng các thiệp của tài khoản so với hạn mức (gói + mua thêm)
  const accountViews = (all ?? []).reduce(
    (sum, item) => sum + (item.viewCount ?? 0),
    0,
  );
  const maxViews = effectiveLimits(me).maxViews ?? 0;
  const viewsPercent = maxViews ? (accountViews / maxViews) * 100 : 0;

  // Thời hạn: từ ngày tạo tới expiresAt (đặt khi xuất bản theo gói)
  const created = invitation.createdAt
    ? new Date(invitation.createdAt).getTime()
    : null;
  const expires = invitation.expiresAt
    ? new Date(invitation.expiresAt).getTime()
    : null;
  const daysLeft = expires
    ? Math.max(0, Math.ceil((expires - now) / DAY))
    : null;
  const timePercent =
    created && expires && expires > created
      ? ((now - created) / (expires - created)) * 100
      : 0;
  const planName = me?.plan
    ? (PLAN_NAME[me.plan.tier] ?? me.plan.name)
    : "Free";

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-4">
        <Card
          title="Quyền truy cập"
          description="Chọn khi nào khách mời có thể xem thiệp."
        >
          <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isPublished ? "bg-primary-soft" : "bg-surface-muted"}`}
            >
              {isPublished ? (
                <Globe size={17} className="text-link" />
              ) : (
                <Lock size={17} className="text-ink-3" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink">
                Công khai thiệp
              </div>
              <div className="text-[13px] text-ink-3">
                {isPublished
                  ? "Đang mở cho khách có đường dẫn."
                  : "Đang tắt — khách mở đường dẫn sẽ chưa xem được thiệp."}
              </div>
            </div>
            <Switch
              checked={isPublished}
              loading={toggling}
              aria-label="Công khai thiệp"
              onChange={(next) =>
                next ? setPublished(true) : confirmUnpublish()
              }
            />
          </div>
        </Card>

        <SlugSettings invitation={invitation} onChange={onChange} />

        <Card
          title="Thời hạn & lượt xem"
          description="Theo dõi thời gian lưu thiệp và hạn mức của tài khoản."
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {loadingAll ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <QuotaBlock
                icon={Eye}
                label="Lượt xem tài khoản"
                headline={
                  maxViews
                    ? `Còn ${formatNumber(Math.max(0, maxViews - accountViews))}`
                    : "Không giới hạn"
                }
                percentLabel={
                  maxViews ? `Đã dùng ${Math.round(viewsPercent)}%` : ""
                }
                percent={viewsPercent}
                rows={[
                  [
                    "Lượt xem thiệp này",
                    formatNumber(invitation.viewCount ?? 0),
                  ],
                  [
                    "Giới hạn",
                    maxViews ? formatNumber(maxViews) : "Không giới hạn",
                  ],
                ]}
              />
            )}
            <QuotaBlock
              icon={CalendarClock}
              label="Thời hạn thiệp"
              headline={
                daysLeft === null
                  ? "Chưa bắt đầu"
                  : daysLeft === 0
                    ? "Đã hết hạn"
                    : `Còn ${formatNumber(daysLeft)} ngày`
              }
              percentLabel={
                expires
                  ? `Đã qua ${Math.round(Math.min(100, timePercent))}%`
                  : "Tính từ khi xuất bản"
              }
              percent={timePercent}
              rows={[
                ["Ngày tạo", formatDate(invitation.createdAt) || "—"],
                [
                  "Hết hạn",
                  expires
                    ? formatDate(invitation.expiresAt)
                    : "Sau khi xuất bản",
                ],
              ]}
            />
          </div>
          <div className="mt-3 flex flex-col gap-3 rounded-xl bg-primary-soft/60 px-4 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink">
                Cần thêm thời gian hoặc lượt xem?
              </div>
              <div className="text-[13px] text-ink-3">
                Gói hiện tại:{" "}
                <span className="font-medium text-ink-2">{planName}</span>
              </div>
            </div>
            <Link href="/dashboard/plan">
              <Button type="primary" shape="round">
                Nâng cấp gói
              </Button>
            </Link>
          </div>
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card
          title="Bản sao thiệp"
          description="Tạo một thiết kế mới từ thiệp hiện tại."
          action={
            <Button
              shape="round"
              icon={<CopyPlus size={16} />}
              loading={duplicating}
              onClick={duplicate}
            >
              Nhân bản
            </Button>
          }
        >
          <div className="text-[13px] text-ink-3">
            Bản gốc được giữ nguyên sau khi nhân bản. Khách mời và lời chúc
            không được sao chép.
          </div>
        </Card>

        <Card
          title="Xoá thiệp"
          description="Xoá vĩnh viễn thiệp này. Thao tác không thể hoàn tác."
          action={
            <Button
              danger
              shape="round"
              icon={<Trash2 size={16} />}
              onClick={onDelete}
            >
              Xoá thiệp
            </Button>
          }
        />
      </div>
    </div>
  );
}
