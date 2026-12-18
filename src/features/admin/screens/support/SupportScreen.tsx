"use client";

import { useCallback, useEffect, useState } from "react";
import { Avatar, Button, Card, Drawer, Empty, Image, Input, Segmented, Select, Space, Spin, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import { CustomerServiceOutlined, ReloadOutlined, SendOutlined } from "@ant-design/icons";
import { request } from "@/features/admin/api/client";
import { DataTable } from "@/features/admin/components/DataTable";
import { adminStyles as styles } from "@/features/admin/theme/theme";
import type { AnyRow } from "@/features/admin/types";
import { formatDateTime as date } from "@/features/admin/utils/format";
import { adminMessage as message } from "@/features/admin/utils/message";

type Status = "OPEN" | "ANSWERED" | "CLOSED";

const STATUS: Record<Status, { label: string; color: string }> = {
  OPEN: { label: "Chờ hỗ trợ", color: "gold" },
  ANSWERED: { label: "Đã trả lời", color: "green" },
  CLOSED: { label: "Đã đóng", color: "default" },
};

const TOPIC: Record<string, string> = {
  ACCOUNT: "Tài khoản", PAYMENT: "Thanh toán & gói", EDITOR: "Thiết kế thiệp",
  INVITATION: "Gửi thiệp & khách mời", GIFT: "Quà tặng & ví", OTHER: "Khác",
};

const statusTag = (value: Status) => <Tag color={STATUS[value]?.color}>{STATUS[value]?.label ?? value}</Tag>;

/** Hội thoại của một yêu cầu: tin nhắn người dùng bên trái, đội hỗ trợ bên phải; trả lời và đổi trạng thái. */
function TicketDrawer({ id, onClose, onChanged }: { id: string | null; onClose: () => void; onChanged: () => void }) {
  const [ticket, setTicket] = useState<AnyRow | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    request(`/admin/support/tickets/${id}`)
      .then((data) => !cancelled && setTicket(data))
      .catch((error) => message.error((error as Error).message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const close = () => {
    setTicket(null);
    setReply("");
    onClose();
  };

  const send = async () => {
    if (!id || !reply.trim()) return;
    setBusy(true);
    try {
      setTicket(await request(`/admin/support/tickets/${id}/messages`, { method: "POST", body: JSON.stringify({ content: reply.trim() }) }));
      setReply("");
      message.success("Đã gửi trả lời, người dùng nhận thông báo");
      onChanged();
    } catch (error) {
      message.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (status: Status) => {
    if (!id) return;
    try {
      setTicket(await request(`/admin/support/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }));
      onChanged();
    } catch (error) {
      message.error((error as Error).message);
    }
  };

  return (
    <Drawer open={!!id} onClose={close} width={600} title={ticket?.subject ?? "Yêu cầu hỗ trợ"} destroyOnHidden
      extra={ticket && <Select<Status> value={ticket.status} style={{ width: 140 }} onChange={changeStatus}
        options={(Object.keys(STATUS) as Status[]).map((value) => ({ value, label: STATUS[value].label }))} />}>
      {!ticket ? <div className="grid h-40 place-items-center"><Spin /></div> : <>
        <div className={`mb-4 text-[13px] ${styles.muted}`}>
          <b className="text-[#172033]">{ticket.user?.name || ticket.user?.email}</b> · {ticket.user?.email} · {TOPIC[ticket.topic] ?? ticket.topic}
          {ticket.invitation && <> · Thiệp: <a href={`/thiep/${ticket.invitation.slug}`} target="_blank" rel="noopener noreferrer">{ticket.invitation.title}</a></>}
        </div>
        <div className="flex flex-col gap-4">
          {ticket.messages.map((item: AnyRow) => (
            <div key={item.id} className={`flex flex-col ${item.fromStaff ? "items-end" : "items-start"}`}>
              <div className={`mb-1 text-xs ${styles.muted}`}>{item.fromStaff ? "Đội hỗ trợ" : "Người dùng"} · {date(item.createdAt)}</div>
              <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 whitespace-pre-line break-words ${item.fromStaff ? "bg-[#eef2ff]" : "border border-[#e9edf4] bg-white"}`}>{item.content}</div>
              {Array.isArray(item.imageUrls) && item.imageUrls.length > 0 && (
                <Space className="mt-2" wrap>
                  {item.imageUrls.map((url: string) => <Image key={url} src={url} alt="Ảnh đính kèm" height={88} className="rounded-lg object-cover" />)}
                </Space>
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-[#e9edf4] pt-4">
          <Input.TextArea rows={4} maxLength={5000} showCount value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Trả lời người dùng (họ nhận thông báo trên chuông)" />
          <div className="mt-3 flex justify-end">
            <Button type="primary" icon={<SendOutlined />} loading={busy} disabled={!reply.trim()} onClick={send}>Gửi trả lời</Button>
          </div>
        </div>
      </>}
    </Drawer>
  );
}

export function SupportScreen() {
  const [status, setStatus] = useState<Status | "ALL">("OPEN");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AnyRow[]; total: number; counts: Partial<Record<Status, number>> }>({ items: [], total: 0, counts: {} });
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    const query = new URLSearchParams({ page: String(page) });
    if (status !== "ALL") query.set("status", status);
    request(`/admin/support/tickets?${query}`)
      .then((result) => setData(result))
      .catch((error) => message.error((error as Error).message))
      .finally(() => setLoading(false));
  }, [status, page]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  const columns: ColumnsType<AnyRow> = [
    { title: "Người gửi", width: 220, render: (_, r) => <Space><Avatar src={r.user?.avatarUrl}>{String(r.user?.name || r.user?.email || "?").charAt(0).toUpperCase()}</Avatar><div><b>{r.user?.name || "Chưa cập nhật"}</b><div className={styles.muted}>{r.user?.email}</div></div></Space> },
    { title: "Yêu cầu", render: (_, r) => <div><b>{r.subject}</b><div className={`line-clamp-1 ${styles.muted}`}>{r.lastMessage?.fromStaff ? "Đã trả lời: " : ""}{r.lastMessage?.content}</div></div> },
    { title: "Chủ đề", dataIndex: "topic", width: 150, render: (v) => TOPIC[v] ?? v },
    { title: "Thiệp", width: 160, render: (_, r) => r.invitation?.title ?? "—" },
    { title: "Tin nhắn", width: 90, render: (_, r) => r._count?.messages ?? 0 },
    { title: "Trạng thái", dataIndex: "status", width: 120, render: statusTag },
    { title: "Cập nhật", dataIndex: "lastMessageAt", width: 150, render: date },
    { title: "", width: 90, fixed: "right", render: (_, r) => <Button size="small" onClick={() => setOpenId(r.id)}>Mở</Button> },
  ];

  const count = (key: Status) => data.counts[key] ?? 0;

  return <Card className={styles.panel}>
    <div className={styles.toolbar}>
      <Segmented<Status | "ALL"> value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={[
        { value: "OPEN", label: `Chờ hỗ trợ (${count("OPEN")})` },
        { value: "ANSWERED", label: `Đã trả lời (${count("ANSWERED")})` },
        { value: "CLOSED", label: `Đã đóng (${count("CLOSED")})` },
        { value: "ALL", label: "Tất cả" },
      ]} />
      <Button icon={<ReloadOutlined />} onClick={load}>Tải lại</Button>
    </div>
    <DataTable<AnyRow> loading={loading} dataSource={data.items} columns={columns} scroll={{ x: 1100 }}
      onRow={(record) => ({ onDoubleClick: () => setOpenId(record.id) })}
      locale={{ emptyText: <Empty image={<CustomerServiceOutlined className="text-4xl text-[#9aa6bb]" />} description="Không có yêu cầu nào" /> }}
      pagination={{ current: page, pageSize: 20, total: data.total, showSizeChanger: false, onChange: setPage }} />
    <TicketDrawer id={openId} onClose={() => setOpenId(null)} onChanged={load} />
  </Card>;
}
