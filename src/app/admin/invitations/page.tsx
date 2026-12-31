"use client";

import { useState } from "react";
import { Select } from "antd";
import { EyeOff, ExternalLink, Trash2 } from "lucide-react";
import { formatDate, formatNumber } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader } from "@/features/dashboard/ui";
import { ADMIN_INVITATION_STATUS, send, useAdminList, type AdminInvitation } from "@/features/admin/api";
import { RowMenu, searchField, StatusTag, TimeCell, useConfirmAction, UserCell } from "@/features/admin/components/cells";

export default function AdminInvitationsPage() {
  const confirm = useConfirmAction();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const { items, total, loading, error, reload, pagination, filtered } = useAdminList<AdminInvitation>("/admin/invitations", {
    search,
    status,
  });

  const unpublish = (item: AdminInvitation) =>
    confirm({
      title: "Gỡ thiệp này xuống?",
      content: `Khách mời không mở được "${item.title}" nữa. Thiệp về bản nháp, chủ thiệp vẫn sửa và xuất bản lại được.`,
      okText: "Gỡ xuống",
      danger: true,
      done: "Đã gỡ thiệp xuống",
      run: () => send("PATCH", `/admin/invitations/${item.id}`, { status: "DRAFT" }).then(reload),
    });

  const remove = (item: AdminInvitation) =>
    confirm({
      title: "Xoá thiệp này?",
      content: `"${item.title}" cùng ${formatNumber(item._count.guests)} khách mời, ${formatNumber(item._count.wishes)} lời chúc và ${formatNumber(item._count.gifts)} món quà bị xoá vĩnh viễn, không khôi phục được.`,
      okText: "Xoá thiệp",
      danger: true,
      done: "Đã xoá thiệp",
      run: () => send("DELETE", `/admin/invitations/${item.id}`).then(reload),
    });

  return (
    <>
      <PageHeader title="Thiệp online" description="Thiệp của mọi khách. Gỡ xuống khi nội dung vi phạm hoặc chủ thiệp nhờ." />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar
        fields={[
          searchField("Tìm thiệp", "Tên thiệp, đường dẫn hoặc email chủ thiệp…", search, setSearch),
          {
            label: "Trạng thái",
            control: (
              <Select
                value={status}
                onChange={setStatus}
                className="w-full"
                options={[
                  { value: "", label: "Mọi trạng thái" },
                  ...Object.entries(ADMIN_INVITATION_STATUS).map(([value, { label }]) => ({ value, label })),
                ]}
              />
            ),
          },
        ]}
      />

      <DataTable<AdminInvitation>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} thiệp`}
        empty={
          <EmptyState
            illustration={filtered ? "empty-search" : "empty-invitations"}
            title={filtered ? "Không có thiệp phù hợp" : "Chưa có thiệp nào"}
            description={filtered ? "Thử đổi từ khoá hoặc trạng thái." : "Thiệp khách tạo sẽ hiện ở đây."}
          />
        }
        columns={[
          {
            title: "Thiệp",
            key: "title",
            render: (_, item) => (
              <div className="max-w-64">
                <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
                <span className="block truncate text-xs text-ink-3">/{item.slug}</span>
              </div>
            ),
          },
          { title: "Chủ thiệp", key: "user", render: (_, item) => <UserCell user={item.user} /> },
          {
            title: "Ngày tổ chức",
            dataIndex: "eventDate",
            render: (value: string | null) => <span className="text-[13px] whitespace-nowrap">{formatDate(value) || "—"}</span>,
          },
          {
            title: "Lượt xem",
            dataIndex: "viewCount",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatNumber(value)}</span>,
          },
          {
            title: "Lời chúc",
            key: "wishes",
            align: "right",
            render: (_, item) => <span className="tabular-nums">{formatNumber(item._count.wishes)}</span>,
          },
          {
            title: "Trạng thái",
            key: "status",
            render: (_, item) => <StatusTag status={ADMIN_INVITATION_STATUS[item.status]} fallback={item.status} />,
          },
          { title: "Cập nhật", dataIndex: "updatedAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, item) => (
              <RowMenu
                items={[
                  ...(item.status === "PUBLISHED"
                    ? [
                        {
                          key: "open",
                          icon: <ExternalLink size={14} />,
                          label: (
                            <a href={`/invitation/${item.slug}`} target="_blank" rel="noopener noreferrer">
                              Mở thiệp
                            </a>
                          ),
                        },
                        { key: "unpublish", icon: <EyeOff size={14} />, label: "Gỡ xuống", onClick: () => unpublish(item) },
                        { type: "divider" as const },
                      ]
                    : []),
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá thiệp", onClick: () => remove(item) },
                ]}
              />
            ),
          },
        ]}
      />
    </>
  );
}
