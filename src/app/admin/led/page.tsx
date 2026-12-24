"use client";

import { useState } from "react";
import { Tag } from "antd";
import { ExternalLink, Trash2 } from "lucide-react";
import { formatNumber } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, useAdminList, type AdminUserRef } from "@/features/admin/api";
import { RowMenu, searchField, TimeCell, useConfirmAction, UserCell } from "@/features/admin/components/cells";

type Kind = "led" | "video";

interface AdminScreen {
  id: string;
  kind: Kind;
  title: string;
  width: number;
  height: number;
  upgradedAt: string | null;
  updatedAt: string;
  user: AdminUserRef;
}

const TABS: { key: Kind; label: string }[] = [
  { key: "led", label: "Màn hình LED" },
  { key: "video", label: "Video dạm ngõ" },
];

export default function AdminLedPage() {
  const confirm = useConfirmAction();
  const [kind, setKind] = useState<Kind>("led");
  const [search, setSearch] = useState("");
  const { items, total, loading, error, reload, pagination } = useAdminList<AdminScreen>("/admin/led-screens", { search, kind });
  const noun = kind === "led" ? "màn hình" : "video";

  const remove = (item: AdminScreen) =>
    confirm({
      title: `Xoá ${noun} này?`,
      content: `"${item.title}" bị xoá vĩnh viễn, đường dẫn trình chiếu cũng ngừng hoạt động.`,
      okText: "Xoá",
      danger: true,
      done: `Đã xoá ${noun}`,
      run: () => send("DELETE", `/admin/led-screens/${item.id}`).then(reload),
    });

  return (
    <>
      <PageHeader title="Video & màn hình LED" description="Video dạm ngõ và nội dung trình chiếu tiệc cưới khách đã tạo." />

      <PageTabs<Kind> tabs={TABS} active={kind} onChange={setKind} />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar fields={[searchField(`Tìm ${noun}`, "Tên hoặc email người tạo…", search, setSearch)]} />

      <DataTable<AdminScreen>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} ${noun}`}
        empty={
          <EmptyState
            illustration={search.trim() ? "empty-search" : kind === "led" ? "led-screen" : "video-engagement"}
            title={search.trim() ? `Không có ${noun} phù hợp` : `Chưa có ${noun} nào`}
            description={search.trim() ? "Thử từ khoá khác." : `Khi khách tạo ${noun}, bản đó sẽ hiện ở đây.`}
          />
        }
        columns={[
          {
            title: "Tên",
            key: "title",
            render: (_, item) => (
              <div className="max-w-72">
                <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
                <span className="block text-xs text-ink-3 tabular-nums">
                  {item.width} × {item.height}
                </span>
              </div>
            ),
          },
          { title: "Người tạo", key: "user", render: (_, item) => <UserCell user={item.user} /> },
          {
            title: "Nâng cấp lẻ",
            dataIndex: "upgradedAt",
            render: (value: string | null) =>
              value ? <Tag color="purple" className="m-0! rounded-full!">Đã nâng cấp</Tag> : <span className="text-ink-4">—</span>,
          },
          { title: "Cập nhật", dataIndex: "updatedAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, item) => (
              <RowMenu
                items={[
                  {
                    key: "open",
                    icon: <ExternalLink size={14} />,
                    label: (
                      <a href={`/led/${item.id}`} target="_blank" rel="noopener noreferrer">
                        Mở trang trình chiếu
                      </a>
                    ),
                  },
                  { type: "divider" },
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: `Xoá ${noun}`, onClick: () => remove(item) },
                ]}
              />
            ),
          },
        ]}
      />
    </>
  );
}
