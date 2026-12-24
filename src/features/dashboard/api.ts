"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { userAuth, type PlanTierName } from "@/lib/auth";

// Kiểu dữ liệu trả về từ API (chỉ những trường dashboard dùng)

export interface PlanInfo {
  id: string;
  tier: PlanTierName;
  name: string;
  price: number;
  maxImages: number;
  maxViews: number;
  maxInvitations: number;
  /** Khách mời có link riêng tối đa mỗi thiệp; null = không giới hạn */
  maxGuestsPerInvitation?: number | null;
  storageDurationMonths: number;
  templateTierAccess: PlanTierName;
  /** Phần trăm giá trị quà tim chủ thiệp nhận khi đổi tim ra tiền (Free 0, Basic 70, Premium 90) */
  giftSharePercent?: number;
  hasWatermarkRemoval: boolean;
  hasCustomMusic: boolean;
  hasCustomFont: boolean;
  hasZenAi: boolean;
}

export interface Me {
  id: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  emailVerified?: string | null;
  role?: string;
  createdAt?: string;
  plan?: PlanInfo | null;
  planExpiresAt?: string | null;
  /** Hạn mức mua thêm (Add-on), cộng vào hạn mức gói: dùng `effectiveLimits` trong `addons.ts` */
  bonusViews?: number;
  bonusImages?: number;
  bonusInvitations?: number;
  /** Đã có mật khẩu đăng nhập bằng email chưa (tài khoản chỉ đăng ký bằng Google/Facebook thì chưa) */
  hasPassword?: boolean;
  /** Mạng xã hội đã liên kết: "google" | "facebook" */
  providers?: string[];
  /** Thời điểm gửi yêu cầu xoá tài khoản (xoá vĩnh viễn sau 30 ngày) */
  deletionRequestedAt?: string | null;
}

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

/** Đơn đăng ký / gia hạn gói (bảng subscriptions) */
export interface Subscription {
  id: string;
  planId: string;
  plan: PlanInfo;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentCode: string | null;
  startedAt: string;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

/** Đơn kèm thông tin chuyển khoản (trả về từ checkout / chi tiết đơn) */
export interface SubscriptionCheckout extends Subscription {
  bank: { bankName: string; accountNumber: string; accountHolder: string | null } | null;
  qrUrl: string | null;
  /** Bật nút xác nhận thanh toán thử (môi trường dev) */
  sandbox: boolean;
}

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; color: string }> = {
  PENDING: { label: "Chờ thanh toán", color: "gold" },
  PAID: { label: "Đã thanh toán", color: "green" },
  FAILED: { label: "Đã huỷ", color: "default" },
  REFUNDED: { label: "Đã hoàn tiền", color: "purple" },
};

export type InvitationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Invitation {
  id: string;
  title: string;
  slug: string;
  status: InvitationStatus;
  viewCount?: number;
  eventDate?: string | null;
  location?: string | null;
  createdAt?: string;
  updatedAt?: string;
  profileJson?: Record<string, unknown> | null;
  template?: { id: string; name?: string; thumbnailUrl?: string | null } | null;
  _count?: { guests?: number; wishes?: number };
}

export interface Wish {
  id: string;
  invitationId: string;
  guestName: string;
  message: string;
  isHidden: boolean;
  createdAt: string;
}

export interface Gift {
  id: string;
  invitationId: string;
  type: "BANK_QR" | "VIRTUAL_GIFT" | string;
  amount: number;
  hearts?: number;
  senderName?: string | null;
  message?: string | null;
  createdAt: string;
}

export interface GiftList {
  gifts: Gift[];
  totalBankQr: number;
  totalVirtual: number;
  total: number;
}

export interface RsvpStats {
  total: number;
  sent: number;
  viewed: number;
  attending: number;
  notAttending: number;
  pending: number;
  totalAttendeesIncludingCompanions: number;
}

export interface Withdrawal {
  id: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "PAID" | "REJECTED" | string;
  requestedAt?: string;
  bankInfo?: { bankCode?: string; bankName?: string; accountNumber?: string; accountHolder?: string };
}

export const WITHDRAW_STATUS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Đang xử lý", color: "gold" },
  APPROVED: { label: "Đã duyệt", color: "blue" },
  PAID: { label: "Đã thanh toán", color: "green" },
  REJECTED: { label: "Từ chối", color: "red" },
};

/** Tài khoản ngân hàng nhận tiền rút từ ví (GET/PUT/DELETE /wallet/bank-account) */
export interface BankAccount {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  updatedAt?: string;
}

export interface Wallet {
  balance: number;
  withdrawals?: Withdrawal[];
}

export interface SessionItem {
  id: string;
  expires: string;
  isCurrent: boolean;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt?: string;
  lastActiveAt?: string;
}

// Gọi API

export const api = userAuth.apiFetch;

export const fetchMe = () => api<Me>("/auth/me");

export const fetchInvitations = async () => {
  const data = await api<Invitation[] | { items?: Invitation[] }>("/invitations/mine");
  return Array.isArray(data) ? data : data.items ?? [];
};

/** Gọi một API cho từng thiệp; thiệp lỗi (vd. không có quyền) được bỏ qua thay vì làm hỏng cả trang. */
export const fetchPerInvitation = async <T>(
  invitations: Invitation[],
  endpoint: (id: string) => string,
): Promise<Array<{ invitation: Invitation; data: T | null }>> =>
  Promise.all(
    invitations.map(async (invitation) => {
      try {
        return { invitation, data: await api<T>(endpoint(invitation.id)) };
      } catch {
        return { invitation, data: null };
      }
    }),
  );

export const fetchWallet = async (): Promise<Wallet> => {
  try {
    const data = await api<Wallet | null>("/wallet/me");
    return { balance: Number(data?.balance ?? 0), withdrawals: data?.withdrawals ?? [] };
  } catch {
    // Người dùng chưa có ví → coi như số dư 0
    return { balance: 0, withdrawals: [] };
  }
};

/** null khi chưa lưu tài khoản (API trả thân rỗng nên json() báo SyntaxError). */
export const fetchBankAccount = () =>
  api<BankAccount | null>("/wallet/bank-account").catch((err: unknown) => {
    if (err instanceof SyntaxError) return null;
    throw err;
  });

export const saveBankAccount = (account: Omit<BankAccount, "updatedAt">) =>
  api<BankAccount>("/wallet/bank-account", { method: "PUT", body: JSON.stringify(account) });

export const deleteBankAccount = () => api<{ deleted: boolean }>("/wallet/bank-account", { method: "DELETE" });

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

/** Tải một ảnh lên (POST /uploads/photos, multipart) và trả về URL ảnh. */
export const uploadPhoto = async (file: File): Promise<string> => {
  const send = (token: string | null) => {
    const body = new FormData();
    body.append("file", file);
    return fetch(`${API_BASE_URL}/uploads/photos`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    });
  };
  let response = await send(userAuth.getAccess());
  if (response.status === 401) {
    const refreshed = await userAuth.refreshAccessToken();
    if (!refreshed) throw new Error("Phiên đăng nhập đã hết hạn");
    response = await send(refreshed);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) throw new Error(data.message || "Không tải được ảnh lên, hãy thử lại");
  return data.url as string;
};

export const isAuthError =(error: unknown) => {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /hết hạn|đăng nhập|unauthori[sz]ed|401/i.test(message);
};

export const errorText = (error: unknown, fallback = "Không thể tải dữ liệu, hãy thử lại.") => {
  // Lỗi mạng của trình duyệt (tiếng Anh) → câu tiếng Việt nói rõ cần làm gì
  if (error instanceof TypeError) return "Không kết nối được máy chủ Wedify. Hãy kiểm tra mạng rồi thử lại.";
  return error instanceof Error && error.message ? error.message : fallback;
};

/** Chuyển tới trang đăng nhập, kèm đường dẫn để quay lại sau khi đăng nhập. */
export const useLoginRedirect = () => {
  const router = useRouter();
  const pathname = usePathname();
  return useCallback(
    // Giữ cả phần ?… (vd. mẫu đã chọn ở trang giới thiệu)
    () => router.replace(`/login?next=${encodeURIComponent((pathname || "/dashboard") + window.location.search)}`),
    [router, pathname],
  );
};

/**
 * Tải dữ liệu cho một trang dashboard: trả về data / loading / error / reload.
 * Lỗi phiên đăng nhập tự chuyển sang trang đăng nhập.
 */
export function useDashboardQuery<T>(loader: () => Promise<T>, deps: React.DependencyList = []) {
  const toLogin = useLoginRedirect();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Luôn gọi loader mới nhất mà không phải chạy lại effect mỗi lần render (ref chỉ được ghi sau khi commit)
  const loaderRef = useRef(loader);
  useLayoutEffect(() => {
    loaderRef.current = loader;
  });

  // Đổi bộ lọc liên tục (vd. gõ tìm kiếm): chỉ nhận kết quả của lần gọi mới nhất, bỏ kết quả cũ về muộn
  const callRef = useRef(0);

  // Gọi API; state chỉ đổi trong callback của promise, sau khi có kết quả
  const load = useCallback(() => {
    const call = ++callRef.current;
    const isLatest = () => call === callRef.current;
    return (
      Promise.resolve()
        .then(() => loaderRef.current())
        .then(
          (result) => {
            if (isLatest()) setData(result);
          },
          (err) => {
            if (!isLatest()) return;
            if (isAuthError(err)) {
              toLogin();
              return;
            }
            setError(errorText(err));
          },
        )
        .finally(() => {
          if (isLatest()) setLoading(false);
        })
    );
  }, [toLogin]);

  // deps (hoặc `load`, vốn chỉ đổi theo toLogin) đổi thì tải lại: chuyển về trạng thái đang tải ngay khi render,
  // effect bên dưới chỉ việc gọi API
  const reloadKeys = [toLogin, ...deps];
  const [prevKeys, setPrevKeys] = useState(reloadKeys);
  if (prevKeys.length !== reloadKeys.length || prevKeys.some((key, i) => !Object.is(key, reloadKeys[i]))) {
    setPrevKeys(reloadKeys);
    setLoading(true);
    setError(null);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, ...deps]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return load();
  }, [load]);

  return { data, setData, loading, error, reload };
}

// Định dạng

export const formatNumber = (value: number) => new Intl.NumberFormat("vi-VN").format(value);
/** Gắn vào `InputNumber` để số lớn hiện dấu chấm hàng nghìn khi nhập ("169.000") */
export const groupedNumberInput = {
  formatter: (value?: string | number) => `${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, "."),
  // Xoá trắng thì giữ trống (không thành 0) để quy tắc bắt buộc nhập còn tác dụng
  parser: (value?: string) => {
    const digits = (value ?? "").replace(/\D/g, "");
    return digits ? Number(digits) : ("" as unknown as number);
  },
};
export const formatVnd = (value: number) => `${formatNumber(value)}đ`;

/** Phần trăm giá trị quà tim chủ thiệp nhận khi đổi tim ra tiền, theo gói */
export const giftShare = (percent?: number) => (percent ? `Nhận ${percent}% giá trị quà tim` : "Chưa đổi được quà tim ra tiền");

export const formatDate = (value?: string | null, withTime = false) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return withTime
    ? date.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" })
    : date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

export const formatRelative = (value?: string | null) => {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return formatDate(value);
};

export const INVITATION_STATUS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "Nháp", color: "default" },
  PUBLISHED: { label: "Đang mở", color: "green" },
  ARCHIVED: { label: "Lưu trữ", color: "gold" },
};

export const PLAN_NAME: Record<PlanTierName, string> = {
  FREE: "Free",
  BASIC: "Basic",
  PREMIUM: "Premium",
};

/** Đường dẫn sửa thiệp: mọi thiệp đều mở trong editor (kể cả thiệp tạo từ luồng điền thông tin cũ). */
export const invitationEditHref = (item: Invitation) => `/editor?id=${encodeURIComponent(item.id)}&title=${encodeURIComponent(item.title)}`;

/** Ảnh đại diện của thiệp: ảnh mẫu, hoặc ảnh đầu tiên trong hồ sơ cưới. */
export const invitationCover = (item: Invitation): string | null => {
  if (item.template?.thumbnailUrl) return item.template.thumbnailUrl;
  const profile = item.profileJson ?? {};
  const photos = (profile.photos ?? profile.gallery) as unknown;
  if (Array.isArray(photos) && typeof photos[0] === "string") return photos[0];
  if (photos && typeof photos === "object" && typeof (photos as { hero?: unknown }).hero === "string") {
    return (photos as { hero: string }).hero;
  }
  return null;
};
