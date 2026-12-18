import { api } from "./api";

// Yêu cầu hỗ trợ: GET/POST /support/tickets, GET /support/tickets/:id,
// POST /support/tickets/:id/messages, POST /support/tickets/:id/close

export type SupportTopic = "ACCOUNT" | "PAYMENT" | "EDITOR" | "INVITATION" | "GIFT" | "OTHER";
export type SupportStatus = "OPEN" | "ANSWERED" | "CLOSED";

export const MAX_SUPPORT_IMAGES = 3;

export interface SupportMessage {
  id: string;
  fromStaff: boolean;
  content: string;
  imageUrls: string[] | null;
  createdAt: string;
}

interface SupportTicketBase {
  id: string;
  subject: string;
  topic: SupportTopic;
  status: SupportStatus;
  lastMessageAt: string;
  createdAt: string;
  invitation: { id: string; title: string; slug: string } | null;
  _count: { messages: number };
}

export interface SupportTicketSummary extends SupportTicketBase {
  lastMessage: Pick<SupportMessage, "content" | "fromStaff" | "createdAt"> | null;
}

export interface SupportTicket extends SupportTicketBase {
  messages: SupportMessage[];
}

export const SUPPORT_TOPIC: Record<SupportTopic, string> = {
  ACCOUNT: "Tài khoản",
  PAYMENT: "Thanh toán & gói",
  EDITOR: "Thiết kế thiệp",
  INVITATION: "Gửi thiệp & khách mời",
  GIFT: "Quà tặng & ví",
  OTHER: "Khác",
};

export const SUPPORT_STATUS: Record<SupportStatus, { label: string; color: string }> = {
  OPEN: { label: "Chờ hỗ trợ", color: "gold" },
  ANSWERED: { label: "Đã trả lời", color: "green" },
  CLOSED: { label: "Đã đóng", color: "default" },
};

export interface SupportMessageInput {
  content: string;
  imageUrls?: string[];
}

export const fetchSupportTickets = () => api<SupportTicketSummary[]>("/support/tickets");

export const fetchSupportTicket = (id: string) =>
  api<SupportTicket>(`/support/tickets/${encodeURIComponent(id)}`);

export const createSupportTicket = (
  input: SupportMessageInput & { topic: SupportTopic; subject: string; invitationId?: string },
) => api<SupportTicket>("/support/tickets", { method: "POST", body: JSON.stringify(input) });

export const replySupportTicket = (id: string, input: SupportMessageInput) =>
  api<SupportTicket>(`/support/tickets/${encodeURIComponent(id)}/messages`, {
    method: "POST",
    body: JSON.stringify(input),
  });

export const closeSupportTicket = (id: string) =>
  api<SupportTicket>(`/support/tickets/${encodeURIComponent(id)}/close`, { method: "POST" });
