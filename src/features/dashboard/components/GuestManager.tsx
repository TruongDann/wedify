"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  App,
  AutoComplete,
  Button,
  Checkbox,
  Dropdown,
  Form,
  Input,
  Modal,
  Segmented,
  Select,
  Skeleton,
  Tag,
  Tooltip,
  Upload,
} from "antd";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload as UploadIcon,
  UsersRound,
} from "lucide-react";
import {
  api,
  errorText,
  formatRelative,
  useDashboardQuery,
} from "@/features/dashboard/api";
import { Callout, EmptyState, ErrorState, StatRow, UsageMeter } from "@/features/dashboard/ui";
import { Chip } from "@/features/editor/panels/left/ui";
import {
  INVITE_TEMPLATES,
  fillInviteMessage,
  templateForGroup,
} from "@/lib/inviteMessage";

type GuestGroup = "FAMILY" | "FRIEND" | "COLLEAGUE" | "OTHER";

interface Guest {
  id: string;
  name: string;
  honorific?: string | null;
  phone?: string | null;
  email?: string | null;
  group?: GuestGroup | null;
  note?: string | null;
  personalizedToken: string;
  /** Khách tự xác nhận qua link chung: không tính vào hạn mức khách của gói */
  selfRegistered?: boolean;
  createdAt?: string;
  sentAt?: string | null;
  viewedAt?: string | null;
  rsvp?: {
    status?: string;
    numberOfCompanions?: number | null;
    respondedAt?: string | null;
    note?: string | null;
  } | null;
}

/** Hạn mức khách mời của thiệp theo gói của chủ thiệp (GET /invitations/:id/guests/quota) */
interface GuestQuota {
  used: number;
  /** null = không giới hạn */
  limit: number | null;
  planName: string | null;
}

interface GuestInput {
  name: string;
  honorific?: string;
  phone?: string;
  email?: string;
  group?: GuestGroup;
  note?: string;
}

const GROUPS: { key: GuestGroup; label: string }[] = [
  { key: "FAMILY", label: "Gia đình" },
  { key: "FRIEND", label: "Bạn bè" },
  { key: "COLLEAGUE", label: "Đồng nghiệp" },
  { key: "OTHER", label: "Khác" },
];
const groupLabel = (group?: string | null) =>
  GROUPS.find((g) => g.key === group)?.label ?? "Khác";

const HONORIFICS = [
  "Anh",
  "Chị",
  "Em",
  "Bạn",
  "Cô",
  "Chú",
  "Bác",
  "Dì",
  "Cậu",
  "Mợ",
  "Thím",
  "Ông",
  "Bà",
];

type StatusFilter =
  "all" | "unsent" | "sent" | "viewed" | "attending" | "declined" | "pending";
const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Mọi trạng thái" },
  { value: "unsent", label: "Chưa gửi" },
  { value: "sent", label: "Đã gửi, chưa xem" },
  { value: "viewed", label: "Đã xem thiệp" },
  { value: "attending", label: "Tham dự" },
  { value: "declined", label: "Không tham dự" },
  { value: "pending", label: "Chưa phản hồi" },
];

const rsvpOf = (guest: Guest) => guest.rsvp?.status ?? "PENDING";
const matchesStatus = (guest: Guest, status: StatusFilter) => {
  switch (status) {
    case "unsent":
      return !guest.sentAt && !guest.viewedAt;
    case "sent":
      return !!guest.sentAt && !guest.viewedAt;
    case "viewed":
      return !!guest.viewedAt;
    case "attending":
      return rsvpOf(guest) === "ATTENDING";
    case "declined":
      return rsvpOf(guest) === "NOT_ATTENDING";
    case "pending":
      return rsvpOf(guest) === "PENDING";
    default:
      return true;
  }
};

// ---- Nhập danh sách ----

const parseCsv = (text: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  const delimiter =
    (text.split(/\r?\n/)[0].match(/;/g)?.length ?? 0) >
    (text.split(/\r?\n/)[0].match(/,/g)?.length ?? 0)
      ? ";"
      : ",";
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"';
        i += 1;
      } else quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(value);
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      value = "";
    } else value += char;
  }
  row.push(value);
  if (row.some((cell) => cell.trim())) rows.push(row);
  return rows;
};

const normalize = (text: string) =>
  text
    .replace(/^\uFEFF/, "")
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const toGroup = (value?: string): GuestGroup => {
  const key = normalize(value ?? "");
  if (["family", "gia_dinh", "ho_hang"].includes(key)) return "FAMILY";
  if (["friend", "ban_be", "ban"].includes(key)) return "FRIEND";
  if (["colleague", "dong_nghiep", "doi_tac"].includes(key)) return "COLLEAGUE";
  return "OTHER";
};

const COLUMN_ALIASES: Record<keyof GuestInput, string[]> = {
  name: ["name", "ten", "ho_ten", "ho_va_ten"],
  honorific: ["honorific", "xung_ho"],
  phone: ["phone", "sdt", "so_dien_thoai", "dien_thoai"],
  email: ["email"],
  group: ["group", "nhom"],
  note: ["note", "ghi_chu"],
};

const guestsFromCsv = (text: string): GuestInput[] => {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const keys = header.map(normalize);
  const col = (field: keyof GuestInput) =>
    keys.findIndex((k) => COLUMN_ALIASES[field].includes(k));
  const idx = Object.fromEntries(
    (Object.keys(COLUMN_ALIASES) as (keyof GuestInput)[]).map((f) => [
      f,
      col(f),
    ]),
  ) as Record<keyof GuestInput, number>;
  if (idx.name < 0) return [];
  const cell = (row: string[], field: keyof GuestInput) =>
    idx[field] >= 0 ? row[idx[field]]?.trim() || undefined : undefined;
  return rows
    .map((row) => ({
      name: cell(row, "name") ?? "",
      honorific: cell(row, "honorific"),
      phone: cell(row, "phone"),
      email: cell(row, "email"),
      group: toGroup(cell(row, "group")),
      note: cell(row, "note"),
    }))
    .filter((g) => g.name);
};

/** Dán danh sách: mỗi dòng một khách, "Tên, SĐT" (SĐT tuỳ chọn). */
const guestsFromText = (text: string, group: GuestGroup): GuestInput[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.split(/[,;\t]/).map((p) => p.trim()))
    .filter(([name]) => name)
    .map(([name, phone]) => ({ name, phone: phone || undefined, group }));

// ---- Thành phần chính ----

export function GuestManager({
  invitationId,
  slug,
}: {
  invitationId: string;
  slug: string;
}) {
  const { message, modal } = App.useApp();
  const { data, setData, loading, error, reload } = useDashboardQuery(
    () => api<Guest[]>(`/invitations/${invitationId}/guests`),
    [invitationId],
  );
  const guests = useMemo(() => data ?? [], [data]);
  const router = useRouter();
  const { data: quota } = useDashboardQuery(
    () => api<GuestQuota>(`/invitations/${invitationId}/guests/quota`),
    [invitationId],
  );
  // Đếm lại từ danh sách đang hiện để thêm / xoá khách là thanh hạn mức đổi ngay
  const quotaUsed = guests.filter((g) => !g.selfRegistered).length;
  const quotaLimit = quota?.limit ?? null;
  const quotaLeft = quotaLimit === null ? Infinity : Math.max(0, quotaLimit - quotaUsed);
  const limitText = quota?.planName
    ? `Gói ${quota.planName} cho tối đa ${quotaLimit} khách mời mỗi thiệp.`
    : `Gói hiện tại cho tối đa ${quotaLimit} khách mời mỗi thiệp.`;

  // Đã đủ khách của gói: mời nâng cấp thay vì mở form để rồi báo lỗi
  const whenRoom = (action: () => void) => () => {
    if (quotaLeft > 0) return action();
    modal.confirm({
      title: "Thiệp đã đủ khách mời",
      content: `${limitText} Nâng cấp gói để thêm khách có link riêng; khách vẫn tự xác nhận được qua link chung của thiệp.`,
      okText: "Xem các gói",
      cancelText: "Để sau",
      onOk: () => router.push("/dashboard/plan"),
    });
  };

  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<"ALL" | GuestGroup>("ALL");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const templates = useInviteTemplates(invitationId);

  const stats = useMemo(() => {
    const attending = guests.filter((g) => rsvpOf(g) === "ATTENDING");
    return {
      total: guests.length,
      sent: guests.filter((g) => g.sentAt || g.viewedAt).length,
      viewed: guests.filter((g) => g.viewedAt).length,
      attending: attending.length,
      people: attending.reduce(
        (sum, g) => sum + 1 + (g.rsvp?.numberOfCompanions ?? 0),
        0,
      ),
    };
  }, [guests]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("vi");
    return guests.filter(
      (g) =>
        (group === "ALL" || (g.group ?? "OTHER") === group) &&
        matchesStatus(g, status) &&
        (!q ||
          `${g.honorific ?? ""} ${g.name} ${g.phone ?? ""} ${g.email ?? ""}`
            .toLocaleLowerCase("vi")
            .includes(q)),
    );
  }, [guests, query, group, status]);

  const link = (guest: Guest) =>
    `${window.location.origin}/invitation/${slug}?g=${guest.personalizedToken}`;
  const patchGuest = (id: string, patch: Partial<Guest>) =>
    setData(
      (list) =>
        list?.map((g) => (g.id === id ? { ...g, ...patch } : g)) ?? null,
    );

  const copyText = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message.success(done);
      return true;
    } catch {
      message.error("Trình duyệt không cho sao chép, hãy thử lại");
      return false;
    }
  };

  // Sao chép lời mời đã điền tên + link riêng, rồi đánh dấu là đã gửi
  const copyInvite = async (guest: Guest) => {
    const text = fillInviteMessage(
      templates.textFor(guest.group ?? undefined),
      { name: guest.name, honorific: guest.honorific ?? undefined },
      link(guest),
    );
    if (
      !(await copyText(text, `Đã sao chép lời mời cho ${guest.name}`)) ||
      guest.sentAt
    )
      return;
    try {
      await api(`/guests/${guest.id}/mark-sent`, { method: "POST" });
      patchGuest(guest.id, { sentAt: new Date().toISOString() });
    } catch {
      // đánh dấu thất bại không ảnh hưởng việc gửi
    }
  };

  const remove = (guest: Guest) =>
    modal.confirm({
      title: `Xoá ${guest.name}?`,
      content:
        "Link riêng của khách này sẽ không còn dùng được và phản hồi tham dự (nếu có) cũng bị xoá.",
      okText: "Xoá khách",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: async () => {
        try {
          await api(`/guests/${guest.id}`, { method: "DELETE" });
          setData((list) => list?.filter((g) => g.id !== guest.id) ?? null);
          message.success("Đã xoá khách");
        } catch (err) {
          message.error(errorText(err, "Không xoá được khách, hãy thử lại"));
        }
      },
    });

  const saveGuest = async (values: GuestInput, guest: Guest | null) => {
    const body = JSON.stringify({
      name: values.name.trim(),
      honorific: values.honorific?.trim() || undefined,
      phone: values.phone?.trim() || undefined,
      email: values.email?.trim() || undefined,
      group: values.group ?? "OTHER",
      note: values.note?.trim() || undefined,
    });
    if (guest) {
      const updated = await api<Guest>(`/guests/${guest.id}`, {
        method: "PATCH",
        body,
      });
      patchGuest(guest.id, { ...updated, rsvp: guest.rsvp });
    } else {
      await api(`/invitations/${invitationId}/guests`, {
        method: "POST",
        body,
      });
      await reload();
    }
  };

  const importGuests = async (list: GuestInput[]) => {
    if (list.length > quotaLeft) {
      throw new Error(
        quotaLeft === 0
          ? `${limitText} Nâng cấp gói để thêm khách.`
          : `${limitText} Thiệp này chỉ còn thêm được ${quotaLeft} khách, danh sách có ${list.length} khách.`,
      );
    }
    await api(`/invitations/${invitationId}/guests/bulk`, {
      method: "POST",
      body: JSON.stringify({ guests: list }),
    });
    await reload();
  };

  if (error) return <ErrorState message={error} onRetry={reload} />;

  const groupCount = (key: GuestGroup) =>
    guests.filter((g) => (g.group ?? "OTHER") === key).length;

  return (
    <>
      <StatRow
        loading={loading}
        items={[
          { label: "Khách mời", value: stats.total },
          { label: "Đã gửi lời mời", value: stats.sent },
          { label: "Đã xem thiệp", value: stats.viewed },
          {
            label: "Tham dự (cả người đi cùng)",
            value: `${stats.attending} · ${stats.people}`,
          },
        ]}
      />

      {quotaLimit !== null && (
        <div className="mb-4 flex flex-col gap-3">
          <div className="rounded-2xl border border-line bg-white px-5 py-4">
            <UsageMeter icon={UsersRound} label="Khách mời có link riêng" used={quotaUsed} limit={quotaLimit} />
            <p className="mt-2 mb-0 text-xs text-ink-3">Khách tự xác nhận qua link chung của thiệp không tính vào hạn mức.</p>
          </div>
          {quotaUsed >= quotaLimit * 0.8 && (
            <Callout
              action={
                <Button size="small" shape="round" onClick={() => router.push("/dashboard/plan")}>
                  Nâng cấp gói
                </Button>
              }
            >
              {quotaLeft === 0
                ? `${limitText} Nâng cấp để thêm khách có link riêng.`
                : `${limitText} Thiệp này còn thêm được ${quotaLeft} khách.`}
            </Callout>
          )}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <Input
            allowClear
            prefix={<Search size={15} className="text-ink-3" />}
            placeholder="Tìm tên, số điện thoại, email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="sm:max-w-72"
          />
          <Select<StatusFilter>
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
            className="sm:w-48"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            shape="round"
            icon={<MessageSquareText size={16} />}
            onClick={() => setTemplatesOpen(true)}
          >
            Mẫu lời mời
          </Button>
          <Button
            shape="round"
            icon={<UploadIcon size={16} />}
            onClick={whenRoom(() => setImportOpen(true))}
          >
            Nhập danh sách
          </Button>
          <Button
            type="primary"
            shape="round"
            icon={<Plus size={16} />}
            onClick={whenRoom(() => setEditing("new"))}
          >
            Thêm khách
          </Button>
        </div>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto scrollbar-hide">
        <Chip active={group === "ALL"} onClick={() => setGroup("ALL")}>
          Tất cả {guests.length}
        </Chip>
        {GROUPS.map((g) => (
          <Chip
            key={g.key}
            active={group === g.key}
            onClick={() => setGroup(g.key)}
          >
            {g.label} {groupCount(g.key)}
          </Chip>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div className="p-5">
            <Skeleton active avatar paragraph={{ rows: 1 }} />
            <Skeleton active avatar paragraph={{ rows: 1 }} className="mt-4!" />
          </div>
        ) : guests.length === 0 ? (
          <EmptyState
            illustration="empty-invitations"
            title="Chưa có khách mời nào"
            description="Thêm khách để mỗi người nhận một link thiệp hiện đúng tên mình, và biết ai đã xem, ai sẽ đến."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  type="primary"
                  shape="round"
                  icon={<Plus size={16} />}
                  onClick={() => setEditing("new")}
                >
                  Thêm khách
                </Button>
                <Button
                  shape="round"
                  icon={<UploadIcon size={16} />}
                  onClick={() => setImportOpen(true)}
                >
                  Nhập danh sách
                </Button>
              </div>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyState
            illustration="empty-search"
            title="Không có khách phù hợp"
            description="Thử đổi từ khoá, nhóm hoặc trạng thái."
          />
        ) : (
          <ul className="m-0 list-none divide-y divide-line-subtle p-0">
            {visible.map((guest) => (
              <GuestRowItem
                key={guest.id}
                guest={guest}
                onCopyInvite={() => copyInvite(guest)}
                onCopyLink={() =>
                  copyText(link(guest), "Đã sao chép link riêng")
                }
                onOpen={() =>
                  window.open(link(guest), "_blank", "noopener,noreferrer")
                }
                onEdit={() => setEditing(guest)}
                onDelete={() => remove(guest)}
              />
            ))}
          </ul>
        )}
      </div>
      {!loading && visible.length > 0 && (
        <div className="mt-2.5 text-[13px] text-ink-3">
          {visible.length === guests.length
            ? `${guests.length} khách`
            : `${visible.length} / ${guests.length} khách`}
        </div>
      )}

      <GuestFormModal
        editing={editing}
        onClose={() => setEditing(null)}
        onSave={saveGuest}
      />
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={importGuests}
      />
      <TemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        templates={templates}
      />
    </>
  );
}

// ---- Một hàng khách ----

function GuestRowItem({
  guest,
  onCopyInvite,
  onCopyLink,
  onOpen,
  onEdit,
  onDelete,
}: {
  guest: Guest;
  onCopyInvite: () => void;
  onCopyLink: () => void;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const rsvp = rsvpOf(guest);
  const companions = guest.rsvp?.numberOfCompanions ?? 0;
  const delivery = guest.viewedAt
    ? { label: "Đã xem", color: "processing", time: guest.viewedAt }
    : guest.sentAt
      ? { label: "Đã gửi", color: "default", time: guest.sentAt }
      : null;
  const details = [guest.phone, guest.email, guest.note]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-surface-subtle md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[15px] font-semibold text-link">
          {guest.name.trim().split(/\s+/).pop()?.[0]?.toUpperCase() ?? "?"}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-sm font-semibold text-ink">
              {guest.honorific
                ? `${guest.honorific} ${guest.name}`
                : guest.name}
            </span>
            <span className="rounded-full bg-surface-muted px-2 py-px text-[11.5px] font-medium text-ink-2">
              {groupLabel(guest.group)}
            </span>
          </div>
          <div className="mt-0.5 truncate text-xs text-ink-3">
            {details || "Chưa có số điện thoại"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 md:w-64 md:justify-end">
        {delivery ? (
          <Tooltip title={formatRelative(delivery.time)}>
            <Tag color={delivery.color} className="m-0! rounded-full!">
              {delivery.label}
            </Tag>
          </Tooltip>
        ) : (
          <Tag className="m-0! rounded-full! border-dashed!">Chưa gửi</Tag>
        )}
        {rsvp === "ATTENDING" ? (
          <Tag color="green" className="m-0! rounded-full!">
            Tham dự{companions ? ` +${companions}` : ""}
          </Tag>
        ) : rsvp === "NOT_ATTENDING" ? (
          <Tag color="red" className="m-0! rounded-full!">
            Không tham dự
          </Tag>
        ) : (
          <Tag color="gold" className="m-0! rounded-full!">
            Chưa phản hồi
          </Tag>
        )}
      </div>

      <div className="flex items-center gap-1 md:justify-end">
        <Button
          size="small"
          shape="round"
          type={guest.sentAt || guest.viewedAt ? "default" : "primary"}
          icon={<Copy size={14} />}
          onClick={onCopyInvite}
        >
          {guest.sentAt || guest.viewedAt ? "Sao chép lại" : "Sao chép lời mời"}
        </Button>
        <Tooltip title="Sao chép link riêng">
          <button
            type="button"
            aria-label="Sao chép link riêng"
            onClick={onCopyLink}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-surface-muted transition-colors"
          >
            <Link2 size={16} />
          </button>
        </Tooltip>
        <Dropdown
          trigger={["click"]}
          placement="bottomRight"
          menu={{
            items: [
              {
                key: "open",
                icon: <ExternalLink size={14} />,
                label: "Mở link của khách",
                onClick: onOpen,
              },
              {
                key: "edit",
                icon: <Pencil size={14} />,
                label: "Sửa thông tin",
                onClick: onEdit,
              },
              { type: "divider" },
              {
                key: "delete",
                icon: <Trash2 size={14} />,
                label: "Xoá khách",
                danger: true,
                onClick: onDelete,
              },
            ],
          }}
        >
          <button
            type="button"
            aria-label="Thao tác khác"
            title="Thao tác khác"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-2 hover:bg-surface-muted transition-colors"
          >
            <MoreHorizontal size={16} />
          </button>
        </Dropdown>
      </div>
    </li>
  );
}

// ---- Thêm / sửa khách ----

function GuestFormModal({
  editing,
  onClose,
  onSave,
}: {
  editing: Guest | "new" | null;
  onClose: () => void;
  onSave: (values: GuestInput, guest: Guest | null) => Promise<void>;
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm<GuestInput>();
  const [saving, setSaving] = useState(false);
  const guest = editing && editing !== "new" ? editing : null;

  useEffect(() => {
    if (!editing) return;
    form.resetFields();
    if (guest) {
      form.setFieldsValue({
        name: guest.name,
        honorific: guest.honorific ?? undefined,
        phone: guest.phone ?? undefined,
        email: guest.email ?? undefined,
        group: guest.group ?? "OTHER",
        note: guest.note ?? undefined,
      });
    }
  }, [editing, guest, form]);

  const submit = async (keepOpen: boolean) => {
    const values = await form.validateFields().catch(() => null);
    if (!values) return;
    setSaving(true);
    try {
      await onSave(values, guest);
      message.success(
        guest ? "Đã lưu thông tin khách" : `Đã thêm ${values.name.trim()}`,
      );
      if (keepOpen) {
        const lastGroup = values.group;
        form.resetFields();
        form.setFieldsValue({ group: lastGroup });
      } else onClose();
    } catch (err) {
      message.error(errorText(err, "Không lưu được, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!editing}
      onCancel={onClose}
      title={guest ? "Sửa thông tin khách" : "Thêm khách mời"}
      centered
      destroyOnHidden
      footer={
        <div className="flex justify-end gap-2">
          {!guest && (
            <Button shape="round" loading={saving} onClick={() => submit(true)}>
              Thêm & nhập tiếp
            </Button>
          )}
          <Button
            type="primary"
            shape="round"
            loading={saving}
            onClick={() => submit(false)}
          >
            {guest ? "Lưu" : "Thêm khách"}
          </Button>
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{ group: "OTHER" }}
        className="pt-1"
      >
        <div className="grid grid-cols-[120px_1fr] gap-x-3">
          <Form.Item label="Xưng hô" name="honorific">
            <AutoComplete
              options={HONORIFICS.map((value) => ({ value }))}
              placeholder="Anh, Chị…"
              filterOption
            />
          </Form.Item>
          <Form.Item
            label="Tên khách"
            name="name"
            rules={[
              { required: true, whitespace: true, message: "Nhập tên khách" },
            ]}
          >
            <Input placeholder="VD: Minh Anh" autoFocus />
          </Form.Item>
        </div>
        <Form.Item label="Nhóm" name="group">
          <Segmented
            block
            options={GROUPS.map((g) => ({ value: g.key, label: g.label }))}
          />
        </Form.Item>
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
          <Form.Item label="Số điện thoại" name="phone">
            <Input placeholder="090…" inputMode="tel" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[{ type: "email", message: "Email chưa đúng định dạng" }]}
          >
            <Input placeholder="ten@email.com" inputMode="email" />
          </Form.Item>
        </div>
        <Form.Item label="Ghi chú" name="note" className="mb-0!">
          <Input.TextArea rows={2} placeholder="VD: Bạn cấp 3, ngồi bàn số 5" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

// ---- Nhập danh sách ----

function ImportModal({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (list: GuestInput[]) => Promise<void>;
}) {
  const { message } = App.useApp();
  const [mode, setMode] = useState<"paste" | "file">("paste");
  const [text, setText] = useState("");
  const [pasteGroup, setPasteGroup] = useState<GuestGroup>("FRIEND");
  const [fileGuests, setFileGuests] = useState<GuestInput[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);

  const list =
    mode === "paste" ? guestsFromText(text, pasteGroup) : (fileGuests ?? []);

  const reset = () => {
    setText("");
    setFileGuests(null);
    setFileName("");
  };

  const readFile = async (file: File) => {
    const parsed = guestsFromCsv(await file.text());
    setFileName(file.name);
    setFileGuests(parsed);
    if (!parsed.length)
      message.error(
        "Không đọc được khách nào. File cần có cột tên (ten / name) ở dòng đầu.",
      );
    return false;
  };

  const submit = async () => {
    if (!list.length) return;
    setSaving(true);
    try {
      await onImport(list);
      message.success(`Đã thêm ${list.length} khách`);
      reset();
      onClose();
    } catch (err) {
      message.error(errorText(err, "Không nhập được danh sách, hãy thử lại"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Nhập danh sách khách"
      centered
      width={560}
      okText={list.length ? `Thêm ${list.length} khách` : "Thêm khách"}
      cancelText="Huỷ"
      onOk={submit}
      okButtonProps={{
        shape: "round",
        loading: saving,
        disabled: !list.length,
      }}
      cancelButtonProps={{ shape: "round" }}
    >
      <div className="flex flex-col gap-4 pt-1">
        <Segmented
          block
          value={mode}
          onChange={(value) => setMode(value as "paste" | "file")}
          options={[
            { value: "paste", label: "Dán danh sách" },
            { value: "file", label: "Từ file Excel / CSV" },
          ]}
        />

        {mode === "paste" ? (
          <>
            <Input.TextArea
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                "Mỗi dòng một khách, có thể kèm số điện thoại:\nNguyễn Văn An, 0901234567\nTrần Thị Bình\nLê Minh Châu, 0912345678"
              }
            />
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
              Xếp vào nhóm
              <Select<GuestGroup>
                size="small"
                value={pasteGroup}
                onChange={setPasteGroup}
                options={GROUPS.map((g) => ({ value: g.key, label: g.label }))}
                className="w-36"
              />
            </div>
          </>
        ) : (
          <>
            <Upload.Dragger
              accept=".csv,text/csv"
              showUploadList={false}
              beforeUpload={readFile}
              className="block"
            >
              <div className="flex flex-col items-center gap-1.5 py-3">
                <FileSpreadsheet size={26} className="text-link" />
                <div className="text-sm font-semibold text-ink">
                  {fileName || "Bấm hoặc kéo thả file CSV vào đây"}
                </div>
                <div className="text-xs text-ink-3">
                  {fileGuests
                    ? `Đọc được ${fileGuests.length} khách`
                    : "Excel: Tệp → Lưu thành → CSV UTF-8"}
                </div>
              </div>
            </Upload.Dragger>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-subtle px-4 py-3 text-[13px] text-ink-2">
              <span>
                Cột: tên, xưng hô, SĐT, email, nhóm, ghi chú — chỉ cột tên là
                bắt buộc.
              </span>
              <a
                href="/templates/khach-moi-mau.csv"
                download
                className="flex shrink-0 items-center gap-1 font-semibold text-link! hover:text-primary-dark! transition-colors"
              >
                <Download size={14} /> File mẫu
              </a>
            </div>
          </>
        )}

        {list.length > 0 && (
          <div className="rounded-xl border border-line">
            <div className="border-b border-line-subtle px-4 py-2 text-[13px] font-medium text-ink-2">
              Xem trước ({list.length} khách)
            </div>
            <ul className="m-0 max-h-40 list-none overflow-y-auto p-0">
              {list.slice(0, 50).map((g, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 px-4 py-1.5 text-[13px]"
                >
                  <Check size={13} className="shrink-0 text-link" />
                  <span className="min-w-0 flex-1 truncate text-ink">
                    {g.honorific ? `${g.honorific} ${g.name}` : g.name}
                  </span>
                  <span className="shrink-0 text-ink-3">
                    {[g.phone, groupLabel(g.group)].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ---- Mẫu lời mời (lưu trên trình duyệt theo từng thiệp) ----

function useInviteTemplates(invitationId: string) {
  const storageKey = `wedify:invite-templates:${invitationId}`;
  const defaults = Object.fromEntries(
    INVITE_TEMPLATES.map((t) => [t.key, t.text]),
  );
  // Đọc mẫu đã lưu ngay khi khởi tạo (component chỉ render phía trình duyệt, sau khi tải xong thiệp)
  const [saved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "null") as {
        templates?: Record<string, string>;
        autoByGroup?: boolean;
        fixedKey?: string;
      } | null;
    } catch {
      return null; // bộ nhớ trình duyệt bị chặn: dùng mẫu mặc định
    }
  });
  const [texts, setTexts] = useState<Record<string, string>>({
    ...defaults,
    ...saved?.templates,
  });
  const [autoByGroup, setAutoByGroup] = useState(saved?.autoByGroup ?? true);
  const [fixedKey, setFixedKey] = useState(
    saved?.fixedKey ?? INVITE_TEMPLATES[0].key,
  );

  const persist = (next: {
    templates?: Record<string, string>;
    autoByGroup?: boolean;
    fixedKey?: string;
  }) => {
    const state = {
      templates: next.templates ?? texts,
      autoByGroup: next.autoByGroup ?? autoByGroup,
      fixedKey: next.fixedKey ?? fixedKey,
    };
    setTexts(state.templates);
    setAutoByGroup(state.autoByGroup);
    setFixedKey(state.fixedKey);
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // không lưu được thì vẫn dùng trong phiên này
    }
  };

  return {
    texts,
    defaults,
    autoByGroup,
    fixedKey,
    persist,
    textFor: (group?: string) =>
      texts[autoByGroup ? templateForGroup(group) : fixedKey],
  };
}

type InviteTemplates = ReturnType<typeof useInviteTemplates>;

function TemplatesModal({
  open,
  onClose,
  templates,
}: {
  open: boolean;
  onClose: () => void;
  templates: InviteTemplates;
}) {
  const [key, setKey] = useState(INVITE_TEMPLATES[0].key);
  const text = templates.texts[key] ?? "";
  const preview = fillInviteMessage(
    text,
    { name: "Minh Anh", honorific: "Chị" },
    "wedify.vn/…",
  );
  const insert = (token: string) =>
    templates.persist({
      templates: {
        ...templates.texts,
        [key]: `${text}${text.endsWith(" ") || !text ? "" : " "}${token}`,
      },
    });

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Mẫu lời mời gửi khách"
      centered
      width={600}
      footer={null}
    >
      <div className="flex flex-col gap-4 pt-1">
        <p className="m-0 text-[13px] leading-5 text-ink-3">
          Bấm &quot;Sao chép lời mời&quot; ở từng khách để có tin nhắn đã điền
          sẵn tên và link riêng, dán vào Zalo / Messenger là gửi được. Mẫu được
          lưu trên trình duyệt này.
        </p>
        <Segmented
          block
          value={key}
          onChange={(value) => setKey(String(value))}
          options={INVITE_TEMPLATES.map((t) => ({
            value: t.key,
            label: t.label.split(" (")[0],
          }))}
        />
        <div>
          <Input.TextArea
            rows={5}
            value={text}
            onChange={(e) =>
              templates.persist({
                templates: { ...templates.texts, [key]: e.target.value },
              })
            }
          />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-ink-3">Chèn:</span>
            {[
              ["{xung_ho}", "Xưng hô"],
              ["{ten}", "Tên khách"],
              ["{link}", "Link thiệp"],
            ].map(([token, label]) => (
              <button
                key={token}
                type="button"
                onClick={() => insert(token)}
                className="h-6 rounded-full border border-line-strong bg-white px-2.5 text-xs font-medium text-ink-2 hover:bg-surface-muted transition-colors"
              >
                {label}
              </button>
            ))}
            <Button
              size="small"
              type="text"
              icon={<RotateCcw size={13} />}
              className="ml-auto!"
              disabled={text === templates.defaults[key]}
              onClick={() =>
                templates.persist({
                  templates: {
                    ...templates.texts,
                    [key]: templates.defaults[key],
                  },
                })
              }
            >
              Khôi phục mẫu gốc
            </Button>
          </div>
        </div>
        <div className="rounded-xl bg-surface-subtle px-4 py-3">
          <div className="mb-1 text-xs font-medium text-ink-3">
            Xem trước (gửi cho Chị Minh Anh)
          </div>
          <div className="whitespace-pre-line text-[13px] leading-5 text-ink">
            {preview}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line-subtle pt-4">
          <Checkbox
            checked={templates.autoByGroup}
            onChange={(e) =>
              templates.persist({ autoByGroup: e.target.checked })
            }
          >
            <span className="text-[13px] text-ink-2">
              Tự chọn mẫu theo nhóm khách (gia đình → trang trọng, bạn bè → thân
              mật, còn lại → lịch sự)
            </span>
          </Checkbox>
          {!templates.autoByGroup && (
            <div className="flex items-center gap-2 pl-6 text-[13px] text-ink-2">
              Luôn dùng mẫu
              <Select
                size="small"
                value={templates.fixedKey}
                onChange={(value) => templates.persist({ fixedKey: value })}
                options={INVITE_TEMPLATES.map((t) => ({
                  value: t.key,
                  label: t.label,
                }))}
                className="w-64"
              />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
