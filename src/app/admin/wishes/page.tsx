"use client";

import { useState } from "react";
import { App } from "antd";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { errorText, formatNumber, type Wish } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { send, useAdminList } from "@/features/admin/api";
import { RowMenu, searchField, StatusTag, TimeCell, useConfirmAction } from "@/features/admin/components/cells";

type View = "" | "false" | "true";
type AdminWish = Wish & { invitation: { title: string; slug: string } };

const VIEWS: { key: View; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "false", label: "Đang hiện" },
  { key: "true", label: "Đã ẩn" },
];

export default function AdminWishesPage() {
  const { message } = App.useApp();
  const confirm = useConfirmAction();
  const [view, setView] = useState<View>("");
  const [search, setSearch] = useState("");
  const { items, total, loading, error, reload, pagination } = useAdminList<AdminWish>("/admin/wishes", { search, hidden: view });

  const toggle = async (wish: AdminWish) => {
    try {
      await send("PATCH", `/admin/wishes/${wish.id}/hidden`, { isHidden: !wish.isHidden });
      message.success(wish.isHidden ? "Đã hiện lại lời chúc" : "Đã ẩn lời chúc");
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa đổi được, hãy thử lại"));
    }
  };

  const remove = (wish: AdminWish) =>
    confirm({
      title: "Xoá lời chúc này?",
      content: `Lời chúc của ${wish.guestName} bị xoá vĩnh viễn. Nếu chỉ muốn khách không thấy, hãy chọn Ẩn.`,
      okText: "Xoá lời chúc",
      danger: true,
      done: "Đã xoá lời chúc",
      run: () => send("DELETE", `/admin/wishes/${wish.id}`).then(reload),
    });

  return (
    <>
      <PageHeader title="Lời chúc" description="Lời chúc khách mời để lại trên mọi thiệp. Ẩn những lời có nội dung xấu hoặc quảng cáo." />

      <PageTabs<View> tabs={VIEWS} active={view} onChange={setView} />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar fields={[searchField("Tìm lời chúc", "Tên người gửi, nội dung hoặc tên thiệp…", search, setSearch)]} />

      <DataTable<AdminWish>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} lời chúc`}
        empty={
          <EmptyState
            illustration={search.trim() ? "empty-search" : "empty-wishes"}
            title={search.trim() ? "Không có lời chúc phù hợp" : view === "true" ? "Chưa ẩn lời chúc nào" : "Chưa có lời chúc nào"}
            description={search.trim() ? "Thử từ khoá khác." : "Lời chúc khách mời gửi trên thiệp sẽ hiện ở đây."}
          />
        }
        columns={[
          {
            title: "Người gửi",
            dataIndex: "guestName",
            render: (value: string) => <span className="block max-w-44 truncate font-semibold text-ink">{value}</span>,
          },
          {
            title: "Lời chúc",
            dataIndex: "message",
            render: (value: string) => (
              <span className="line-clamp-3 max-w-96 min-w-52 text-sm break-words whitespace-pre-line text-ink-2">{value}</span>
            ),
          },
          {
            title: "Thiệp",
            key: "invitation",
            render: (_, wish) => <span className="block max-w-52 truncate text-[13px] text-ink-2">{wish.invitation.title}</span>,
          },
          {
            title: "Trạng thái",
            dataIndex: "isHidden",
            render: (hidden: boolean) => (
              <StatusTag status={hidden ? { label: "Đã ẩn", color: "default" } : { label: "Đang hiện", color: "green" }} />
            ),
          },
          { title: "Gửi lúc", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, wish) => (
              <RowMenu
                items={[
                  {
                    key: "toggle",
                    icon: wish.isHidden ? <Eye size={14} /> : <EyeOff size={14} />,
                    label: wish.isHidden ? "Hiện lại" : "Ẩn",
                    onClick: () => void toggle(wish),
                  },
                  { type: "divider" },
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá", onClick: () => remove(wish) },
                ]}
              />
            ),
          },
        ]}
      />
    </>
  );
}
