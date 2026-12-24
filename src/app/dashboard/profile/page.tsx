"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input, Modal, Skeleton, Tag } from "antd";
import { Camera, Crown, KeyRound, Laptop, Mail, Pencil, Smartphone, Tablet, Trash2, User } from "lucide-react";
import {
  api,
  errorText,
  formatDate,
  formatRelative,
  PLAN_NAME,
  uploadPhoto,
  useDashboardQuery,
  type Me,
  type SessionItem,
} from "@/features/dashboard/api";
import { displayName, useDashboardSession } from "@/features/dashboard/session";
import { describeDevice, type DeviceKind } from "@/features/dashboard/device";
import { FacebookIcon, GoogleIcon } from "@/features/auth/ProviderIcons";
import { userAuth } from "@/lib/auth";
import { Card, EmptyState, PageHeader } from "@/features/dashboard/ui";

interface ProfileForm {
  name: string;
  phone: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/** Tài khoản bị xoá vĩnh viễn sau ngần này ngày kể từ khi gửi yêu cầu (huỷ được trong thời gian này). */
const DELETION_GRACE_DAYS = 30;

const PROVIDER_LABEL: Record<string, string> = { google: "Google", facebook: "Facebook" };
const providerNames = (providers: string[]) => providers.map((p) => PROVIDER_LABEL[p] ?? p).join(", ");

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
    <div className="text-[13px] font-medium leading-6 text-ink-3">{label}</div>
    <div className="min-w-0 text-sm leading-6 text-ink">{children}</div>
  </div>
);

/** Một dòng trong thẻ cài đặt: icon tròn, tiêu đề + mô tả, hành động bên phải. */
const SettingRow: React.FC<{
  icon: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex items-center gap-3 py-3">
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-subtle text-ink-2">{icon}</span>
    <div className="min-w-0 flex-1">
      <div className="text-sm font-semibold text-ink">{title}</div>
      {description && <div className="text-xs leading-5 text-ink-3">{description}</div>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

const DeviceIcon: React.FC<{ kind: DeviceKind }> = ({ kind }) => {
  const Icon = kind === "mobile" ? Smartphone : kind === "tablet" ? Tablet : Laptop;
  return <Icon size={16} />;
};

export default function ProfilePage() {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { me, loading, setMe } = useDashboardSession();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deletionBusy, setDeletionBusy] = useState(false);
  const [form] = Form.useForm<ProfileForm>();
  const [passwordForm] = Form.useForm<PasswordForm>();
  const fileRef = useRef<HTMLInputElement>(null);

  const sessions = useDashboardQuery(() => api<SessionItem[]>("/auth/sessions"));
  // API cũ chưa trả hasPassword: coi như đã có mật khẩu để không mời "tạo" nhầm
  const hasPassword = me?.hasPassword ?? true;
  const providers = me?.providers ?? [];
  const otherSessionCount = sessions.data?.filter((s) => !s.isCurrent).length ?? 0;
  const isFree = !me?.plan || me.plan.tier === "FREE";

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

  const sendResetEmail = async () => {
    try {
      await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: me?.email }) });
      message.success("Đã gửi email đặt lại mật khẩu, hãy kiểm tra hộp thư của bạn");
      setPasswordOpen(false);
    } catch (err) {
      message.error(errorText(err, "Không gửi được email, hãy thử lại"));
    }
  };

  const createPassword = async (values: PasswordForm) => {
    try {
      await api("/auth/set-password", { method: "POST", body: JSON.stringify({ newPassword: values.newPassword }) });
      setMe({ ...me, hasPassword: true } as Me);
      setPasswordOpen(false);
      passwordForm.resetFields();
      message.success(`Đã tạo mật khẩu. Bạn có thể đăng nhập bằng ${me?.email} và mật khẩu này.`);
    } catch (err) {
      message.error(errorText(err, "Không tạo được mật khẩu, hãy thử lại"));
    }
  };

  const changePassword = async (values: PasswordForm) => {
    try {
      // retry = false: lỗi 401 ở đây là sai mật khẩu, không phải hết phiên
      await userAuth.apiFetch(
        "/auth/change-password",
        { method: "POST", body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }) },
        false,
      );
      setPasswordOpen(false);
      passwordForm.resetFields();
      // Đổi mật khẩu xong API đã xoá mọi phiên và cookie
      userAuth.clear();
      message.success("Đã đổi mật khẩu. Hãy đăng nhập lại bằng mật khẩu mới.");
      router.replace("/login?next=/dashboard/profile");
    } catch (err) {
      message.error(errorText(err, "Không đổi được mật khẩu"));
    }
  };

  const submitPassword = async (values: PasswordForm) => {
    setChangingPassword(true);
    try {
      await (hasPassword ? changePassword(values) : createPassword(values));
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

  const logoutOthers = () =>
    modal.confirm({
      title: "Đăng xuất tất cả thiết bị khác?",
      content: "Các thiết bị khác sẽ phải đăng nhập lại. Thiết bị này vẫn giữ đăng nhập.",
      okText: "Đăng xuất thiết bị khác",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await api("/auth/logout-others", { method: "POST" });
          sessions.setData((list) => list?.filter((s) => s.isCurrent) ?? null);
          message.success("Đã đăng xuất các thiết bị khác");
        } catch (err) {
          message.error(errorText(err, "Không đăng xuất được các thiết bị khác"));
        }
      },
    });

  const deletionDate = me?.deletionRequestedAt
    ? new Date(new Date(me.deletionRequestedAt).getTime() + DELETION_GRACE_DAYS * 86_400_000).toISOString()
    : null;

  const requestDeletion = () =>
    modal.confirm({
      title: "Gửi yêu cầu xoá tài khoản?",
      content: `Sau ${DELETION_GRACE_DAYS} ngày, tài khoản, các thiệp đã tạo và lịch sử liên quan sẽ bị xoá vĩnh viễn và không khôi phục được. Trong thời gian này bạn vẫn đăng nhập và huỷ yêu cầu được.`,
      okText: "Gửi yêu cầu xoá",
      okButtonProps: { danger: true },
      cancelText: "Để sau",
      onOk: async () => {
        try {
          const res = await api<{ deletionRequestedAt: string }>("/users/me/deletion-request", { method: "POST" });
          setMe({ ...me, deletionRequestedAt: res.deletionRequestedAt } as Me);
          message.success("Đã gửi yêu cầu xoá tài khoản");
        } catch (err) {
          message.error(errorText(err, "Không gửi được yêu cầu, hãy thử lại"));
        }
      },
    });

  const cancelDeletion = async () => {
    setDeletionBusy(true);
    try {
      await api("/users/me/deletion-request", { method: "DELETE" });
      setMe({ ...me, deletionRequestedAt: null } as Me);
      message.success("Đã huỷ yêu cầu xoá tài khoản");
    } catch (err) {
      message.error(errorText(err, "Không huỷ được yêu cầu, hãy thử lại"));
    } finally {
      setDeletionBusy(false);
    }
  };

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

      <div className="flex flex-col gap-4">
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

        <Card title="Đăng nhập và bảo mật" description="Cách bạn đăng nhập vào tài khoản Wedify.">
          {loading && !me ? (
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          ) : (
            <div className="-my-3 divide-y divide-line-subtle">
              <SettingRow
                icon={
                  providers.includes("google") ? (
                    <GoogleIcon />
                  ) : providers.includes("facebook") ? (
                    <FacebookIcon />
                  ) : (
                    <Mail size={18} />
                  )
                }
                title="Phương thức đăng ký"
                description={providers.length ? `Tài khoản đăng ký bằng ${providerNames(providers)}` : `Email ${me?.email ?? ""}`}
              />
              <SettingRow
                icon={<KeyRound size={18} />}
                title="Mật khẩu"
                description={
                  hasPassword
                    ? "Nên dùng ít nhất 8 ký tự, có chữ và số."
                    : `Tạo mật khẩu để có thể đăng nhập bằng email, ngoài ${providerNames(providers) || "mạng xã hội"}.`
                }
                action={
                  <Button shape="round" onClick={() => setPasswordOpen(true)} disabled={!me}>
                    {hasPassword ? "Đổi mật khẩu" : "Tạo mật khẩu"}
                  </Button>
                }
              />
            </div>
          )}
        </Card>

        <Card
          title="Thiết bị đang đăng nhập"
          description="Các thiết bị và trình duyệt đang đăng nhập tài khoản của bạn. Thấy máy lạ thì đăng xuất máy đó và đổi mật khẩu."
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
            <>
              <ul className="m-0 list-none flex flex-col gap-2 p-0">
                {sessions.data.map((session) => {
                  const device = describeDevice(session.userAgent);
                  const meta = [
                    session.ipAddress,
                    session.createdAt && `Đăng nhập ${formatDate(session.createdAt, true)}`,
                    session.isCurrent
                      ? "Đang hoạt động"
                      : session.lastActiveAt && `Hoạt động ${formatRelative(session.lastActiveAt).toLowerCase()}`,
                  ].filter(Boolean);
                  return (
                    <li
                      key={session.id}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                        session.isCurrent ? "border-line bg-surface-subtle" : "border-line-subtle bg-white"
                      }`}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-ink-2 ring-1 ring-line">
                        <DeviceIcon kind={device.kind} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                          {device.label}
                          {session.isCurrent && (
                            <Tag color="green" className="m-0! rounded-full!">
                              Thiết bị này
                            </Tag>
                          )}
                        </div>
                        <div className="truncate text-xs text-ink-3">{meta.join(" · ")}</div>
                      </div>
                      {!session.isCurrent && (
                        <Button size="small" shape="round" onClick={() => revokeSession(session)}>
                          Đăng xuất
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-line-subtle pt-3">
                <span className="text-xs text-ink-3">{sessions.data.length} thiết bị</span>
                {otherSessionCount > 0 && (
                  <Button size="small" type="text" danger onClick={logoutOthers}>
                    Đăng xuất tất cả thiết bị khác
                  </Button>
                )}
              </div>
            </>
          )}
        </Card>

        <Card title="Gói dịch vụ" description="Gói bạn đang sử dụng.">
          {loading && !me ? (
            <Skeleton active paragraph={{ rows: 1 }} title={false} />
          ) : (
            <div className="-my-3">
              <SettingRow
                icon={isFree ? <User size={18} /> : <Crown size={18} />}
                title={`Gói ${me?.plan?.name ?? PLAN_NAME.FREE}`}
                description={
                  isFree
                    ? "Gói miễn phí cơ bản"
                    : me?.planExpiresAt
                      ? `Hiệu lực đến ${formatDate(me.planExpiresAt)}`
                      : "Đang hoạt động"
                }
                action={
                  me?.plan?.tier === "PREMIUM" ? (
                    <Link href="/dashboard/plan">
                      <Button shape="round">Quản lý gói</Button>
                    </Link>
                  ) : (
                    <Link href="/pricing">
                      <Button type="primary" shape="round" icon={<Crown size={14} />}>
                        Nâng cấp
                      </Button>
                    </Link>
                  )
                }
              />
            </div>
          )}
        </Card>

        <Card title="Xoá tài khoản" className="border-red-200!">
          {me?.deletionRequestedAt ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 text-[13px] leading-5 text-ink-2">
                Bạn đã gửi yêu cầu xoá lúc {formatDate(me.deletionRequestedAt, true)}. Tài khoản và dữ liệu sẽ bị xoá vĩnh
                viễn vào ngày <span className="font-semibold text-ink">{formatDate(deletionDate)}</span>.
              </p>
              <Button shape="round" loading={deletionBusy} onClick={cancelDeletion}>
                Huỷ yêu cầu xoá
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 text-[13px] leading-5 text-ink-3">
                Dữ liệu tài khoản, thiệp đã tạo và lịch sử liên quan sẽ bị xoá vĩnh viễn sau khi yêu cầu được xử lý (trong
                vòng {DELETION_GRACE_DAYS} ngày).
              </p>
              <Button type="text" danger icon={<Trash2 size={15} />} onClick={requestDeletion} disabled={!me}>
                Gửi yêu cầu xoá
              </Button>
            </div>
          )}
        </Card>
      </div>

      <Modal
        title={hasPassword ? "Đổi mật khẩu" : "Tạo mật khẩu"}
        open={passwordOpen}
        onCancel={() => setPasswordOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form<PasswordForm> form={passwordForm} layout="vertical" requiredMark={false} onFinish={submitPassword} className="mt-4">
          {hasPassword ? (
            <Form.Item label="Mật khẩu hiện tại" name="currentPassword" rules={[{ required: true, message: "Nhập mật khẩu hiện tại" }]}>
              <Input.Password autoComplete="current-password" />
            </Form.Item>
          ) : (
            <p className="mt-0 mb-4 text-[13px] leading-5 text-ink-3">
              Sau khi tạo, bạn đăng nhập được bằng <span className="font-medium text-ink">{me?.email}</span> và mật khẩu
              này, ngoài cách đăng nhập hiện tại.
            </p>
          )}
          <Form.Item
            label="Mật khẩu mới"
            name="newPassword"
            rules={[
              { required: true, message: "Nhập mật khẩu mới" },
              { min: 8, message: "Mật khẩu phải có ít nhất 8 ký tự" },
              { max: 72, message: "Mật khẩu tối đa 72 ký tự" },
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
            {hasPassword ? (
              <button type="button" className="text-[13px] font-semibold text-link hover:text-primary-dark" onClick={sendResetEmail}>
                Quên mật khẩu?
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button onClick={() => setPasswordOpen(false)}>Huỷ</Button>
              <Button type="primary" htmlType="submit" loading={changingPassword}>
                {hasPassword ? "Đổi mật khẩu" : "Tạo mật khẩu"}
              </Button>
            </div>
          </div>
        </Form>
      </Modal>
    </>
  );
}
