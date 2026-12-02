"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Input, Select, Skeleton } from "antd";
import { ChevronRight, Search } from "lucide-react";
import {
  fetchInvitations,
  fetchPerInvitation,
  formatDate,
  formatNumber,
  useDashboardQuery,
  type RsvpStats,
} from "@/features/dashboard/api";
import { InvitationThumb } from "@/features/dashboard/components/InvitationThumb";
import { EmptyState, ErrorState, FilterBar, PageHeader, StatRow } from "@/features/dashboard/ui";
import { Chip } from "@/features/editor/panels/left/ui";

type Filter = "all" | "responded" | "none";
type Sort = "responses" | "event" | "name";

const responded = (stats: RsvpStats | null) => (stats ? stats.attending + stats.notAttending : 0);

export default function RsvpPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("responses");

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const invitations = await fetchInvitations();
    return fetchPerInvitation<RsvpStats>(invitations, (id) => `/invitations/${id}/rsvp-stats`);
  });

  const rows = useMemo(() => data ?? [], [data]);
  const totals = rows.reduce(
    (sum, { data: stats }) => ({
      responses: sum.responses + responded(stats),
      attending: sum.attending + (stats?.attending ?? 0),
      people: sum.people + (stats?.totalAttendeesIncludingCompanions ?? 0),
      invitations: sum.invitations + (responded(stats) > 0 ? 1 : 0),
    }),
    { responses: 0, attending: 0, people: 0, invitations: 0 },
  );

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("vi");
    return rows
      .filter(({ invitation, data: stats }) => {
        const has = responded(stats) > 0;
        if (filter === "responded" && !has) return false;
        if (filter === "none" && has) return false;
        return !q || invitation.title.toLocaleLowerCase("vi").includes(q);
      })
      .sort((a, b) => {
        if (sort === "name") return a.invitation.title.localeCompare(b.invitation.title, "vi");
        if (sort === "event") return (a.invitation.eventDate ?? "9").localeCompare(b.invitation.eventDate ?? "9");
        return responded(b.data) - responded(a.data);
      });
  }, [rows, query, filter, sort]);

  const respondedCount = rows.filter(({ data: stats }) => responded(stats) > 0).length;

  return (
    <>
      <PageHeader title="Phản hồi tham dự" description="Xem khách nào sẽ tới dự, theo từng thiệp." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <StatRow
        loading={loading}
        items={[
          { label: "Phản hồi", value: formatNumber(totals.responses) },
          { label: "Xác nhận tham dự", value: formatNumber(totals.attending) },
          { label: "Người dự kiến", value: formatNumber(totals.people) },
          { label: "Thiệp có phản hồi", value: formatNumber(totals.invitations) },
        ]}
      />

      <FilterBar
        fields={[
          {
            label: "Tìm thiệp",
            wide: true,
            control: (
              <Input
                allowClear
                prefix={<Search size={15} className="text-ink-3" />}
                placeholder="Tên thiệp…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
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
                  { value: "responses", label: "Nhiều phản hồi" },
                  { value: "event", label: "Ngày cưới" },
                  { value: "name", label: "Tên thiệp" },
                ]}
              />
            ),
          },
        ]}
        chips={
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            <Chip active={filter === "all"} onClick={() => setFilter("all")}>Tất cả {rows.length}</Chip>
            <Chip active={filter === "responded"} onClick={() => setFilter("responded")}>Có phản hồi {respondedCount}</Chip>
            <Chip active={filter === "none"} onClick={() => setFilter("none")}>Chưa có phản hồi {rows.length - respondedCount}</Chip>
          </div>
        }
      />

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1].map((i) => (
            <div key={i} className="rounded-2xl border border-line bg-white p-4">
              <Skeleton active avatar paragraph={{ rows: 1 }} />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState
            illustration={rows.length ? "empty-search" : "empty-rsvp"}
            title={rows.length ? "Không có thiệp phù hợp" : "Chưa có thiệp nào"}
            description={
              rows.length
                ? "Thử đổi từ khoá hoặc bộ lọc."
                : "Tạo thiệp và thêm khách mời để nhận phản hồi tham dự."
            }
            action={
              rows.length ? undefined : (
                <Link href="/dashboard/templates">
                  <Button shape="round">Tạo thiệp mới</Button>
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map(({ invitation, data: stats }) => (
            <Link
              key={invitation.id}
              href={`/dashboard/invitations/${invitation.id}?tab=guests`}
              className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-line-strong sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <InvitationThumb item={invitation} className="h-14 w-11 shrink-0 rounded-lg" />
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-semibold text-ink">{invitation.title}</div>
                  <div className="mt-0.5 text-xs text-ink-3">
                    {invitation.eventDate ? formatDate(invitation.eventDate) : "Chưa có ngày cưới"} ·{" "}
                    {formatNumber(stats?.total ?? 0)} khách mời
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 text-center sm:w-[380px]">
                {[
                  { label: "Tham dự", value: stats?.attending ?? 0 },
                  { label: "Không đến", value: stats?.notAttending ?? 0 },
                  { label: "Chưa trả lời", value: stats?.pending ?? 0 },
                  { label: "Tổng người", value: stats?.totalAttendeesIncludingCompanions ?? 0 },
                ].map((cell) => (
                  <div key={cell.label}>
                    <div className="text-lg font-semibold text-ink tabular-nums">{formatNumber(cell.value)}</div>
                    <div className="text-[11.5px] text-ink-3">{cell.label}</div>
                  </div>
                ))}
              </div>
              <ChevronRight size={18} className="hidden shrink-0 text-ink-4 sm:block" />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
