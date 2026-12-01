import type { ModuleKey, ResourceModuleKey } from "@/features/admin/types";
import { DashboardScreen } from "@/features/admin/screens/dashboard/DashboardScreen";
import { ResourcesScreen } from "@/features/admin/screens/resources/ResourcesScreen";
import { SystemScreen } from "@/features/admin/screens/system/SystemScreen";

export function AdminNavigator({ module }: { module: ModuleKey }) {
  if (module === "dashboard") return <DashboardScreen />;
  if (module === "system") return <SystemScreen />;
  return <ResourcesScreen module={module as ResourceModuleKey} />;
}


