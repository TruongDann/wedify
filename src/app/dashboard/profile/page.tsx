"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input, Modal, Skeleton, Tag } from "antd";
import { Camera, LogOut, Monitor, Pencil } from "lucide-react";
import {
  api,
  errorText,
  formatDate,
  uploadPhoto,
  useDashboardQuery,
  type Me,
  type SessionItem,
} from "@/features/dashboard/api";
import { displayName, useDashboardSession } from "@/features/dashboard/session";
import { userAuth } from "@/lib/auth";
import { Card, EmptyState, Illustration, PageHeader } from "@/features/dashboard/ui";

interface ProfileForm {
  name: string;
  phone: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
    <div className="text-[13px] font-medium leading-6 text-ink-3">{label}</div>
    <div className="min-w-0 text-sm leading-6 text-ink">{children}</div>
  </div>
);

export default function ProfilePage() {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { me, loading, setMe } = useDashboardSession();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [form] = Form.useForm<ProfileForm>();
  const [passwordForm] = Form.useForm<PasswordForm>();
  const fileRef = useRef<HTMLInputElement>(null);

  const sessions = useDashboardQuery(() => api<SessionItem[]>("/auth/sessions"));

  const startEdit = () => {
    form.setFieldsValue({ name: me?.name ?? "", phone: me?.phone ?? "" });
    setEditing(true);
  };

  const saveProfile = async (values: ProfileForm) => {
    setSaving(true);
    try {
      const updated = await api<Me>("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ name: values.name.trim(), phone: values.phone.trim() || undefined }),
      });
      setMe({ ...me, ...updated } as Me);
      setEditing(false);
      message.success("Đã lưu thông tin cá nhân");
    } catch (err) {
      message.error(errorText(err, "Không lưu được thông tin, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const changeAvatar = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      message.error("Hãy chọn một tệp ảnh (JPG, PNG, WebP)");
      return;
    }
    setUploading(true);
    try {
      const avatarUrl = await uploadPhoto(file);
      const updated = await api<Me>("/users/me", { method: "PATCH", body: JSON.stringify({ avatarUrl }) });
      setMe({ ...me, ...updated, avatarUrl } as Me);
      message.success("Đã đổi ảnh đại diện");
    } catch (err) {
      message.error(errorText(err, "Không đổi được ảnh đại diện, hãy thử lại"));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const sendSetPasswordEmail = async () => {
    try {
      await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: me?.email }) });
      message.success("Đã gửi email tạo mật khẩu, hãy kiểm tra hộp thư của bạn");
      setPasswordOpen(false);
    } catch (err) {
      message.error(errorText(err, "Không gửi được email, hãy thử lại"));
    }
  };

  const changePassword = async (values: PasswordForm) => {
    setChangingPassword(true);
    try {
      // retry = false: lỗi 401 ở đây là sai mật khẩu, không phải hết phiên
      await userAuth.apiFetch(
        "/auth/change-password",
        { method: "POST", body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }) },
        false,
      );
      setPasswordOpen(false);
      passwordForm.resetFields();
      await userAuth.logout();
      message.success("Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.");
      router.replace("/login?next=/dashboard/profile");
    } catch (err) {
      const text = errorText(err, "Không đổi được mật khẩu");
      if (/chưa thiết lập mật khẩu/i.test(text)) {
        modal.confirm({
          title: "Tài khoản chưa có mật khẩu",
          content: `Bạn đang đăng nhập bằng Google. Wedify sẽ gửi email tới ${me?.email} để bạn tạo mật khẩu.`,
          okText: "Gửi email tạo mật khẩu",
          cancelText: "Để sau",
          onOk: sendSetPasswordEmail,
        });
      } else {
        message.error(text);
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const revokeSession = async (session: SessionItem) => {
    try {
      await api(`/auth/sessions/${session.id}`, { method: "DELETE" });
      sessions.setData((list) => list?.filter((s) => s.id !== session.id) ?? null);
      message.success("Đã đăng xuất thiết bị");
    } catch (err) {
      message.error(errorText(err, "Không đăng xuất được thiết bị"));
    }
  };

  const logoutAll = () =>
    modal.confirm({
      title: "Đăng xuất khỏi tất cả thiết bị?",
      content: "Bạn sẽ cần đăng nhập lại trên mọi thiết bị, kể cả thiết bị này.",
      okText: "Đăng xuất tất cả",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await api("/auth/logout-all", { method: "POST" });
        } finally {
          userAuth.clear();
          router.replace("/login");
        }
      },
    });

  return (
    <>
      <PageHeader
        title="Thông tin cá nhân"
        description="Quản lý hồ sơ, đăng nhập và các thiết bị của bạn."
        action={
          !editing && (
            <Button shape="round" icon={<Pencil size={15} />} onClick={startEdit} disabled={!me}>
              Chỉnh sửa
            </Button>
          )
        }
      />

      <div className="space-y-4">
        <Card title="Hồ sơ">
          {loading && !me ? (
            <Skeleton active avatar paragraph={{ rows: 3 }} />
          ) : (
            <>
              <div className="mb-2 flex items-center gap-4">
                <div className="relative">
                  {me?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={me.avatarUrl} alt="" className="h-18 w-18 rounded-full object-cover" />
                  ) : (
                    <Image src="/assets/images/brand/avatar.jpg" alt="" width={72} height={72} className="h-18 w-18 rounded-full object-cover" />
                  )}
                  <button
                    type="button"
                    aria-label="Đổi ảnh đại diện"
                    title="Đổi ảnh đại diện"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-white text-ink-2 hover:bg-surface-muted transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Camera size={14} />
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => changeAvatar(e.target.files?.[0])}
                  />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-lg font-semibold text-ink">{displayName(me)}</div>
                  <div className="text-[13px] text-ink-3">
                    {uploading ? "Đang tải ảnh lên…" : me?.createdAt ? `Thành viên từ ${formatDate(me.createdAt)}` : ""}
                  </div>
                </div>
              </div>

              {editing ? (
                <Form<ProfileForm> form={form} layout="vertical" requiredMark={false} onFinish={saveProfile} className="mt-4 max-w-xl">
                  <Form.Item
                    label="Họ và tên"
                    name="name"
                    rules={[
                      { required: true, whitespace: true, message: "Nhập họ và tên" },
                      { max: 100, message: "Tối đa 100 ký tự" },
                    ]}
                  >
                    <Input placeholder="VD: Nguyễn Văn An" />
                  </Form.Item>
                  <Form.Item
                    label="Số điện thoại"
                    name="phone"
                    rules={[{ pattern: /^[0-9+\s.-]{0,20}$/, message: "Số điện thoại chưa đúng" }]}
                  >
                    <Input inputMode="tel" placeholder="VD: 0901 234 567" />
                  </Form.Item>
                  <div className="flex gap-2">
                    <Button type="primary" htmlType="submit" loading={saving}>
                      Lưu thay đổi
                    </Button>
                    <Button onClick={() => setEditing(false)}>Huỷ</Button>
                  </div>
                </Form>
              ) : (
                <div className="divide-y divide-line-subtle">
                  <Row label="Họ và tên">{me?.name || <span className="text-ink-4">Chưa cập nhật</span>}</Row>
                  <Row label="Email">
                    <span className="mr-2">{me?.email}</span>
                    {me?.emailVerified ? (
                      <Tag color="green" className="rounded-full!">Đã xác thực</Tag>
                    ) : (
                      <Tag color="gold" className="rounded-full!">Chưa xác thực</Tag>
                    )}
                  </Row>
                  <Row label="Số điện thoại">{me?.phone || <span className="text-ink-4">Chưa cập nhật</span>}</Row>
                </div>
              )}
            </>
          )}
        </Card>

        <Card title="Đăng nhập và bảo mật" description="Mật khẩu dùng để đăng nhập bằng email.">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Illustration name="security" size={48} />
              <div>
                <div className="text-sm font-semibold text-ink">Mật khẩu</div>
                <div className="text-xs text-ink-3">Nên dùng ít nhất 8 ký tự, có chữ và số.</div>
              </div>
            </div>
            <Button shape="round" onClick={() => setPasswordOpen(true)}>
              Đổi mật khẩu
            </Button>
          </div>
        </Card>

        <Card
          title="Thiết bị đang đăng nhập"
          action={
            (sessions.data?.length ?? 0) > 0 && (
              <Button size="small" shape="round" icon={<LogOut size={14} />} onClick={logoutAll}>
                Đăng xuất tất cả
              </Button>
            )
          }
        >
          {sessions.loading ? (
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          ) : sessions.error ? (
            <div className="text-[13px] text-ink-3">
              Không tải được danh sách thiết bị.{" "}
              <button type="button" className="font-semibold text-link hover:text-primary-dark" onClick={sessions.reload}>
                Thử lại
              </button>
            </div>
          ) : !sessions.data?.length ? (
            <EmptyState illustration="security" title="Không có phiên đăng nhập nào" className="py-4!" />
          ) : (
            <div className="-mx-2 divide-y divide-line-subtle">
              {sessions.data.map((session) => (
                <div key={session.id} className="flex items-center gap-3 px-2 py-3">
                  <Monitor size={16} className="shrink-0 text-ink-3" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                      Phiên đăng nhập
                      {session.isCurrent && <Tag color="blue" className="m-0! rounded-full!">Thiết bị này</Tag>}
                    </div>
                    <div className="text-xs text-ink-3">Hết hạn {formatDate(session.expires, true)}</div>
                  </div>
                  {!session.isCurrent && (
                    <Button size="small" type="text" onClick={() => revokeSession(session)}>
                      Đăng xuất
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        title="Đổi mật khẩu"
        open={passwordOpen}
        onCancel={() => setPasswordOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form<PasswordForm> form={passwordForm} layout="vertical" requiredMark={false} onFinish={changePassword} className="mt-4">
          <Form.Item label="Mật khẩu hiện tại" name="currentPassword" rules={[{ required: true, message: "Nhập mật khẩu hiện tại" }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item
            label="Mật khẩu mới"
            name="newPassword"
            rules={[
              { required: true, message: "Nhập mật khẩu mới" },
              { min: 8, message: "Mật khẩu mới phải có ít nhất 8 ký tự" },
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            label="Nhập lại mật khẩu mới"
            name="confirmPassword"
            dependencies={["newPassword"]}
            rules={[
              { required: true, message: "Nhập lại mật khẩu mới" },
              ({ getFieldValue }) => ({
                validator: (_, value) =>
                  !value || value === getFieldValue("newPassword")
                    ? Promise.resolve()
                    : Promise.reject(new Error("Mật khẩu nhập lại không khớp")),
              }),
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="text-[13px] font-semibold text-link hover:text-primary-dark" onClick={sendSetPasswordEmail}>
              Quên mật khẩu?
            </button>
            <div className="flex gap-2">
              <Button onClick={() => setPasswordOpen(false)}>Huỷ</Button>
              <Button type="primary" htmlType="submit" loading={changingPassword}>
                Đổi mật khẩu
              </Button>
            </div>
          </div>
        </Form>
      </Modal>
    </>
  );
}
