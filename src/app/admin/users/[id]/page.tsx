"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { App, Button, Dropdown, Form, Input, InputNumber, Modal, Select, Skeleton, Tag } from "antd";
import { ChevronLeft, Eye, Gift, Lock, LockOpen, Mails, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
  api,
  errorText,
  formatDate,
  formatNumber,
  formatRelative,
  formatVnd,
  groupedNumberInput,
  PAYMENT_STATUS,
  useDashboardQuery,
  type Me,
  type PlanInfo,
} from "@/features/dashboard/api";
import { addonLabel, effectiveLimits } from "@/features/dashboard/addons";
import { useDashboardSession } from "@/features/dashboard/session";
import { SUPPORT_STATUS } from "@/features/dashboard/support";
import { Callout, Card, EmptyState, ErrorState, UsageMeter } from "@/features/dashboard/ui";
import { activePlan, ADMIN_INVITATION_STATUS, send, type AdminUserDetail, type UserRole } from "@/features/admin/api";
import { StatusTag, TierTag, useConfirmAction } from "@/features/admin/components/cells";
import type { PlanTierName } from "@/lib/auth";

/** Khớp với trang Thông tin cá nhân: xoá sau 30 ngày kể từ lúc khách yêu cầu */
const DELETION_GRACE_DAYS = 30;

const PROVIDER_LABEL: Record<string, string> = { google: "Google", facebook: "Facebook" };

type Dialog = "profile" | "plan" | "bonus" | null;

interface ProfileForm {
  name?: string;
  phone?: string;
  role: UserRole;
}
interface PlanForm {
  tier: PlanTierName;
  months: number;
}
type BonusForm = Pick<AdminUserDetail, "bonusViews" | "bonusImages" | "bonusInvitations">;

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 py-2 text-sm">
    <span className="shrink-0 text-ink-3">{label}</span>
    <span className="min-w-0 text-right break-words text-ink">{children}</span>
  </div>
);

export default function AdminUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { message } = App.useApp();
  const confirm = useConfirmAction();
  const { me } = useDashboardSession();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);
  const [now] = useState(() => Date.now());
  const [planForm] = Form.useForm<PlanForm>();
  const planTier = Form.useWatch("tier", planForm);

  const { data, loading, error, reload } = useDashboardQuery(async () => {
    const [user, plans] = await Promise.all([
      api<AdminUserDetail>(`/users/${encodeURIComponent(id)}`),
      api<PlanInfo[]>("/plans"),
    ]);
    return { user, plans };
  }, [id]);

  const back = (
    <Link
      href="/admin/users"
      className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-ink-3! transition-colors hover:text-ink!"
    >
      <ChevronLeft size={16} />
      Tất cả người dùng
    </Link>
  );

  if (error || !data) {
    return (
      <>
        {back}
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          loading && (
            <>
              <Skeleton active title={{ width: "40%" }} paragraph={{ rows: 1 }} />
              <Card className="mt-6">
                <Skeleton active paragraph={{ rows: 5 }} />
              </Card>
            </>
          )
        )}
      </>
    );
  }

  const { user, plans } = data;
  const isSelf = me?.id === user.id;
  const tier = activePlan(user, now);
  const plan = tier === user.plan?.tier ? user.plan : (plans.find((item) => item.tier === tier) ?? null);
  const limits = effectiveLimits({ ...user, plan } as unknown as Me);
  const expiredPlan = user.plan && user.plan.tier !== tier ? user.plan : null;
  const name = user.name?.trim() || user.email.split("@")[0];

  const save = async (run: () => Promise<unknown>, done: string) => {
    setSaving(true);
    try {
      await run();
      message.success(done);
      setDialog(null);
      await reload();
    } catch (err) {
      message.error(errorText(err, "Chưa lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  const toggleLock = () =>
    confirm({
      title: user.isLocked ? "Mở khoá tài khoản này?" : "Khoá tài khoản này?",
      content: user.isLocked
        ? `${user.email} đăng nhập lại được ngay.`
        : `${user.email} bị đăng xuất khỏi mọi thiết bị và không đăng nhập được cho tới khi mở khoá. Thiệp đang mở vẫn xem được.`,
      okText: user.isLocked ? "Mở khoá" : "Khoá tài khoản",
      danger: !user.isLocked,
      done: user.isLocked ? "Đã mở khoá tài khoản" : "Đã khoá tài khoản",
      run: () => send("PATCH", `/users/${user.id}/lock`, { isLocked: !user.isLocked }).then(reload),
    });

  const remove = () =>
    confirm({
      title: "Xoá tài khoản này?",
      content: (
        <>
          Tên, email, số điện thoại và tài khoản ngân hàng của {user.email} bị xoá vĩnh viễn, thiệp đang mở được gỡ xuống. Đơn hàng
          được giữ lại để đối soát.
          {user.wallet && user.wallet.balance > 0 && (
            <span className="mt-2 block font-semibold text-ink">Ví còn {formatVnd(user.wallet.balance)} chưa rút.</span>
          )}
        </>
      ),
      okText: "Xoá tài khoản",
      danger: true,
      done: "Đã xoá tài khoản",
      run: () => send("DELETE", `/admin/users/${user.id}`).then(() => router.replace("/admin/users")),
    });

  const dialogProps = { onCancel: () => setDialog(null), footer: null, destroyOnHidden: true } as const;
  const dialogActions = (label: string) => (
    <div className="flex justify-end gap-2">
      <Button onClick={() => setDialog(null)} disabled={false}>
        Huỷ
      </Button>
      <Button type="primary" htmlType="submit" loading={saving}>
        {label}
      </Button>
    </div>
  );

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="m-0 text-[22px] leading-tight font-semibold break-words text-ink lg:text-[28px]">{name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-3">
            <TierTag tier={tier} />
            {user.role === "ADMIN" && <Tag color="blue" className="m-0! rounded-full!">Quản trị viên</Tag>}
            {user.isLocked && <Tag color="red" className="m-0! rounded-full!">Đang khoá</Tag>}
            <span className="break-all">{user.email}</span>
            <span>· Đăng ký {formatDate(user.createdAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button shape="round" icon={<Pencil size={15} />} onClick={() => setDialog("profile")}>
            Sửa thông tin
          </Button>
          {!isSelf && (
            <Dropdown
              trigger={["click"]}
              placement="bottomRight"
              menu={{
                items: [
                  {
                    key: "lock",
                    icon: user.isLocked ? <LockOpen size={14} /> : <Lock size={14} />,
                    label: user.isLocked ? "Mở khoá tài khoản" : "Khoá tài khoản",
                    onClick: toggleLock,
                  },
                  { type: "divider" },
                  { key: "delete", danger: true, icon: <Trash2 size={14} />, label: "Xoá tài khoản", onClick: remove },
                ],
              }}
            >
              <Button shape="circle" aria-label="Thao tác khác" icon={<MoreHorizontal size={16} />} />
            </Dropdown>
          )}
        </div>
      </div>

      {user.deletionRequestedAt && (
        <Callout
          className="mb-4"
          action={
            !isSelf && (
              <Button size="small" shape="round" danger onClick={remove}>
                Xoá tài khoản
              </Button>
            )
          }
        >
          Khách yêu cầu xoá tài khoản lúc {formatDate(user.deletionRequestedAt, true)}, hẹn xoá sau{" "}
          {formatDate(new Date(new Date(user.deletionRequestedAt).getTime() + DELETION_GRACE_DAYS * 86_400_000).toISOString())}. Khách
          vẫn huỷ được yêu cầu trước ngày này.
        </Callout>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <Card
            title="Gói & hạn mức"
            description={
              expiredPlan
                ? `Gói ${expiredPlan.name} đã hết hạn ${formatDate(user.planExpiresAt)}, đang tính như Free`
                : `Gói ${plan?.name ?? "Free"}${user.planExpiresAt ? `, hết hạn ${formatDate(user.planExpiresAt)}` : ""}`
            }
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <UsageMeter icon={Mails} label="Thiệp" used={user._count.invitations} limit={limits.maxInvitations} />
              <UsageMeter icon={Eye} label="Lượt xem" used={user.totalViews} limit={limits.maxViews} />
            </div>
            {(user.bonusViews > 0 || user.bonusImages > 0 || user.bonusInvitations > 0) && (
              <p className="mt-4 mb-0 text-[13px] text-ink-3">
                Đã cộng ngoài gói: {formatNumber(user.bonusViews)} lượt xem, {formatNumber(user.bonusImages)} ảnh mỗi thiệp,{" "}
                {formatNumber(user.bonusInvitations)} thiệp.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button shape="round" icon={<Gift size={15} />} onClick={() => setDialog("plan")}>
                Tặng gói
              </Button>
              <Button shape="round" onClick={() => setDialog("bonus")}>
                Cộng hạn mức
              </Button>
            </div>
          </Card>

          <Card title="Thiệp" description={user._count.invitations > 10 ? "10 thiệp cập nhật gần nhất" : undefined}>
            {user.invitations.length === 0 ? (
              <EmptyState illustration="empty-invitations" title="Chưa có thiệp nào" className="py-4!" />
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {user.invitations.map((item) => {
                  const row = (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{item.title}</span>
                        <span className="mt-0.5 flex items-center gap-3 text-xs text-ink-3">
                          <span>{formatRelative(item.updatedAt)}</span>
                          <span className="flex items-center gap-1">
                            <Eye size={12} /> {formatNumber(item.viewCount)}
                          </span>
                        </span>
                      </span>
                      <StatusTag status={ADMIN_INVITATION_STATUS[item.status]} fallback={item.status} />
                    </>
                  );
                  // Chỉ thiệp đang mở mới có trang cho khách xem
                  return item.status === "PUBLISHED" ? (
                    <a
                      key={item.id}
                      href={`/invitation/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-subtle"
                    >
                      {row}
                    </a>
                  ) : (
                    <div key={item.id} className="flex items-center gap-3 px-2 py-2.5">
                      {row}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card title="Đơn hàng gần đây">
            {user.subscriptions.length + user.addonPurchases.length === 0 ? (
              <EmptyState illustration="empty-history" title="Chưa có đơn nào" className="py-4!" />
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {[
                  ...user.subscriptions.map((order) => ({
                    id: order.id,
                    label: `Gói ${order.plan.name}`,
                    amount: order.amountPaid,
                    status: order.paymentStatus,
                    code: order.paymentCode,
                    createdAt: order.createdAt,
                  })),
                  ...user.addonPurchases.map((order) => ({
                    id: order.id,
                    label: addonLabel(order),
                    amount: order.price,
                    status: order.paymentStatus,
                    code: order.paymentCode,
                    createdAt: order.createdAt,
                  })),
                ]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .slice(0, 10)
                  .map((order) => (
                    <div key={order.id} className="flex items-center gap-3 px-2 py-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-ink">{order.label}</div>
                        <div className="mt-0.5 truncate text-xs text-ink-3">
                          {formatDate(order.createdAt, true)}
                          {order.code && <span className="font-mono"> · {order.code}</span>}
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                        {order.amount > 0 ? formatVnd(order.amount) : "Tặng"}
                      </span>
                      <StatusTag status={PAYMENT_STATUS[order.status]} />
                    </div>
                  ))}
              </div>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          <Card title="Thông tin">
            <div className="divide-y divide-line-subtle">
              <Row label="Số điện thoại">{user.phone || "Chưa có"}</Row>
              <Row label="Email">{user.emailVerified ? "Đã xác minh" : "Chưa xác minh"}</Row>
              <Row label="Đăng nhập bằng">
                {user.providers.length ? user.providers.map((key) => PROVIDER_LABEL[key] ?? key).join(", ") : "Email"}
              </Row>
              <Row label="Hoạt động gần nhất">{user.lastActiveAt ? formatRelative(user.lastActiveAt) : "Không có phiên nào"}</Row>
              <Row label="Video & màn LED">{formatNumber(user._count.ledScreens)}</Row>
            </div>
          </Card>

          <Card title="Ví">
            <div className="divide-y divide-line-subtle">
              <Row label="Số dư">{formatVnd(user.wallet?.balance ?? 0)}</Row>
              <Row label="Tim đã nạp">{formatNumber(user.wallet?.heartBalance ?? 0)}</Row>
              <Row label="Tim nhận được">{formatNumber(user.wallet?.receivedHearts ?? 0)}</Row>
            </div>
          </Card>

          <Card title="Yêu cầu hỗ trợ">
            {user.supportTickets.length === 0 ? (
              <p className="m-0 text-[13px] text-ink-3">Chưa gửi yêu cầu nào.</p>
            ) : (
              <div className="-mx-2 divide-y divide-line-subtle">
                {user.supportTickets.map((ticket) => (
                  <Link
                    key={ticket.id}
                    href={`/admin/support/${ticket.id}`}
                    className="flex items-center gap-2 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-subtle"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{ticket.subject}</span>
                    <StatusTag status={SUPPORT_STATUS[ticket.status]} />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal title="Sửa thông tin" open={dialog === "profile"} {...dialogProps}>
        <Form<ProfileForm>
          layout="vertical"
          requiredMark={false}
          initialValues={{ name: user.name ?? "", phone: user.phone ?? "", role: user.role }}
          disabled={saving}
          className="mt-4"
          onFinish={(values) =>
            save(
              () => send("PATCH", `/admin/users/${user.id}`, { ...values, name: values.name?.trim(), phone: values.phone?.trim() }),
              "Đã lưu thông tin",
            )
          }
        >
          <Form.Item label="Họ tên" name="name">
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item label="Số điện thoại" name="phone">
            <Input maxLength={20} />
          </Form.Item>
          <Form.Item
            label="Vai trò"
            name="role"
            extra={isSelf ? "Bạn không thể tự đổi vai trò của mình." : "Quản trị viên vào được toàn bộ khu quản trị."}
          >
            <Select<UserRole>
              disabled={isSelf || saving}
              options={[
                { value: "HOST", label: "Khách hàng" },
                { value: "ADMIN", label: "Quản trị viên" },
              ]}
            />
          </Form.Item>
          {dialogActions("Lưu")}
        </Form>
      </Modal>

      <Modal title="Tặng gói" open={dialog === "plan"} {...dialogProps}>
        <Form<PlanForm>
          form={planForm}
          layout="vertical"
          requiredMark={false}
          preserve={false}
          initialValues={{ tier: tier === "FREE" ? "BASIC" : tier, months: 12 }}
          disabled={saving}
          className="mt-4"
          onFinish={(values) =>
            save(
              () => send("POST", `/admin/users/${user.id}/plan`, values.tier === "FREE" ? { tier: values.tier } : values),
              values.tier === "FREE" ? "Đã chuyển về gói Free" : "Đã tặng gói",
            )
          }
        >
          <Form.Item label="Gói" name="tier">
            <Select<PlanTierName> options={plans.map((item) => ({ value: item.tier, label: item.name }))} />
          </Form.Item>
          {planTier !== "FREE" && (
            <Form.Item label="Thời hạn" name="months" rules={[{ required: true, message: "Hãy nhập số tháng" }]}>
              <InputNumber min={1} max={120} precision={0} suffix="tháng" className="w-full!" />
            </Form.Item>
          )}
          <p className="mt-0 mb-5 text-[13px] text-ink-3">
            {planTier === "FREE"
              ? "Gói trả phí đang dùng bị gỡ ngay, không hoàn tiền."
              : planTier === tier
                ? "Khách đang dùng gói này: thời hạn được cộng nối tiếp. Khách nhận thông báo trên chuông."
                : "Gói mới có hiệu lực từ hôm nay và thay gói đang dùng. Khách nhận thông báo trên chuông."}
          </p>
          {dialogActions(planTier === "FREE" ? "Chuyển về Free" : "Tặng gói")}
        </Form>
      </Modal>

      <Modal title="Hạn mức cộng ngoài gói" open={dialog === "bonus"} {...dialogProps}>
        <Form<BonusForm>
          layout="vertical"
          requiredMark={false}
          initialValues={{ bonusViews: user.bonusViews, bonusImages: user.bonusImages, bonusInvitations: user.bonusInvitations }}
          disabled={saving}
          className="mt-4"
          onFinish={(values) => save(() => send("PATCH", `/admin/users/${user.id}`, values), "Đã cập nhật hạn mức")}
        >
          <p className="mt-0 mb-4 text-[13px] text-ink-3">
            Gồm cả phần khách đã mua thêm. Số nhập ở đây thay cho số cũ và cộng vào hạn mức của gói.
          </p>
          {(
            [
              ["bonusViews", "Lượt xem", 100_000_000],
              ["bonusImages", "Ảnh mỗi thiệp", 100_000],
              ["bonusInvitations", "Số thiệp", 100_000],
            ] as const
          ).map(([field, label, max]) => (
            <Form.Item key={field} label={label} name={field} rules={[{ required: true, message: "Hãy nhập số, 0 nếu không cộng" }]}>
              <InputNumber<number> {...groupedNumberInput} min={0} max={max} precision={0} className="w-full!" />
            </Form.Item>
          ))}
          {dialogActions("Lưu")}
        </Form>
      </Modal>
    </>
  );
}
