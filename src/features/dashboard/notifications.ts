import { BadgeCheck, CalendarCheck, Gift, LifeBuoy, MessageSquareHeart, Wallet, type LucideIcon } from "lucide-react";
import { api } from "./api";

// Thông báo / Hoạt động: GET /notifications, GET /notifications/unread-count,
// PATCH /notifications/:id/read, POST /notifications/read-all

export type NotificationType = "WISH" | "RSVP" | "GIFT" | "PAYMENT" | "WALLET" | "SUPPORT";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  /** Trang trong dashboard mở ra khi bấm vào */
  link: string | null;
  invitationId: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  total: number;
  page: number;
  pageSize: number;
  unreadCount: number;
}

export const NOTIFICATION_TYPES: NotificationType[] = ["WISH", "RSVP", "GIFT", "PAYMENT", "WALLET", "SUPPORT"];

export const NOTIFICATION_TYPE: Record<NotificationType, { label: string; icon: LucideIcon; tone: string }> = {
  WISH: { label: "Lời chúc", icon: MessageSquareHeart, tone: "bg-primary-soft text-link" },
  RSVP: { label: "Xác nhận tham dự", icon: CalendarCheck, tone: "bg-azure-soft text-ink-2" },
  GIFT: { label: "Quà tặng", icon: Gift, tone: "bg-lavender/30 text-ink" },
  PAYMENT: { label: "Thanh toán", icon: BadgeCheck, tone: "bg-primary-soft text-link" },
  WALLET: { label: "Ví", icon: Wallet, tone: "bg-azure-soft text-ink-2" },
  SUPPORT: { label: "Hỗ trợ", icon: LifeBuoy, tone: "bg-primary-soft text-link" },
};

export const fetchNotifications = ({
  type,
  unread,
  page = 1,
}: { type?: NotificationType; unread?: boolean; page?: number } = {}) => {
  const params = new URLSearchParams({ page: String(page) });
  if (type) params.set("type", type);
  if (unread) params.set("unread", "1");
  return api<NotificationPage>(`/notifications?${params}`);
};

export const fetchUnreadCount = () => api<{ unreadCount: number }>("/notifications/unread-count");

export const markNotificationRead = (id: string) =>
  api<{ unreadCount: number }>(`/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });

export const markAllNotificationsRead = () => api<{ unreadCount: number }>("/notifications/read-all", { method: "POST" });

// Đồng bộ số chưa đọc giữa chuông trên thanh trên và trang Hoạt động (cùng một tab trình duyệt)
const UNREAD_EVENT = "wedify:notifications-unread";

export const publishUnreadCount = (count: number) =>
  window.dispatchEvent(new CustomEvent<number>(UNREAD_EVENT, { detail: count }));

export const subscribeUnreadCount = (listener: (count: number) => void) => {
  const handler = (event: Event) => listener((event as CustomEvent<number>).detail);
  window.addEventListener(UNREAD_EVENT, handler);
  return () => window.removeEventListener(UNREAD_EVENT, handler);
};
