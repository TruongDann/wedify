"use client";

import React, { useMemo, useState } from "react";
import { Button, Input, Select } from "antd";
import { Search } from "lucide-react";
import { Chip } from "@/features/editor/panels/left/ui";
import { EmptyState } from "@/features/dashboard/ui";
import {
  SORT_OPTIONS,
  TEMPLATE_CATEGORIES,
  TIER_FILTERS,
  queryTemplates,
  type TemplateCategory,
  type TemplateSort,
  type TemplateStatsMap,
  type TierFilter,
} from "../catalog";
import { TemplateCard } from "./TemplateCard";

interface TemplateLibraryProps {
  stats: TemplateStatsMap;
  favorites: string[];
  onToggleFavorite: (templateId: string) => void;
  /** Chỉ hiện mẫu đã thích (tab "Mẫu yêu thích") */
  favoritesOnly?: boolean;
  /** Nút trong ô trống của tab yêu thích (vd. quay lại thư viện) */
  emptyFavoritesAction?: React.ReactNode;
  initialSearch?: string;
}

/** Kho mẫu: chip danh mục, tìm theo tên / mã, lọc gói, sắp xếp và lưới thẻ mẫu. */
export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  stats,
  favorites,
  onToggleFavorite,
  favoritesOnly = false,
  emptyFavoritesAction,
  initialSearch = "",
}) => {
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [tier, setTier] = useState<TierFilter>("all");
  const [sort, setSort] = useState<TemplateSort>("featured");
  const [search, setSearch] = useState(initialSearch);

  const visible = useMemo(
    () => queryTemplates({ category, tier, sort, search, only: favoritesOnly ? favorites : undefined }, stats),
    [category, tier, sort, search, favoritesOnly, favorites, stats],
  );
  const filtered = category !== "all" || tier !== "all" || search.trim() !== "";
  const resetFilters = () => {
    setCategory("all");
    setTier("all");
    setSearch("");
  };

  return (
    <>
      {/* Khung hẹp (dashboard có thanh bên) thì chip danh mục nằm hàng riêng để không bị khuất */}
      <div className="@container mb-6">
        <div className="flex flex-col gap-3 @5xl:flex-row @5xl:items-center">
          {/* Điện thoại: hàng chip tràn ra sát mép màn hình để vuốt ngang mà không bị cắt cụt ở lề trang */}
          <div className="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 scrollbar-hide lg:mx-0 lg:px-0">
            {TEMPLATE_CATEGORIES.map((item) => (
              <Chip key={item.key} active={category === item.key} onClick={() => setCategory(item.key)}>
                {item.label}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 sm:flex-nowrap">
            <Input
              allowClear
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              prefix={<Search size={15} className="text-ink-3" />}
              placeholder="Tìm tên hoặc mã mẫu"
              aria-label="Tìm tên hoặc mã mẫu"
              className="w-full! sm:w-60!"
            />
            <Select<TierFilter>
              value={tier}
              onChange={setTier}
              options={TIER_FILTERS.map((item) => ({ value: item.value, label: item.label }))}
              aria-label="Lọc theo gói"
              className="min-w-30 flex-1 sm:flex-none"
            />
            <Select<TemplateSort>
              value={sort}
              onChange={setSort}
              options={SORT_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
              aria-label="Sắp xếp"
              className="min-w-36 flex-1 sm:flex-none"
            />
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          {favoritesOnly && !filtered ? (
            <EmptyState
              illustration="empty-favorites"
              title="Chưa có mẫu yêu thích"
              description="Bấm biểu tượng trái tim trên mẫu để lưu lại và xem sau."
              action={emptyFavoritesAction}
            />
          ) : (
            <EmptyState
              illustration="template-library"
              title="Không có mẫu phù hợp"
              description={search.trim() ? `Không tìm thấy mẫu nào cho "${search.trim()}".` : "Thử chọn danh mục hoặc gói khác."}
              action={
                filtered ? (
                  <Button shape="round" onClick={resetFilters}>
                    Xoá bộ lọc
                  </Button>
                ) : undefined
              }
            />
          )}
        </div>
      ) : (
        <>
          <p className="mb-4 text-[13px] leading-5 text-ink-3">{visible.length} mẫu</p>
          <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
            {visible.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                stats={stats[template.id]}
                liked={favorites.includes(template.id)}
                onToggleLike={onToggleFavorite}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
};
