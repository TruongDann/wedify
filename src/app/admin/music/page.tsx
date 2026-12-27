"use client";

import { useState } from "react";
import { App, Button, Form, Input, Modal, Select, Switch } from "antd";
import { Eye, EyeOff, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { errorText, formatNumber } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader } from "@/features/dashboard/ui";
import { useAudioPreview } from "@/features/editor/shared/useAudioPreview";
import { formatDuration, MUSIC_CATEGORY, type MusicCategory, type MusicTrack } from "@/features/music/library";
import { send, useAdminList } from "@/features/admin/api";
import { AddMusicModal, categoryOptions } from "@/features/admin/components/AddMusicModal";
import { RowMenu, searchField, StatusTag, TimeCell, useConfirmAction } from "@/features/admin/components/cells";

interface AdminMusicTrack extends MusicTrack {
  license: string;
  isActive: boolean;
  createdAt: string;
}

type MusicForm = Pick<AdminMusicTrack, "name" | "artist" | "category" | "license" | "isActive">;

export default function AdminMusicPage() {
  const { message } = App.useApp();
  const confirm = useConfirmAction();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<MusicCategory | "">("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<AdminMusicTrack | null>(null);
  const [saving, setSaving] = useState(false);
  const preview = useAudioPreview(60);
  const { data, items, total, loading, error, reload, pagination, filtered } = useAdminList<AdminMusicTrack>("/admin/music", {
    search,
    category,
  });

  const update = async (id: string, body: Partial<MusicForm>, done: string) => {
    setSaving(true);
    try {
      await send("PATCH", `/admin/music/${id}`, body);
      message.success(done);
      setEditing(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const remove = (track: AdminMusicTrack) =>
    confirm({
      title: `Xoá “${track.name}” khỏi thư viện?`,
      content: "Khách không chọn được bài này nữa. Thiệp và màn hình LED đang dùng bài vẫn phát bình thường.",
      okText: "Xoá bài",
      danger: true,
      done: "Đã xoá bài khỏi thư viện",
      run: async () => {
        if (preview.playing === track.src) preview.stop();
        await send("DELETE", `/admin/music/${track.id}`);
        await reload();
      },
    });

  return (
    <>
      <PageHeader
        title="Thư viện nhạc"
        description="Nhạc nền khách chọn được trong trình sửa thiệp, video và màn hình LED."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} onClick={() => setAdding(true)}>
            Thêm nhạc
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar
        fields={[
          searchField("Tìm bài", "Tên bài, ca sĩ…", search, setSearch),
          {
            label: "Nhóm",
            control: (
              <Select<MusicCategory | "">
                value={category}
                onChange={setCategory}
                className="w-full"
                options={[{ value: "", label: "Mọi nhóm" }, ...categoryOptions]}
              />
            ),
          },
        ]}
      />

      <DataTable<AdminMusicTrack>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={data ? `${formatNumber(total)} bài` : undefined}
        empty={
          filtered ? (
            <EmptyState illustration="empty-search" title="Không tìm thấy bài nào" description="Thử từ khoá khác hoặc bỏ bớt bộ lọc." />
          ) : (
            <EmptyState title="Thư viện chưa có bài nào" description="Thêm những bài Wedify có quyền sử dụng để khách chọn làm nhạc nền." />
          )
        }
        columns={[
          {
            title: "Bài hát",
            key: "name",
            render: (_, track) => {
              const playing = preview.playing === track.src;
              return (
                <span className="flex max-w-80 min-w-52 items-center gap-3">
                  <Button
                    shape="circle"
                    type={playing ? "primary" : "default"}
                    className="shrink-0"
                    aria-label={playing ? `Dừng nghe ${track.name}` : `Nghe thử ${track.name}`}
                    icon={playing ? <Pause size={14} /> : <Play size={14} />}
                    onClick={() => preview.toggle(track.src)}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{track.name}</span>
                    <span className="block truncate text-xs text-ink-3">{track.artist}</span>
                  </span>
                </span>
              );
            },
          },
          { title: "Nhóm", dataIndex: "category", render: (value: MusicCategory) => <span className="whitespace-nowrap">{MUSIC_CATEGORY[value]}</span> },
          {
            title: "Độ dài",
            dataIndex: "duration",
            align: "right",
            render: (value: number) => <span className="tabular-nums">{formatDuration(value)}</span>,
          },
          {
            title: "Quyền sử dụng",
            dataIndex: "license",
            render: (value: string) => (
              <span className="line-clamp-2 max-w-64 min-w-40 text-[13px] text-ink-2" title={value}>
                {value}
              </span>
            ),
          },
          {
            title: "Trạng thái",
            dataIndex: "isActive",
            render: (active: boolean) => (
              <StatusTag status={active ? { label: "Đang hiện", color: "green" } : { label: "Đang ẩn", color: "default" }} />
            ),
          },
          { title: "Ngày thêm", dataIndex: "createdAt", responsive: ["xl"], render: (value: string) => <TimeCell value={value} /> },
          {
            title: "",
            key: "actions",
            width: 56,
            render: (_, track) => (
              <RowMenu
                label={`Thao tác với ${track.name}`}
                items={[
                  { key: "edit", icon: <Pencil size={14} />, label: "Sửa thông tin", onClick: () => setEditing(track) },
                  track.isActive
                    ? {
                        key: "hide",
                        icon: <EyeOff size={14} />,
                        label: "Ẩn khỏi thư viện",
                        onClick: () => void update(track.id, { isActive: false }, "Đã ẩn bài khỏi thư viện"),
                      }
                    : {
                        key: "show",
                        icon: <Eye size={14} />,
                        label: "Hiện trong thư viện",
                        onClick: () => void update(track.id, { isActive: true }, "Bài đã hiện trong thư viện"),
                      },
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá bài", onClick: () => remove(track) },
                ]}
              />
            ),
          },
        ]}
      />

      {adding && <AddMusicModal onClose={() => setAdding(false)} onSaved={() => void reload()} />}

      <Modal title="Sửa thông tin bài" open={editing !== null} onCancel={() => setEditing(null)} footer={null} destroyOnHidden>
        {editing && (
          <Form<MusicForm>
            layout="vertical"
            requiredMark={false}
            disabled={saving}
            className="mt-4"
            initialValues={editing}
            onFinish={(values) => update(editing.id, values, "Đã lưu thông tin bài")}
          >
            <Form.Item label="Tên bài" name="name" rules={[{ required: true, whitespace: true, message: "Hãy nhập tên bài" }]}>
              <Input maxLength={120} />
            </Form.Item>
            <Form.Item
              label="Ca sĩ hoặc tác giả"
              name="artist"
              rules={[{ required: true, whitespace: true, message: "Hãy nhập ca sĩ hoặc tác giả" }]}
            >
              <Input maxLength={120} />
            </Form.Item>
            <Form.Item label="Nhóm" name="category">
              <Select<MusicCategory> options={categoryOptions} />
            </Form.Item>
            <Form.Item
              label="Quyền sử dụng"
              name="license"
              extra="Chỉ quản trị viên thấy."
              rules={[{ required: true, whitespace: true, message: "Hãy ghi quyền sử dụng" }]}
            >
              <Input maxLength={300} />
            </Form.Item>
            <Form.Item label="Hiện trong thư viện" name="isActive" valuePropName="checked">
              <Switch />
            </Form.Item>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEditing(null)} disabled={false}>
                Huỷ
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                Lưu
              </Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}
