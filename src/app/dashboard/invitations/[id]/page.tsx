"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { App, Button, Input, Modal, Select, Skeleton, Tag } from "antd";
import { QRCodeCanvas } from "qrcode.react";
import {
  ChevronRight,
  Copy,
  Download,
  Eye,
  Lightbulb,
  Link2,
  MessageCircle,
  Pencil,
  QrCode,
  Share2,
  Users,
} from "lucide-react";
import {
  api,
  formatDate,
  formatRelative,
  INVITATION_STATUS,
  invitationEditHref,
  useDashboardQuery,
  type Invitation,
} from "@/features/dashboard/api";
import {
  Callout,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  PageTabs,
  StatRow,
} from "@/features/dashboard/ui";
import { INVITE_TEMPLATES } from "@/lib/inviteMessage";
import { SharePreviewCard } from "@/features/dashboard/components/SharePreviewCard";
import { InvitationSettings } from "@/features/dashboard/components/InvitationSettings";
import { GuestManager } from "@/features/dashboard/components/GuestManager";

type TabKey = "share" | "guests" | "responses" | "settings";

const TABS: { key: TabKey; label: string }[] = [
  { key: "share", label: "Chia sẻ" },
  { key: "guests", label: "Khách mời" },
  { key: "responses", label: "Phản hồi" },
  { key: "settings", label: "Cài đặt" },
];

interface Activity {
  summary: {
    views: number;
    wishes: number;
    guests: number;
    rsvpAttending: number;
    rsvpNotAttending: number;
    expectedPeople: number;
  };
  rsvps: {
    id: string;
    name: string;
    honorific?: string | null;
    status: string;
    companions?: number | null;
    note?: string | null;
    respondedAt?: string | null;
  }[];
  wishes: {
    id: string;
    guestName: string;
    message: string;
    isHidden: boolean;
    createdAt: string;
  }[];
}

const publicUrl = (item: Invitation) =>
  typeof window === "undefined"
    ? `/invitation/${item.slug}`
    : `${window.location.origin}/invitation/${item.slug}`;

/** Lời nhắn chung (không theo tên khách): bỏ phần xưng hô / tên trong mẫu lời mời. */
const genericMessage = (text: string, link: string) =>
  text
    .replaceAll("{xung_ho} {ten}", "bạn")
    .replaceAll("{xung_ho}", "bạn")
    .replaceAll("{ten}", "bạn")
    .replaceAll("{link}", link);

export default function InvitationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { message, modal } = App.useApp();
  const tab = (TABS.find((t) => t.key === searchParams.get("tab"))?.key ??
    "share") as TabKey;
  const setTab = (key: TabKey) =>
    router.replace(
      `/dashboard/invitations/${id}${key === "share" ? "" : `?tab=${key}`}`,
      { scroll: false },
    );

  const {
    data: invitation,
    setData,
    loading,
    error,
    reload,
  } = useDashboardQuery(() => api<Invitation>(`/invitations/${id}`), [id]);

  const [shareOpen, setShareOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const copy = async (text: string, done = "Đã sao chép đường dẫn") => {
    try {
      await navigator.clipboard.writeText(text);
      message.success(done);
    } catch {
      message.error("Trình duyệt không cho sao chép, hãy thử lại");
    }
  };

  const nativeShare = async (item: Invitation) => {
    const url = publicUrl(item);
    if (navigator.share) {
      try {
        await navigator.share({ title: item.title, url });
        return;
      } catch {
        // người dùng đóng hộp chia sẻ
        return;
      }
    }
    await copy(url);
  };

  const publish = async () => {
    setBusy(true);
    try {
      const updated = await api<Invitation>(`/invitations/${id}/publish`, {
        method: "POST",
      });
      setData((prev) =>
        prev ? { ...prev, status: updated.status ?? "PUBLISHED" } : prev,
      );
      message.success("Đã xuất bản thiệp");
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Không xuất bản được thiệp",
      );
    } finally {
      setBusy(false);
    }
  };

  const remove = () =>
    modal.confirm({
      title: "Xoá thiệp này?",
      content: `"${invitation?.title}" cùng khách mời, lời chúc và quà tặng kèm theo sẽ bị xoá vĩnh viễn.`,
      okText: "Xoá thiệp",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await api(`/invitations/${id}`, { method: "DELETE" });
          message.success("Đã xoá thiệp");
          router.replace("/dashboard/invitations");
        } catch (err) {
          message.error(
            err instanceof Error ? err.message : "Không xoá được thiệp",
          );
        }
      },
    });

  if (loading && !invitation) {
    return (
      <>
        <Skeleton
          active
          title={{ width: 320 }}
          paragraph={{ rows: 1 }}
          className="mb-8!"
        />
        <Skeleton.Node active className="h-72! w-full!" />
      </>
    );
  }

  if (error || !invitation) {
    return (
      <ErrorState message={error ?? "Không tìm thấy thiệp"} onRetry={reload} />
    );
  }

  const status = INVITATION_STATUS[invitation.status] ?? {
    label: invitation.status,
    color: "default",
  };
  const isPublished = invitation.status === "PUBLISHED";

  return (
    <>
      <Link
        href="/dashboard/invitations"
        className="mb-3 inline-flex items-center gap-1 text-[13px] text-ink-3! hover:text-ink! transition-colors"
      >
        Thiệp của tôi <ChevronRight size={14} />
      </Link>
      <PageHeader
        title={invitation.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Tag color={status.color} className="m-0! rounded-full!">
              {status.label}
            </Tag>
            {invitation.eventDate && (
              <span>Ngày tổ chức {formatDate(invitation.eventDate)}</span>
            )}
          </span>
        }
        action={
          <>
            <Button
              shape="round"
              icon={<Eye size={16} />}
              href={publicUrl(invitation)}
              target="_blank"
              disabled={!isPublished}
            >
              Xem thiệp
            </Button>
            <Button
              shape="round"
              icon={<Share2 size={16} />}
              onClick={() => nativeShare(invitation)}
              disabled={!isPublished}
            >
              Chia sẻ
            </Button>
            <Button
              type="primary"
              shape="round"
              icon={<Pencil size={16} />}
              onClick={() => router.push(invitationEditHref(invitation))}
            >
              Chỉnh sửa
            </Button>
          </>
        }
      />

      <PageTabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "share" && (
        <div className="flex flex-col gap-4">
          {!isPublished && (
            <Callout
              action={
                <Button
                  size="small"
                  shape="round"
                  type="primary"
                  loading={busy}
                  onClick={publish}
                >
                  Xuất bản
                </Button>
              }
            >
              Thiệp đang ở chế độ nháp nên khách chưa mở được đường dẫn. Xuất
              bản để bắt đầu gửi thiệp.
            </Callout>
          )}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card
              title="Gửi thiệp đến người thương"
              description="Sao chép đường dẫn hoặc gửi kèm một lời nhắn riêng."
            >
              <div className="flex h-12 items-center gap-2.5 rounded-xl border border-line bg-surface-subtle px-4">
                <Link2 size={16} className="shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink-3">
                  {publicUrl(invitation)
                    .replace(/^https?:\/\//, "")
                    .replace(invitation.slug, "")}
                  <span className="font-medium text-ink">
                    {invitation.slug}
                  </span>
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="primary"
                  shape="round"
                  icon={<Copy size={16} />}
                  onClick={() => copy(publicUrl(invitation))}
                >
                  Sao chép đường dẫn
                </Button>
                <Button
                  shape="round"
                  icon={<MessageCircle size={16} />}
                  onClick={() => setShareOpen(true)}
                >
                  Gửi kèm lời nhắn
                </Button>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setTab("guests")}
                  className="text-[13px] font-semibold text-link hover:text-primary-dark transition-colors"
                >
                  Quản lý mẫu lời nhắn
                </button>
              </div>
              <Callout
                className="mt-4"
                media={<Users size={16} className="shrink-0 text-link" />}
                action={
                  <Button
                    size="small"
                    shape="round"
                    onClick={() => setTab("guests")}
                  >
                    Thêm khách mời
                  </Button>
                }
              >
                Muốn thiệp hiện đúng tên từng khách mời? Tạo link riêng cho mỗi
                khách.
              </Callout>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ShareTile
                  icon={QrCode}
                  title="Mã QR của thiệp"
                  hint="Tải về để in lên thiệp giấy"
                  onClick={() => setQrOpen(true)}
                />
                <ShareTile
                  icon={Lightbulb}
                  title="Gợi ý chia sẻ"
                  hint="Cách gửi lời mời khéo léo"
                  onClick={() => setTipsOpen(true)}
                />
              </div>
            </Card>
            <SharePreviewCard
              invitation={invitation}
              onSaved={(next) => setData(next)}
            />
          </div>
        </div>
      )}

      {tab === "guests" && (
        <GuestManager invitationId={invitation.id} slug={invitation.slug} />
      )}

      {tab === "responses" && <ResponsesTab invitationId={invitation.id} />}

      {tab === "settings" && (
        <InvitationSettings
          invitation={invitation}
          onChange={(next) => setData(next)}
          onDelete={remove}
        />
      )}

      <ShareMessageModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        invitation={invitation}
        onCopy={copy}
      />

      <Modal
        open={qrOpen}
        onCancel={() => setQrOpen(false)}
        footer={null}
        title="Mã QR của thiệp"
        width={360}
        centered
      >
        <QrBlock url={publicUrl(invitation)} slug={invitation.slug} />
      </Modal>

      <Modal
        open={tipsOpen}
        onCancel={() => setTipsOpen(false)}
        footer={null}
        title="Gợi ý chia sẻ"
        centered
      >
        <ul className="m-0 flex flex-col gap-2 pl-5 text-sm leading-6 text-ink-2">
          <li>
            Gửi lời mời riêng cho từng người qua Zalo / Messenger, kèm vài câu
            hỏi thăm thay vì chỉ dán đường dẫn.
          </li>
          <li>
            Với người lớn trong gia đình, nên gọi điện báo trước rồi mới gửi
            thiệp online.
          </li>
          <li>
            Thêm khách vào mục Khách mời để thiệp hiện đúng tên và biết ai đã
            xem, ai đã xác nhận.
          </li>
          <li>
            In mã QR lên thiệp giấy để khách mở thiệp online, xem đường đi và
            gửi lời chúc.
          </li>
          <li>
            Gửi thiệp trước ngày tổ chức 2–4 tuần và nhắc lại vài ngày trước tiệc.
          </li>
        </ul>
      </Modal>
    </>
  );
}

function ShareTile({
  icon: Icon,
  title,
  hint,
  onClick,
}: {
  icon: typeof QrCode;
  title: string;
  hint: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl border border-line bg-white p-3 text-left hover:border-line-strong hover:bg-surface-subtle transition-colors"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-soft">
        <Icon size={18} className="text-link" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block truncate text-xs text-ink-3">{hint}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-ink-4" />
    </button>
  );
}

function QrBlock({ url, slug }: { url: string; slug: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const download = () => {
    const canvas = wrap.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `qr-${slug}.png`;
    a.click();
  };
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div ref={wrap} className="rounded-2xl border border-line bg-white p-4">
        <QRCodeCanvas value={url} size={220} marginSize={1} />
      </div>
      <Button
        type="primary"
        shape="round"
        icon={<Download size={16} />}
        onClick={download}
      >
        Tải mã QR
      </Button>
    </div>
  );
}

function ShareMessageModal({
  open,
  onClose,
  invitation,
  onCopy,
}: {
  open: boolean;
  onClose: () => void;
  invitation: Invitation;
  onCopy: (text: string, done?: string) => Promise<void>;
}) {
  const [key, setKey] = useState(INVITE_TEMPLATES[1].key);
  const base = useMemo(() => {
    const tpl =
      INVITE_TEMPLATES.find((t) => t.key === key) ?? INVITE_TEMPLATES[0];
    return genericMessage(tpl.text, publicUrl(invitation));
  }, [key, invitation]);
  const [text, setText] = useState<string | null>(null);
  const value = text ?? base;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Gửi kèm lời nhắn"
      centered
      footer={
        <Button
          type="primary"
          shape="round"
          icon={<Copy size={16} />}
          onClick={() =>
            onCopy(value, "Đã sao chép lời nhắn kèm đường dẫn").then(onClose)
          }
        >
          Sao chép lời nhắn
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <Select
          value={key}
          onChange={(next) => {
            setKey(next);
            setText(null);
          }}
          className="w-full"
          options={INVITE_TEMPLATES.map((t) => ({
            value: t.key,
            label: t.label,
          }))}
        />
        <Input.TextArea
          rows={6}
          value={value}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="text-xs text-ink-3">
          Sửa lời nhắn tuỳ ý rồi dán vào Zalo / Messenger. Muốn điền đúng tên
          từng khách, dùng mục Khách mời.
        </div>
      </div>
    </Modal>
  );
}

const RSVP_LABEL: Record<string, { label: string; color: string }> = {
  ATTENDING: { label: "Tham dự", color: "green" },
  NOT_ATTENDING: { label: "Không tham dự", color: "red" },
};

function ResponsesTab({ invitationId }: { invitationId: string }) {
  const { data, loading, error, reload } = useDashboardQuery(
    () => api<Activity>(`/invitations/${invitationId}/activity`),
    [invitationId],
  );
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const s = data?.summary;
  return (
    <>
      <StatRow
        loading={loading}
        items={[
          { label: "Lượt xem", value: s?.views ?? 0 },
          { label: "Lời chúc", value: s?.wishes ?? 0 },
          { label: "Xác nhận tham dự", value: s?.rsvpAttending ?? 0 },
          { label: "Người dự kiến", value: s?.expectedPeople ?? 0 },
        ]}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          title="Xác nhận tham dự"
          description={
            s
              ? `${s.rsvpAttending} tham dự · ${s.rsvpNotAttending} không tham dự`
              : undefined
          }
        >
          {loading ? (
            <Skeleton active />
          ) : !data?.rsvps.length ? (
            <EmptyState
              illustration="empty-rsvp"
              title="Chưa có phản hồi"
              description="Khách xác nhận trên thiệp sẽ hiện ở đây."
              className="py-6!"
            />
          ) : (
            <div className="-mx-2 divide-y divide-line-subtle">
              {data.rsvps.map((r) => (
                <div key={r.id} className="flex items-start gap-3 px-2 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">
                      {r.honorific ? `${r.honorific} ${r.name}` : r.name}
                    </div>
                    {r.note && (
                      <div className="mt-0.5 text-[13px] text-ink-3">
                        {r.note}
                      </div>
                    )}
                    <div className="mt-0.5 text-xs text-ink-4">
                      {formatRelative(r.respondedAt)}
                    </div>
                  </div>
                  <Tag
                    color={RSVP_LABEL[r.status]?.color}
                    className="m-0! rounded-full!"
                  >
                    {RSVP_LABEL[r.status]?.label ?? r.status}
                    {r.companions ? ` +${r.companions}` : ""}
                  </Tag>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card
          title="Lời chúc"
          description={s ? `${s.wishes} lời chúc` : undefined}
        >
          {loading ? (
            <Skeleton active />
          ) : !data?.wishes.length ? (
            <EmptyState
              illustration="empty-wishes"
              title="Chưa có lời chúc"
              description="Lời chúc khách gửi trên thiệp sẽ hiện ở đây."
              className="py-6!"
            />
          ) : (
            <div className="-mx-2 divide-y divide-line-subtle">
              {data.wishes.map((w) => (
                <div
                  key={w.id}
                  className={`px-2 py-2.5 ${w.isHidden ? "opacity-50" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-ink">
                      {w.guestName}
                    </span>
                    <span className="shrink-0 text-xs text-ink-4">
                      {formatRelative(w.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 mb-0 text-[13px] leading-5 text-ink-2">
                    {w.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
