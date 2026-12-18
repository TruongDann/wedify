"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { userAuth } from "@/lib/auth";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter } from "@/features/home/components/HomeSections";

/** Khung chung của trang hướng dẫn: thanh trên và chân trang như trang chủ */
export function GuidesShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    void userAuth.hydrateSession().then(() => setIsLoggedIn(Boolean(userAuth.getAccess())));
  }, []);

  return (
    <div id="top" className="min-h-screen bg-surface-subtle">
      <HomeHeader
        isLoggedIn={isLoggedIn}
        onSearch={(q) => router.push(`/templates${q ? `?q=${encodeURIComponent(q)}` : ""}`)}
      />
      {children}
      <HomeFooter />
    </div>
  );
}
