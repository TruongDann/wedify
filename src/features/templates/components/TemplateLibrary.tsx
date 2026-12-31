"use client";

import React, { ViewTransition, addTransitionType, startTransition, useMemo, useState } from "react";
import { Button, Input, Popover, Select } from "antd";
import { Search, SlidersHorizontal } from "lucide-react";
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

const FILTER = "template-filter";

/** Đổi bộ lọc có chuyển động: thẻ bị loại mờ đi, thẻ mới hiện ra. Gõ tìm kiếm thì đổi thẳng cho nhanh. */
const withMotion = (change: () => void) =>
  startTransition(() => {
    addTransitionType(FILTER);
    change();
  });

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
  const [filtersOpen, setFiltersOpen] = useState(false);
  // Số bộ lọc khác mặc định, hiện trên nút "Lọc" ở điện thoại
  const filterCount = (tier !== "all" ? 1 : 0) + (sort !== "featured" ? 1 : 0);

  const visible = useMemo(
    () => queryTemplates({ category, tier, sort, search, only: favoritesOnly ? favorites : undefined }, stats),
    [category, tier, sort, search, favoritesOnly, favorites, stats],
  );
  const filtered = category !== "all" || tier !== "all" || search.trim() !== "";
  const changeTier = (value: TierFilter) => withMotion(() => setTier(value));
  const changeSort = (value: TemplateSort) => withMotion(() => setSort(value));
  const resetFilters = () => {
    setSearch("");
    withMotion(() => {
      setCategory("all");
      setTier("all");
    });
  };

  return (
    <>
      {/* Khung hẹp (dashboard có thanh bên) thì chip danh mục nằm hàng riêng để không bị khuất */}
      <div className="@container mb-6">
        <div className="flex flex-col gap-3 @5xl:flex-row @5xl:items-center">
          {/* Điện thoại: hàng chip tràn ra sát mép màn hình để vuốt ngang mà không bị cắt cụt ở lề trang */}
          <div className="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 scrollbar-hide lg:mx-0 lg:px-0">
            {TEMPLATE_CATEGORIES.map((item) => (
              <Chip key={item.key} active={category === item.key} onClick={() => withMotion(() => setCategory(item.key))}>
                {item.label}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              allowClear
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              prefix={<Search size={15} className="text-ink-3" />}
              placeholder="Tìm tên hoặc mã mẫu"
              aria-label="Tìm tên hoặc mã mẫu"
              className="min-w-0 flex-1 sm:w-60! sm:flex-none"
            />
            {/* Điện thoại: gói + sắp xếp gom vào một nút để hàng tìm kiếm gọn như các trang dashboard khác */}
            <Popover
              trigger="click"
              placement="bottomRight"
              arrow={false}
              open={filtersOpen}
              onOpenChange={setFiltersOpen}
              content={
                <div className="flex w-64 flex-col gap-4 p-1">
                  <div className="flex flex-col gap-2">
                    <div className="text-[13px] font-semibold text-ink-2">Gói</div>
                    <div className="flex flex-wrap gap-2">
                      {TIER_FILTERS.map((item) => (
                        <Chip key={item.value} active={tier === item.value} onClick={() => changeTier(item.value)}>
                          {item.label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="text-[13px] font-semibold text-ink-2">Sắp xếp</div>
                    <div className="flex flex-wrap gap-2">
                      {SORT_OPTIONS.map((item) => (
                        <Chip key={item.value} active={sort === item.value} onClick={() => changeSort(item.value)}>
                          {item.label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                </div>
              }
            >
              <button
                type="button"
                aria-label={filterCount ? `Bộ lọc, đang chọn ${filterCount}` : "Bộ lọc"}
                className={`relative flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium press sm:hidden ${
                  filterCount ? "border-primary bg-primary-soft text-link" : "border-line-strong bg-white text-ink hover:bg-surface-subtle"
                }`}
              >
                <SlidersHorizontal size={15} />
                Lọc
                {filterCount > 0 && (
                  <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white tabular-nums">
                    {filterCount}
                  </span>
                )}
              </button>
            </Popover>
            <Select<TierFilter>
              value={tier}
              onChange={changeTier}
              options={TIER_FILTERS.map((item) => ({ value: item.value, label: item.label }))}
              aria-label="Lọc theo gói"
              className="min-w-30 max-sm:hidden!"
            />
            <Select<TemplateSort>
              value={sort}
              onChange={changeSort}
              options={SORT_OPTIONS.map((item) => ({ value: item.value, label: item.label }))}
              aria-label="Sắp xếp"
              className="min-w-36 max-sm:hidden!"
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
              <ViewTransition
                key={template.id}
                enter={{ [FILTER]: "card-in", default: "none" }}
                exit={{ [FILTER]: "card-out", default: "none" }}
                update={{ [FILTER]: "card-in", default: "none" }}
                default="none"
              >
                <TemplateCard
                  template={template}
                  stats={stats[template.id]}
                  liked={favorites.includes(template.id)}
                  onToggleLike={onToggleFavorite}
                />
              </ViewTransition>
            ))}
          </div>
        </>
      )}
    </>
  );
};
