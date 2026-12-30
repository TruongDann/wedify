"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { App, Button, Dropdown, Input, Select, Skeleton, Tag, type MenuProps } from "antd";
import {
  Activity,
  CalendarDays,
  Copy,
  ExternalLink,
  Eye,
  Mails,
  MessageSquareHeart,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
} from "lucide-react";
import {
  api,
  fetchInvitations,
  formatDate,
  INVITATION_STATUS,
  invitationEditHref,
  useDashboardQuery,
  type Invitation,
} from "@/features/dashboard/api";
import { useDashboardSession } from "@/features/dashboard/session";
import { ViewLimitNotice } from "@/features/dashboard/components/ViewLimitNotice";
import { effectiveLimits } from "@/features/dashboard/addons";
import { InvitationThumb } from "@/features/dashboard/components/InvitationThumb";
import { InvitationActivityDrawer } from "@/features/dashboard/components/InvitationActivityDrawer";
import { EmptyState, ErrorState, PageHeader, UsageMeter } from "@/features/dashboard/ui";
import { Chip } from "@/features/editor/panels/left/ui";

type StatusFilter = "all" | "PUBLISHED" | "DRAFT";
type SortKey = "updated" | "event" | "views";

// Cùng lưới với thư viện mẫu (/dashboard/templates)
const CARD_GRID = "grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-3 xl:grid-cols-4";

const publicPath =(item: Invitation) => `/invitation/${item.slug}`;

export default function InvitationsPage() {
  const router = useRouter();
  const { modal, message } = App.useApp();
  const { me } = useDashboardSession();
  const { data, setData, loading, error, reload } = useDashboardQuery(fetchInvitations);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("updated");
  const [activity, setActivity] = useState<Invitation | null>(null);

  const items = useMemo(() => data ?? [], [data]);
  const totalViews = items.reduce((sum, item) => sum + (item.viewCount ?? 0), 0);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("vi");
    const list = items.filter(
      (item) =>
        (status === "all" || item.status === status) &&
        (!q || `${item.title} ${item.slug}`.toLocaleLowerCase("vi").includes(q)),
    );
    const time = (value?: string | null) => (value ? new Date(value).getTime() : 0);
    return [...list].sort((a, b) =>
      sort === "views"
        ? (b.viewCount ?? 0) - (a.viewCount ?? 0)
        : sort === "event"
          ? time(a.eventDate) - time(b.eventDate)
          : time(b.updatedAt) - time(a.updatedAt),
    );
  }, [items, query, status, sort]);

  const counts = {
    all: items.length,
    PUBLISHED: items.filter((item) => item.status === "PUBLISHED").length,
    DRAFT: items.filter((item) => item.status === "DRAFT").length,
  };

  const copyLink = async (item: Invitation) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${publicPath(item)}`);
      message.success("Đã sao chép link thiệp");
    } catch {
      message.error("Không sao chép được, hãy thử lại");
    }
  };

  const publish = async (item: Invitation) => {
    try {
      const updated = await api<Invitation>(`/invitations/${item.id}/publish`, { method: "POST" });
      setData((list) => list?.map((it) => (it.id === item.id ? { ...it, status: updated.status ?? "PUBLISHED" } : it)) ?? null);
      message.success("Đã xuất bản thiệp");
    } catch (err) {
      message.error(err instanceof Error ? err.message : "Không xuất bản được thiệp");
    }
  };

  const remove = (item: Invitation) =>
    modal.confirm({
      title: "Xoá thiệp này?",
      content: `"${item.title}" cùng khách mời, lời chúc và quà tặng kèm theo sẽ bị xoá vĩnh viễn.`,
      okText: "Xoá thiệp",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await api(`/invitations/${item.id}`, { method: "DELETE" });
          setData((list) => list?.filter((it) => it.id !== item.id) ?? null);
          message.success("Đã xoá thiệp");
        } catch (err) {
          message.error(err instanceof Error ? err.message : "Không xoá được thiệp");
        }
      },
    });

  const menuFor = (item: Invitation): MenuProps["items"] => [
    { key: "edit", icon: <Pencil size={14} />, label: "Sửa thiệp", onClick: () => router.push(invitationEditHref(item)) },
    { key: "guests", icon: <Users size={14} />, label: "Khách mời", onClick: () => router.push(`/dashboard/invitations/${item.id}?tab=guests`) },
    { key: "view", icon: <ExternalLink size={14} />, label: "Xem thiệp", onClick: () => window.open(publicPath(item), "_blank", "noopener,noreferrer") },
    { key: "copy", icon: <Copy size={14} />, label: "Sao chép link", onClick: () => copyLink(item) },
    { key: "activity", icon: <Activity size={14} />, label: "Hoạt động & quà tặng", onClick: () => setActivity(item) },
    ...(item.status !== "PUBLISHED"
      ? [{ key: "publish", icon: <Send size={14} />, label: "Xuất bản", onClick: () => publish(item) }]
      : []),
    { type: "divider" as const },
    { key: "delete", icon: <Trash2 size={14} />, label: "Xoá thiệp", danger: true, onClick: () => remove(item) },
  ];

  return (
    <>
      <PageHeader
        title="Thiệp của tôi"
        description="Quản lý thiệp, trạng thái và link chia sẻ cho từng sự kiện."
        action={
          <Link href="/dashboard/templates">
            <Button type="primary" shape="round" icon={<Plus size={16} />}>
              Tạo thiệp mới
            </Button>
          </Link>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}
      <ViewLimitNotice views={totalViews} limit={effectiveLimits(me).maxViews} />

      <div className="mb-5 grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white px-5 py-4 md:grid-cols-2">
        <UsageMeter icon={Mails} label="Số thiệp" used={items.length} limit={effectiveLimits(me).maxInvitations} />
        <UsageMeter icon={Eye} label="Lượt xem" used={totalViews} limit={effectiveLimits(me).maxViews} />
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          <Chip active={status === "all"} onClick={() => setStatus("all")}>Tất cả {counts.all}</Chip>
          <Chip active={status === "PUBLISHED"} onClick={() => setStatus("PUBLISHED")}>Đang mở {counts.PUBLISHED}</Chip>
          <Chip active={status === "DRAFT"} onClick={() => setStatus("DRAFT")}>Nháp {counts.DRAFT}</Chip>
        </div>
        <div className="flex gap-2">
          <Input
            allowClear
            prefix={<Search size={15} className="text-ink-3" />}
            placeholder="Tìm theo tên thiệp"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="md:w-64!"
          />
          <Select<SortKey>
            value={sort}
            onChange={setSort}
            className="w-40 shrink-0"
            options={[
              { value: "updated", label: "Sửa gần nhất" },
              { value: "event", label: "Ngày tổ chức" },
              { value: "views", label: "Nhiều lượt xem" },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className={CARD_GRID}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <Skeleton.Node active className="aspect-3/4! h-auto! w-full! rounded-2xl!" />
              <Skeleton active title={false} paragraph={{ rows: 2 }} className="mt-3!" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState
            illustration="empty-invitations"
            title="Bạn chưa có thiệp nào"
            description="Chọn một mẫu thiệp, điền thông tin và gửi tới những người thương."
            action={
              <Link href="/dashboard/templates">
                <Button shape="round">Khám phá mẫu thiệp</Button>
              </Link>
            }
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState illustration="empty-search" title="Không có thiệp phù hợp" description="Thử đổi từ khoá hoặc bộ lọc trạng thái." />
        </div>
      ) : (
        <div className={CARD_GRID}>
          {visible.map((item) => {
            const tag = INVITATION_STATUS[item.status] ?? { label: item.status, color: "default" };
            return (
              <article key={item.id} className="group min-w-0">
                <div className="relative aspect-3/4 overflow-hidden rounded-2xl border border-line bg-surface-muted transition-colors group-hover:border-line-strong">
                  <Link href={`/dashboard/invitations/${item.id}`} aria-label={`Quản lý thiệp ${item.title}`} className="block h-full w-full">
                    <InvitationThumb
                      item={item}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <Tag color={tag.color} className="pointer-events-none absolute! top-2.5 left-2.5 m-0! rounded-full!">
                    {tag.label}
                  </Tag>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink/55 to-transparent opacity-0 transition-opacity duration-200 md:group-hover:opacity-100 md:group-focus-within:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 hidden gap-2 p-3 md:flex md:translate-y-2 md:opacity-0 md:transition md:duration-200 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
                    <Button
                      shape="round"
                      className="min-w-0 flex-1 px-2!"
                      onClick={() => window.open(publicPath(item), "_blank", "noopener,noreferrer")}
                    >
                      Xem thiệp
                    </Button>
                    <Button
                      shape="round"
                      type="primary"
                      className="min-w-0 flex-1 px-2!"
                      onClick={() => router.push(invitationEditHref(item))}
                    >
                      Sửa thiệp
                    </Button>
                  </div>
                </div>

                <div className="mt-3 px-0.5">
                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/invitations/${item.id}`} className="min-w-0 flex-1">
                      <h3 className="m-0 truncate text-[15px] font-semibold leading-[22px] text-ink">{item.title}</h3>
                    </Link>
                    <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items: menuFor(item) }}>
                      <button
                        type="button"
                        aria-label="Thao tác với thiệp"
                        title="Thao tác"
                        className="-my-1.5 -mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-surface-muted transition-colors"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </Dropdown>
                  </div>
                  {/* Một dòng 20px như dòng loại thiệp ở thư viện mẫu, để hai loại card cao bằng nhau */}
                  <div className="flex items-center gap-x-3 overflow-hidden whitespace-nowrap text-[13px] leading-5 text-ink-3">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {item.eventDate ? formatDate(item.eventDate) : "Chưa có ngày"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye size={13} /> {item.viewCount ?? 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquareHeart size={13} /> {item._count?.wishes ?? 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={13} /> {item._count?.guests ?? 0}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <InvitationActivityDrawer
        invitationId={activity?.id ?? null}
        title={activity?.title}
        onClose={() => setActivity(null)}
      />
    </>
  );
}
