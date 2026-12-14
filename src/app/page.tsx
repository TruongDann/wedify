"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { userAuth } from "@/lib/auth";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import {
  HomeAnnouncement,
  HomeCta,
  HomeFaq,
  HomeFooter,
  HomeHosting,
  HomeProducts,
  HomeQuickActions,
} from "@/features/home/components/HomeSections";

export default function HomePage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const syncSession = async () => {
      await userAuth.hydrateSession();
      setIsLoggedIn(Boolean(userAuth.getAccess()));
    };

    void syncSession();
  }, []);

  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      <HomeAnnouncement />
      {/* Trang chủ chưa có khu mẫu thiệp: tìm kiếm chuyển sang thư viện mẫu trong dashboard */}
      <HomeHeader isLoggedIn={isLoggedIn} onSearch={() => router.push("/dashboard/templates")} />
      <main>
        <HomeQuickActions />
        <HomeProducts isLoggedIn={isLoggedIn} />
        <HomeHosting />
        <HomeFaq />
        <HomeCta isLoggedIn={isLoggedIn} />
      </main>
      <HomeFooter />
    </div>
  );
}
