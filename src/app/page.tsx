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
      <HomeHeader isLoggedIn={isLoggedIn} onSearch={(query) => router.push(`/templates${query ? `?q=${encodeURIComponent(query)}` : ""}`)} />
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
