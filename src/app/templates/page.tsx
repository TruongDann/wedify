"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter, SectionTitle } from "@/features/home/components/HomeSections";
import { bumpLikes } from "@/features/templates/catalog";
import { TemplateLibrary } from "@/features/templates/components/TemplateLibrary";
import { useTemplateFavorites } from "@/features/templates/hooks/useTemplateFavorites";
import { useTemplateStats } from "@/features/templates/hooks/useTemplateStats";

function TemplatesContent() {
  const router = useRouter();
  const query = useSearchParams().get("q") ?? "";
  const { stats, setStats } = useTemplateStats();
  const favorites = useTemplateFavorites((id, delta) => setStats((current) => bumpLikes(current, id, delta)));

  return (
    <div className="min-h-screen bg-surface-subtle">
      <HomeHeader
        isLoggedIn={Boolean(favorites.loggedIn)}
        onSearch={(value) => router.replace(`/templates${value ? `?q=${encodeURIComponent(value)}` : ""}`)}
      />
      <main className="mx-auto max-w-7xl px-4 pt-12 pb-20 lg:px-6 lg:pt-16">
        <SectionTitle
          eyebrow="Kho mẫu"
          title="Mẫu thiệp online"
          description="Mẫu nào cũng có sẵn nhạc nền, bản đồ, đếm ngược và xác nhận tham dự. Chọn một mẫu, đổi ảnh và chữ là xong."
        />
        {/* Tìm từ thanh trên thì dựng lại bộ lọc với từ khoá mới */}
        <TemplateLibrary
          key={query}
          initialSearch={query}
          stats={stats}
          favorites={favorites.favorites}
          onToggleFavorite={favorites.toggle}
        />
      </main>
      <HomeFooter />
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-subtle" />}>
      <TemplatesContent />
    </Suspense>
  );
}
