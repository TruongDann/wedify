"use client";

import { useEffect, useState } from "react";
import { App, ConfigProvider } from "antd";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { LoadingState } from "@/features/admin/components/LoadingState";
import { useAdminSession } from "@/features/admin/hooks/useAdminSession";
import { LoginScreen } from "@/features/admin/screens/auth/LoginScreen";
import { AdminNavigator } from "@/features/admin/navigation/AdminNavigator";
import { bindAdminMessage } from "@/features/admin/utils/message";
import type { ModuleKey } from "@/features/admin/types";

function AdminRootContent() {
  const { message } = App.useApp();
  const { ready, user, setUser, logout } = useAdminSession();
  const [activeModule, setActiveModule] = useState<ModuleKey>("dashboard");

  useEffect(() => {
    bindAdminMessage(message);
    return () => bindAdminMessage(null);
  }, [message]);

  if (!ready) return <LoadingState fullscreen />;
  if (!user) return <LoginScreen onLogin={setUser} />;

  return (
    <AdminLayout activeModule={activeModule} user={user} onModuleChange={setActiveModule} onLogout={logout}>
      <AdminNavigator module={activeModule} />
    </AdminLayout>
  );
}

export default function AdminRoot() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: "#f25f7c", borderRadius: 12, fontFamily: "Inter, Quicksand, sans-serif" } }}>
      <App><AdminRootContent /></App>
    </ConfigProvider>
  );
}




