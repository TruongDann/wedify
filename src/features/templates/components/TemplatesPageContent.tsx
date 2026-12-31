"use client";

import React from "react";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { HomeFooter, SectionTitle } from "@/features/home/components/HomeSections";
import { bumpLikes, type TemplateStatsMap } from "../catalog";
import { useTemplateFavorites } from "../hooks/useTemplateFavorites";
import { useTemplateStats } from "../hooks/useTemplateStats";
import { TemplateLibrary } from "./TemplateLibrary";

/** Trang kho mẫu công khai; `query` là từ khoá trên địa chỉ (`?q=`), `initialStats` là số liệu server lấy sẵn */
export const TemplatesPageContent: React.FC<{ query: string; initialStats?: TemplateStatsMap }> = ({ query, initialStats }) => {
  const { stats, setStats } = useTemplateStats(initialStats);
  const favorites = useTemplateFavorites((id, delta) => setStats((current) => bumpLikes(current, id, delta)));

  return (
    <div className="min-h-screen bg-surface-subtle">
      <HomeHeader />
      <main className="mx-auto max-w-7xl px-4 pt-12 pb-20 lg:px-6 lg:pt-16">
        <SectionTitle
          as="h1"
          eyebrow="Kho mẫu"
          title="Mẫu thiệp cưới online"
          description="Mẫu nào cũng có chỉ đường và xác nhận tham dự. Chọn một mẫu, đổi ảnh và chữ, thêm bài nhạc bạn thích là xong."
        />
        <h2 className="sr-only">Danh sách mẫu</h2>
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
};
