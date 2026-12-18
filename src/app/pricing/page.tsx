"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { userAuth, PLAN_TIER_ORDER } from "@/lib/auth";
import type { PlanInfo } from "@/features/dashboard/api";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeCta, HomeFooter } from "@/features/home/components/HomeSections";
import { PricingCompare, PricingFaq, PricingHero, PricingShowcase } from "@/features/pricing/components/PricingSections";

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

/** Trang bảng giá công khai: dữ liệu gói lấy từ `GET /plans` (không cần đăng nhập). */
export default function PricingPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [plans, setPlans] = useState<PlanInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncSession = async () => {
      await userAuth.hydrateSession();
      setIsLoggedIn(Boolean(userAuth.getAccess()));
    };
    // Chỉ tải một lần khi mở trang; `loading` đã là true từ đầu nên không cần đặt lại trước khi gọi API.
    const loadPlans = async () => {
      try {
        const data = await userAuth.apiFetch<PlanInfo[]>("/plans");
        const list = Array.isArray(data) && data.length > 0 ? data : FALLBACK_PLANS;
        // Sắp theo thứ tự Free → Basic → Premium
        setPlans([...list].sort((a, b) => PLAN_TIER_ORDER.indexOf(a.tier) - PLAN_TIER_ORDER.indexOf(b.tier)));
      } catch {
        // Không gọi được API: vẫn hiện bảng giá mặc định thay vì báo lỗi
        setPlans(FALLBACK_PLANS);
      } finally {
        setLoading(false);
      }
    };
    void syncSession();
    void loadPlans();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      <HomeHeader isLoggedIn={isLoggedIn} onSearch={(query) => router.push(`/templates${query ? `?q=${encodeURIComponent(query)}` : ""}`)} />
      <main>
        <PricingHero plans={plans} loading={loading} isLoggedIn={isLoggedIn} />
        <PricingShowcase />
        <PricingCompare plans={plans} loading={loading} />
        <PricingFaq />
        <HomeCta isLoggedIn={isLoggedIn} />
      </main>
      <HomeFooter />
    </div>
  );
}
