"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { App, Button, Form, Input, Modal, Select, Tag } from "antd";
import { Plus } from "lucide-react";
import { errorText, formatDate, formatNumber } from "@/features/dashboard/api";
import { DataTable, EmptyState, ErrorState, FilterBar, PageHeader } from "@/features/dashboard/ui";
import { activePlan, send, useAdminList, type AdminUser, type UserRole } from "@/features/admin/api";
import { searchField, TierTag, TimeCell, UserCell } from "@/features/admin/components/cells";

type StateFilter = "" | "locked" | "admin" | "deleting";

const STATES: { value: StateFilter; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "locked", label: "Đang khoá" },
  { value: "deleting", label: "Yêu cầu xoá" },
  { value: "admin", label: "Quản trị viên" },
];

interface UserForm {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  role: UserRole;
}

function UsersContent() {
  const router = useRouter();
  const { message } = App.useApp();
  const requested = useSearchParams().get("state");
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("");
  const [state, setState] = useState<StateFilter>(() => STATES.find((item) => item.value === requested)?.value ?? "");
  // Mốc để biết gói còn hạn hay không (render phải thuần, không gọi Date.now())
  const [now] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm<UserForm>();

  const { items, total, loading, error, reload, pagination, filtered } = useAdminList<AdminUser>("/users", { search, tier, state });

  const create = async (values: UserForm) => {
    setSaving(true);
    try {
      const user = await send<{ id: string }>("POST", "/admin/users", {
        ...values,
        email: values.email.trim(),
        name: values.name?.trim() || undefined,
        phone: values.phone?.trim() || undefined,
      });
      message.success("Đã tạo tài khoản");
      setOpen(false);
      router.push(`/admin/users/${user.id}`);
    } catch (err) {
      message.error(errorText(err, "Chưa tạo được tài khoản, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Người dùng"
        description="Tìm tài khoản, xem gói đang dùng và mở hồ sơ để hỗ trợ khách."
        action={
          <Button type="primary" shape="round" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Thêm người dùng
          </Button>
        }
      />

      {error && <ErrorState message={error} onRetry={reload} />}

      <FilterBar
        fields={[
          searchField("Tìm người dùng", "Tên, email hoặc số điện thoại…", search, setSearch),
          {
            label: "Gói đang dùng",
            control: (
              <Select
                value={tier}
                onChange={setTier}
                className="w-full"
                options={[
                  { value: "", label: "Mọi gói" },
                  { value: "FREE", label: "Free" },
                  { value: "BASIC", label: "Basic" },
                  { value: "PREMIUM", label: "Premium" },
                ]}
              />
            ),
          },
          {
            label: "Trạng thái",
            control: <Select<StateFilter> value={state} onChange={setState} className="w-full" options={STATES} />,
          },
        ]}
      />

      <DataTable<AdminUser>
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        total={`${formatNumber(total)} người dùng`}
        empty={
          <EmptyState
            illustration={filtered ? "empty-search" : "empty-invitations"}
            title={filtered ? "Không có người dùng phù hợp" : "Chưa có người dùng nào"}
            description={filtered ? "Thử đổi từ khoá hoặc bộ lọc." : "Tài khoản khách đăng ký sẽ hiện ở đây."}
          />
        }
        columns={[
          { title: "Người dùng", key: "user", render: (_, user) => <UserCell user={user} /> },
          {
            title: "Gói",
            key: "plan",
            render: (_, user) => {
              const active = activePlan(user, now);
              return (
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <TierTag tier={active} />
                  {active !== "FREE" && user.planExpiresAt && (
                    <span className="text-xs text-ink-3">đến {formatDate(user.planExpiresAt)}</span>
                  )}
                </span>
              );
            },
          },
          {
            title: "Thiệp",
            key: "invitations",
            align: "right",
            render: (_, user) => <span className="tabular-nums">{formatNumber(user._count.invitations)}</span>,
          },
          {
            title: "Trạng thái",
            key: "state",
            render: (_, user) => (
              <span className="flex flex-wrap gap-1.5">
                {user.role === "ADMIN" && <Tag color="blue" className="m-0! rounded-full!">Quản trị viên</Tag>}
                {user.isLocked ? (
                  <Tag color="red" className="m-0! rounded-full!">Đang khoá</Tag>
                ) : user.deletionRequestedAt ? (
                  <Tag color="gold" className="m-0! rounded-full!">Yêu cầu xoá</Tag>
                ) : (
                  user.role !== "ADMIN" && <Tag color="green" className="m-0! rounded-full!">Hoạt động</Tag>
                )}
              </span>
            ),
          },
          { title: "Đăng ký", dataIndex: "createdAt", render: (value: string) => <TimeCell value={value} /> },
        ]}
      />

      <Modal title="Thêm người dùng" open={open} onCancel={() => setOpen(false)} footer={null} destroyOnHidden>
        <Form<UserForm>
          form={form}
          layout="vertical"
          requiredMark={false}
          preserve={false}
          initialValues={{ role: "HOST" }}
          onFinish={create}
          disabled={saving}
          className="mt-4"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Hãy nhập email" },
              { type: "email", message: "Email không hợp lệ" },
            ]}
          >
            <Input autoComplete="off" placeholder="ten@email.com" />
          </Form.Item>
          <Form.Item
            label="Mật khẩu ban đầu"
            name="password"
            rules={[
              { required: true, message: "Hãy đặt mật khẩu ban đầu" },
              { min: 8, message: "Mật khẩu cần ít nhất 8 ký tự" },
            ]}
          >
            <Input.Password autoComplete="new-password" maxLength={72} />
          </Form.Item>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Form.Item label="Họ tên (tuỳ chọn)" name="name">
              <Input maxLength={100} />
            </Form.Item>
            <Form.Item label="Số điện thoại (tuỳ chọn)" name="phone">
              <Input maxLength={20} />
            </Form.Item>
          </div>
          <Form.Item label="Vai trò" name="role">
            <Select<UserRole>
              options={[
                { value: "HOST", label: "Khách hàng" },
                { value: "ADMIN", label: "Quản trị viên" },
              ]}
            />
          </Form.Item>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)} disabled={false}>
              Huỷ
            </Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Tạo tài khoản
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={null}>
      <UsersContent />
    </Suspense>
  );
}
