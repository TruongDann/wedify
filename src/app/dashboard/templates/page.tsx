"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Skeleton } from "antd";
import { PenTool } from "lucide-react";
import { ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { bumpLikes } from "@/features/templates/catalog";
import { TemplateLibrary } from "@/features/templates/components/TemplateLibrary";
import { useTemplateFavorites } from "@/features/templates/hooks/useTemplateFavorites";
import { useTemplateStats } from "@/features/templates/hooks/useTemplateStats";

type Tab = "all" | "favorite";

function TemplatesContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("tab") === "favorite" ? "favorite" : "all");
  const { stats, setStats } = useTemplateStats();
  const favorites = useTemplateFavorites((id, delta) => setStats((current) => bumpLikes(current, id, delta)));

  return (
    <>
      <PageHeader
        title="Tạo thiệp mới"
        description="Chọn mẫu rồi đổi ảnh, chữ, màu theo ý bạn trong trình thiết kế."
        action={
          <Link href="/editor">
            <Button shape="round" icon={<PenTool size={15} />}>
              Tự thiết kế
            </Button>
          </Link>
        }
      />

      <PageTabs<Tab>
        tabs={[
          { key: "all", label: "Thư viện mẫu" },
          {
            key: "favorite",
            label: `Mẫu yêu thích${favorites.favorites.length ? ` (${favorites.favorites.length})` : ""}`,
          },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "favorite" && favorites.error ? (
        <ErrorState message={favorites.error} onRetry={favorites.reload} />
      ) : tab === "favorite" && favorites.loading ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : (
        <TemplateLibrary
          key={tab}
          stats={stats}
          favorites={favorites.favorites}
          onToggleFavorite={favorites.toggle}
          favoritesOnly={tab === "favorite"}
          emptyFavoritesAction={
            <Button shape="round" onClick={() => setTab("all")}>
              Xem thư viện mẫu
            </Button>
          }
        />
      )}
    </>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<Skeleton active />}>
      <TemplatesContent />
    </Suspense>
  );
}
