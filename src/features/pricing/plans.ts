import type { PlanInfo } from "@/features/dashboard/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

const TIER_ORDER = ["FREE", "BASIC", "PREMIUM"];

/**
 * Gói mặc định, chép từ `api/prisma/seed.ts`. Chỉ dùng khi chưa gọi được `GET /plans`
 * (backend chưa chạy / lỗi mạng) để trang không bị trống. Đổi giá trong seed thì cập nhật cả ở đây.
 */
const FALLBACK_PLANS: PlanInfo[] = [
  {
    id: "fallback-free",
    tier: "FREE",
    name: "Free",
    price: 0,
    maxImages: 10,
    maxViews: 300,
    maxInvitations: 1,
    maxGuestsPerInvitation: 10,
    storageDurationMonths: 6,
    templateTierAccess: "FREE",
    giftSharePercent: 0,
    hasWatermarkRemoval: false,
    hasCustomMusic: false,
    hasCustomFont: false,
    hasZenAi: false,
  },
  {
    id: "fallback-basic",
    tier: "BASIC",
    name: "Basic",
    price: 169000,
    maxImages: 50,
    maxViews: 10000,
    maxInvitations: 5,
    maxGuestsPerInvitation: 100,
    storageDurationMonths: 24,
    templateTierAccess: "BASIC",
    giftSharePercent: 70,
    hasWatermarkRemoval: true,
    hasCustomMusic: true,
    hasCustomFont: true,
    hasZenAi: true,
  },
  {
    id: "fallback-premium",
    tier: "PREMIUM",
    name: "Premium",
    price: 269000,
    maxImages: 100,
    maxViews: 50000,
    maxInvitations: 10,
    maxGuestsPerInvitation: null,
    storageDurationMonths: 60,
    templateTierAccess: "PREMIUM",
    giftSharePercent: 90,
    hasWatermarkRemoval: true,
    hasCustomMusic: true,
    hasCustomFont: true,
    hasZenAi: true,
  },
];

/** Các gói, dựng sẵn vào trang ở server để công cụ tìm kiếm đọc được giá. Đổi giá trong trang quản trị thì 5 phút sau trang có giá mới. */
export async function getPlans(): Promise<PlanInfo[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/plans`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    const plans = res.ok ? ((await res.json()) as PlanInfo[]) : [];
    if (!plans.length) return FALLBACK_PLANS;
    return [...plans].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));
  } catch {
    return FALLBACK_PLANS;
  }
}
