"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { userAuth, normalizePlanTier, type PlanTierName } from "@/lib/auth";
import { fetchMe, isAuthError, useLoginRedirect, type Me } from "./api";

interface DashboardSession {
  me: Me | null;
  tier: PlanTierName;
  /** Đang tải thông tin tài khoản lần đầu */
  loading: boolean;
  reloadMe: () => Promise<void>;
  setMe: (me: Me) => void;
}

const SessionContext = createContext<DashboardSession | null>(null);

export const useDashboardSession = () => {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useDashboardSession phải nằm trong DashboardSessionProvider");
  return value;
};

/** Tên hiển thị: họ tên, nếu chưa có thì phần trước @ của email. */
export const displayName = (me: Me | null) =>
  me?.name?.trim() || me?.email?.split("@")[0] || "bạn";

/** Bọc mọi trang /dashboard/**: kiểm tra đăng nhập và giữ thông tin tài khoản (GET /auth/me). */
export const DashboardSessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toLogin = useLoginRedirect();
  const [me, setMeState] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const setMe = useCallback((next: Me) => {
    setMeState(next);
    userAuth.setProfile(next);
  }, []);

  const reloadMe = useCallback(async () => {
    try {
      setMe(await fetchMe());
    } catch (err) {
      if (isAuthError(err)) toLogin();
    }
  }, [setMe, toLogin]);

  useEffect(() => {
    if (!userAuth.isLoggedIn()) {
      toLogin();
      return;
    }
    let cancelled = false;
    fetchMe()
      .then((next) => !cancelled && setMe(next))
      .catch((err) => isAuthError(err) && toLogin())
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [setMe, toLogin]);

  const tier = normalizePlanTier(me?.plan?.tier ?? null);

  return (
    <SessionContext.Provider value={{ me, tier, loading, reloadMe, setMe }}>{children}</SessionContext.Provider>
  );
};
