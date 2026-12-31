"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { App, Button, Input, Select, Switch, Tooltip } from "antd";
import { Search } from "lucide-react";
import {
  api,
  fetchInvitations,
  fetchPerInvitation,
  formatDate,
  formatNumber,
  formatRelative,
  useDashboardQuery,
  type Wish,
} from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, StatRow } from "@/features/dashboard/ui";

type Period = "all" | "7d" | "30d";
type Sort = "newest" | "oldest";

interface WishRow extends Wish {
  invitationTitle: string;
}

const PERIOD_DAYS: Record<Period, number | null> = { all: null, "7d": 7, "30d": 30 };

export default function WishesPage() {
  const { message } = App.useApp();
  const [query, setQuery] = useState("");
  const [invitationId, setInvitationId] = useState<string>("all");
  const [period, setPeriod] = useState<Period>("all");
  // Mốc "bây giờ" để lọc theo khoảng thời gian: lấy khi mở trang và mỗi lần đổi khoảng (render phải thuần, không gọi Date.now())
  const [now, setNow] = useState(() => Date.now());
  const changePeriod = (value: Period) => {
    setPeriod(value);
    setNow(Date.now());
  };
  const [sort, setSort] = useState<Sort>("newest");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const { data, setData, loading, error, reload } = useDashboardQuery(async () => {
    const invitations = await fetchInvitations();
    const results = await fetchPerInvitation<Wish[]>(invitations, (id) => `/invitations/${id}/wishes`);
    const wishes: WishRow[] = results.flatMap(({ invitation, data: list }) =>
      (list ?? []).map((wish) => ({ ...wish, invitationTitle: invitation.title })),
    );
    return { invitations, wishes };
  });

  const wishes = useMemo(() => data?.wishes ?? [], [data]);

  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("vi");
    const days = PERIOD_DAYS[period];
    const since = days ? now - days * 86_400_000 : 0;
    return wishes
      .filter(
        (wish) =>
          (invitationId === "all" || wish.invitationId === invitationId) &&
          new Date(wish.createdAt).getTime() >= since &&
          (!q || `${wish.guestName} ${wish.message} ${wish.invitationTitle}`.toLocaleLowerCase("vi").includes(q)),
      )
      .sort((a, b) => {
        const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return sort === "newest" ? diff : -diff;
      });
  }, [wishes, query, invitationId, period, sort, now]);

  const latest = wishes.reduce<string | null>(
    (max, wish) => (!max || wish.createdAt > max ? wish.createdAt : max),
    null,
  );

  const toggleHidden = async (wish: WishRow, hidden: boolean) => {
    setPendingId(wish.id);
    try {
      await api(`/wishes/${wish.id}/hidden`, { method: "PATCH", body: JSON.stringify({ isHidden: hidden }) });
      setData((current) =>
        current
          ? { ...current, wishes: current.wishes.map((w) => (w.id === wish.id ? { ...w, isHidden: hidden } : w)) }
          : current,
      );
      message.success(hidden ? "Đã ẩn lời chúc khỏi thiệp" : "Lời chúc đã hiện lại trên thiệp");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Không cập nhật được lời chúc");
    } finally {
      setPendingId(null);
    }
  };

  return (
    <>
      <PageHeader title="Hộp lời chúc" description="Đọc lại những lời chúc từ khách mời, ở tất cả thiệp của bạn." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <StatRow
        loading={loading}
        items={[
          { label: "Lời chúc đã nhận", value: formatNumber(wishes.length) },
          { label: "Thiệp có lời chúc", value: formatNumber(new Set(wishes.map((w) => w.invitationId)).size) },
          { label: "Đang ẩn", value: formatNumber(wishes.filter((w) => w.isHidden).length) },
          { label: "Nhận gần nhất", value: latest ? formatRelative(latest) : "Chưa có" },
        ]}
      />

      <FilterBar
        fields={[
          {
            label: "Tìm lời chúc",
            wide: true,
            control: (
              <Input
                allowClear
                prefix={<Search size={15} className="text-ink-3" />}
                placeholder="Tên người gửi, nội dung hoặc tên thiệp…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            ),
          },
          {
            label: "Thiệp",
            control: (
              <Select
                value={invitationId}
                onChange={setInvitationId}
                className="w-full"
                options={[
                  { value: "all", label: "Tất cả thiệp" },
                  ...(data?.invitations ?? []).map((item) => ({ value: item.id, label: item.title })),
                ]}
              />
            ),
          },
          {
            label: "Thời gian",
            control: (
              <Select<Period>
                value={period}
                onChange={changePeriod}
                className="w-full"
                options={[
                  { value: "all", label: "Mọi lúc" },
                  { value: "7d", label: "7 ngày qua" },
                  { value: "30d", label: "30 ngày qua" },
                ]}
              />
            ),
          },
          {
            label: "Sắp xếp",
            control: (
              <Select<Sort>
                value={sort}
                onChange={setSort}
                className="w-full"
                options={[
                  { value: "newest", label: "Mới nhất" },
                  { value: "oldest", label: "Cũ nhất" },
                ]}
              />
            ),
          },
        ]}
      />

      <DataTable<WishRow>
        rowKey="id"
        loading={loading}
        dataSource={rows}
        total={`${formatNumber(rows.length)} lời chúc`}
        empty={
          <EmptyState
            illustration={wishes.length ? "empty-search" : "empty-wishes"}
            title={wishes.length ? "Không có lời chúc phù hợp" : "Chưa có lời chúc nào"}
            description={
              wishes.length
                ? "Thử đổi từ khoá hoặc bộ lọc."
                : "Lời chúc khách gửi qua các thiệp sẽ được lưu tại đây."
            }
            action={
              wishes.length ? undefined : (
                <Link href="/dashboard/invitations">
                  <Button shape="round">Thiệp của tôi</Button>
                </Link>
              )
            }
          />
        }
        columns={[
          {
            title: "Người gửi",
            dataIndex: "guestName",
            width: 180,
            render: (name: string) => <span className="font-semibold text-ink">{name}</span>,
          },
          {
            title: "Lời chúc",
            dataIndex: "message",
            render: (text: string, wish) => (
              <p className={`m-0 max-w-md whitespace-pre-line text-sm ${wish.isHidden ? "text-ink-4 line-through" : "text-ink-2"}`}>
                {text}
              </p>
            ),
          },
          {
            title: "Thiệp",
            dataIndex: "invitationTitle",
            width: 200,
            render: (title: string) => <span className="text-[13px] text-ink-3">{title}</span>,
          },
          {
            title: "Thời gian",
            dataIndex: "createdAt",
            width: 150,
            render: (value: string) => (
              <Tooltip title={formatDate(value, true)}>
                <span className="text-[13px] text-ink-3">{formatRelative(value)}</span>
              </Tooltip>
            ),
          },
          {
            title: "Hiện trên thiệp",
            key: "visible",
            width: 130,
            align: "center",
            render: (_, wish) => (
              <Switch
                size="small"
                checked={!wish.isHidden}
                loading={pendingId === wish.id}
                aria-label={wish.isHidden ? "Hiện lời chúc" : "Ẩn lời chúc"}
                onChange={(checked) => toggleHidden(wish, !checked)}
              />
            ),
          },
        ]}
      />
    </>
  );
}
