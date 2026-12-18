"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Segmented, Skeleton } from "antd";
import { CheckCheck } from "lucide-react";
import { errorText, fetchInvitations, formatDate, useDashboardQuery, type Invitation } from "@/features/dashboard/api";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  NOTIFICATION_TYPE,
  NOTIFICATION_TYPES,
  publishUnreadCount,
  type AppNotification,
  type NotificationType,
} from "@/features/dashboard/notifications";
import { NotificationItem } from "@/features/dashboard/components/NotificationItem";
import { Card, EmptyState, ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";

type Filter = "ALL" | NotificationType;
type ReadFilter = "all" | "unread";

const TABS: { key: Filter; label: string }[] = [
  { key: "ALL", label: "Tất cả" },
  ...NOTIFICATION_TYPES.map((key) => ({ key, label: NOTIFICATION_TYPE[key].label })),
];

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export default function ActivitiesPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [type, setType] = useState<Filter>("ALL");
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [loadingMore, setLoadingMore] = useState(false);
  // Mốc "hôm nay" để chia nhóm theo ngày (render phải thuần, không gọi Date.now())
  const [today] = useState(() => startOfDay(new Date()));

  const query = { type: type === "ALL" ? undefined : type, unread: readFilter === "unread" };
  const { data, setData, loading, error, reload } = useDashboardQuery(
    () => fetchNotifications(query),
    [type, readFilter],
  );
  // Tên thiệp để hiện cạnh thông báo; lỗi thì bỏ qua, danh sách vẫn dùng được
  const { data: invitations } = useDashboardQuery(() => fetchInvitations().catch(() => [] as Invitation[]));
  const titles = useMemo(
    () => new Map((invitations ?? []).map((item) => [item.id, item.title])),
    [invitations],
  );

  const unreadCount = data?.unreadCount ?? 0;
  const stale = loading ? "pointer-events-none opacity-60 transition-opacity" : "transition-opacity";
  useEffect(() => {
    if (data) publishUnreadCount(data.unreadCount);
  }, [data]);

  const groups = useMemo(() => {
    const result: { label: string; items: AppNotification[] }[] = [];
    for (const item of data?.items ?? []) {
      const day = startOfDay(new Date(item.createdAt));
      const label = day === today ? "Hôm nay" : day === today - 86_400_000 ? "Hôm qua" : formatDate(item.createdAt);
      const last = result[result.length - 1];
      if (last?.label === label) last.items.push(item);
      else result.push({ label, items: [item] });
    }
    return result;
  }, [data, today]);

  const markRead = (ids: string[] | "all", unread: number) =>
    setData((current) => {
      if (!current) return current;
      const readAt = new Date().toISOString();
      return {
        ...current,
        unreadCount: unread,
        items: current.items.map((n) => (!n.readAt && (ids === "all" || ids.includes(n.id)) ? { ...n, readAt } : n)),
      };
    });

  const openItem = (item: AppNotification) => {
    if (!item.readAt) {
      markRead([item.id], Math.max(0, unreadCount - 1));
      markNotificationRead(item.id)
        .then((result) => publishUnreadCount(result.unreadCount))
        .catch(() => undefined);
    }
    if (item.link) router.push(item.link);
  };

  const readAll = async () => {
    try {
      const result = await markAllNotificationsRead();
      markRead("all", result.unreadCount);
      message.success("Đã đánh dấu tất cả là đã đọc");
    } catch (err) {
      message.error(errorText(err, "Không thể cập nhật, hãy thử lại."));
    }
  };

  const loadMore = async () => {
    if (!data) return;
    setLoadingMore(true);
    try {
      const next = await fetchNotifications({ ...query, page: data.page + 1 });
      setData((current) => {
        if (!current) return current;
        const seen = new Set(current.items.map((n) => n.id));
        return { ...next, items: [...current.items, ...next.items.filter((n) => !seen.has(n.id))] };
      });
    } catch (err) {
      message.error(errorText(err));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Hoạt động"
        description="Lời chúc, xác nhận tham dự, quà tặng, thanh toán và trả lời hỗ trợ mới nhất của bạn."
        action={
          // Một hàng cả trên điện thoại: nút rút gọn thành "Đọc hết" ở màn hẹp
          <div className="flex items-center gap-2">
            <Segmented<ReadFilter>
              value={readFilter}
              onChange={setReadFilter}
              options={[
                { value: "all", label: "Tất cả" },
                { value: "unread", label: unreadCount > 0 ? `Chưa đọc (${unreadCount})` : "Chưa đọc" },
              ]}
            />
            <Button
              shape="round"
              icon={<CheckCheck size={16} />}
              disabled={unreadCount === 0}
              onClick={readAll}
              aria-label="Đánh dấu đã đọc hết"
            >
              <span className="sm:hidden">Đọc hết</span>
              <span className="hidden sm:inline">Đánh dấu đã đọc hết</span>
            </Button>
          </div>
        }
      />

      <PageTabs tabs={TABS} active={type} onChange={setType} />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        // Skeleton chỉ ở lần tải đầu; đổi tab / bộ lọc thì giữ nội dung cũ, làm mờ trong lúc tải
        <Card>
          <Skeleton active avatar={{ size: 36 }} paragraph={{ rows: 1 }} />
          <Skeleton active avatar={{ size: 36 }} paragraph={{ rows: 1 }} />
          <Skeleton active avatar={{ size: 36 }} paragraph={{ rows: 1 }} />
        </Card>
      ) : data.items.length === 0 ? (
        <Card className={stale}>
          <EmptyState
            illustration="empty-notifications"
            title={readFilter === "unread" ? "Bạn đã đọc hết thông báo" : "Chưa có hoạt động nào"}
            description={
              type === "ALL"
                ? "Khi khách gửi lời chúc, xác nhận tham dự hay tặng quà, bạn sẽ thấy ở đây."
                : `Chưa có thông báo nào trong mục ${NOTIFICATION_TYPE[type].label.toLocaleLowerCase("vi")}.`
            }
          />
        </Card>
      ) : (
        <Card className={`px-2.5! py-3! sm:px-3.5! ${stale}`}>
          {groups.map((group) => (
            <div key={group.label} className="mb-2 last:mb-0">
              <div className="px-3 pt-1 pb-1.5 text-[13px] font-semibold text-ink-3">{group.label}</div>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    invitationTitle={item.invitationId ? titles.get(item.invitationId) : undefined}
                    onOpen={openItem}
                  />
                ))}
              </div>
            </div>
          ))}
          {data.items.length < data.total && (
            <div className="flex justify-center pt-3 pb-1">
              <Button shape="round" loading={loadingMore} onClick={loadMore}>
                Xem thêm
              </Button>
            </div>
          )}
        </Card>
      )}
    </>
  );
}
