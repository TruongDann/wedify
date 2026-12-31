"use client";

import { useEffect, useState } from "react";
import type { TablePaginationConfig } from "antd";
import { api, useDashboardQuery, type PaymentStatus, type PlanInfo } from "@/features/dashboard/api";
import type { AddonPurchase } from "@/features/dashboard/addons";
import type { SupportStatus, SupportTicket, SupportTicketSummary } from "@/features/dashboard/support";
import type { PlanTierName } from "@/lib/auth";

// Dữ liệu trang quản trị: dùng chung `api`, `useDashboardQuery` và các kiểu của dashboard

export interface AdminUserRef {
  id: string;
  email: string;
  name: string | null;
}

export interface AdminPage<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type UserRole = "HOST" | "ADMIN";

export interface AdminUser extends AdminUserRef {
  phone: string | null;
  avatarUrl: string | null;
  role: UserRole;
  isLocked: boolean;
  planExpiresAt: string | null;
  deletionRequestedAt: string | null;
  createdAt: string;
  plan: { tier: PlanTierName; name: string } | null;
  _count: { invitations: number };
}

export interface AdminSubscription {
  id: string;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentCode: string | null;
  startedAt: string;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
  plan: { tier: PlanTierName; name: string };
  user: AdminUserRef;
}

export type AdminAddonPurchase = AddonPurchase & { user: AdminUserRef };

export type TopupStatus = "PENDING" | "PAID" | "CANCELLED";

export interface AdminTopup {
  id: string;
  hearts: number;
  amountVnd: number;
  paymentCode: string;
  status: TopupStatus;
  createdAt: string;
  user: AdminUserRef;
}

export type AdminInvitationStatus = "DRAFT" | "PUBLISHED" | "EXPIRED";

export interface AdminInvitation {
  id: string;
  title: string;
  slug: string;
  status: AdminInvitationStatus;
  viewCount: number;
  eventDate: string | null;
  createdAt: string;
  updatedAt: string;
  user: AdminUserRef;
  _count: { guests: number; wishes: number; gifts: number };
}

export interface AdminUserDetail extends Omit<AdminUser, "plan" | "_count"> {
  emailVerified: string | null;
  bonusViews: number;
  bonusImages: number;
  bonusInvitations: number;
  plan: PlanInfo | null;
  providers: string[];
  totalViews: number;
  lastActiveAt: string | null;
  wallet: { balance: number; heartBalance: number; receivedHearts: number } | null;
  invitations: Pick<AdminInvitation, "id" | "slug" | "title" | "status" | "viewCount" | "updatedAt">[];
  subscriptions: Omit<AdminSubscription, "user">[];
  addonPurchases: AddonPurchase[];
  supportTickets: { id: string; subject: string; status: SupportStatus; lastMessageAt: string }[];
  _count: { invitations: number; ledScreens: number; supportTickets: number };
}

export type AdminTicketSummary = SupportTicketSummary & { user: AdminUserRef };
export type AdminTicket = SupportTicket & { user: AdminUserRef };

/** Đơn nạp tim dùng chung nhãn với đơn gói */
export const TOPUP_STATUS: Record<TopupStatus, { label: string; color: string }> = {
  PENDING: { label: "Chờ thanh toán", color: "gold" },
  PAID: { label: "Đã thanh toán", color: "green" },
  CANCELLED: { label: "Đã huỷ", color: "default" },
};

export const ADMIN_INVITATION_STATUS: Record<AdminInvitationStatus, { label: string; color: string }> = {
  DRAFT: { label: "Nháp", color: "default" },
  PUBLISHED: { label: "Đang mở", color: "green" },
  EXPIRED: { label: "Hết hạn", color: "gold" },
};

/** Gói đang có hiệu lực: gói trả phí hết hạn thì tính như Free (giống API) */
export const activePlan = (user: Pick<AdminUser, "plan" | "planExpiresAt"> | Pick<AdminUserDetail, "plan" | "planExpiresAt">, now: number): PlanTierName => {
  const tier = user.plan?.tier ?? "FREE";
  return tier !== "FREE" && user.planExpiresAt && new Date(user.planExpiresAt).getTime() < now ? "FREE" : tier;
};

export const send = <T>(method: "POST" | "PATCH" | "DELETE", path: string, body?: object) =>
  api<T>(path, { method, ...(body ? { body: JSON.stringify(body) } : {}) });

/** Chờ người dùng ngừng gõ rồi mới lọc, để không gọi API theo từng phím */
function useDebounced<T>(value: T, delay = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

/**
 * Danh sách phân trang ở máy chủ: đổi bộ lọc thì về trang 1, xoá hết dòng của trang cuối thì lùi một trang.
 * `Extra` là phần kèm theo của API (vd. số đếm từng trạng thái).
 */
export function useAdminList<T, Extra extends object = object>(
  path: string,
  { search = "", ...filters }: Record<string, string | undefined> & { search?: string },
) {
  const q = useDebounced(search.trim());
  const params = new URLSearchParams();
  if (q) params.set("search", q);
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  const key = `${path}?${params}`;

  const [paging, setPaging] = useState({ key, page: 1 });
  const page = paging.key === key ? paging.page : 1;
  const query = useDashboardQuery(
    () => api<AdminPage<T> & Extra>(`${key}${params.size ? "&" : ""}page=${page}`),
    [key, page],
  );
  const { data, loading } = query;
  if (!loading && data && page > 1 && data.page === page && data.items.length === 0) setPaging({ key, page: page - 1 });

  const pagination: TablePaginationConfig = {
    current: page,
    total: data?.total ?? 0,
    pageSize: data?.pageSize ?? 20,
    showSizeChanger: false,
    hideOnSinglePage: true,
    onChange: (next) => setPaging({ key, page: next }),
  };
  return { ...query, items: data?.items ?? [], total: data?.total ?? 0, pagination, filtered: params.size > 0 };
}
