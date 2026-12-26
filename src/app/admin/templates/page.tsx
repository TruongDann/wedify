"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Select } from "antd";
import { formatDate, formatNumber } from "@/features/dashboard/api";
import { Callout, DataTable, EmptyState, FilterBar, PageHeader, StatRow } from "@/features/dashboard/ui";
import {
  categoryLabel,
  EMPTY_STATS,
  queryTemplates,
  TEMPLATE_CATEGORIES,
  templateDetailHref,
  templateTier,
  TIER_FILTERS,
  type TemplateCategory,
  type TierFilter,
} from "@/features/templates/catalog";
import { useTemplateStats } from "@/features/templates/hooks/useTemplateStats";
import { searchField, TierTag } from "@/features/admin/components/cells";
import type { Template } from "@/types/editor";

export default function AdminTemplatesPage() {
  const { stats } = useTemplateStats();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [tier, setTier] = useState<TierFilter>("all");

  const items = useMemo(() => queryTemplates({ search, category, tier, sort: "popular" }, stats), [search, category, tier, stats]);
  const all = useMemo(() => queryTemplates({}, stats), [stats]);
  const sum = (key: keyof typeof EMPTY_STATS) => all.reduce((total, item) => total + (stats[item.id]?.[key] ?? 0), 0);
  const stat = (item: Template) => stats[item.id] ?? EMPTY_STATS;
  const count = (value: number) => <span className="tabular-nums">{formatNumber(value)}</span>;

  return (
    <>
      <PageHeader title="Mẫu thiết kế" description="Mẫu thiệp đang có trong kho và mức độ khách quan tâm." />

      <StatRow
        items={[
          { label: "Mẫu trong kho", value: formatNumber(all.length) },
          { label: "Lượt xem mẫu", value: formatNumber(sum("views")) },
          { label: "Lượt dùng", value: formatNumber(sum("uses")) },
          { label: "Lượt thích", value: formatNumber(sum("likes")) },
        ]}
      />

      <Callout className="mb-6">Mẫu được dựng sẵn cùng phiên bản web, nên thêm hoặc sửa mẫu sẽ có hiệu lực ở lần phát hành kế tiếp.</Callout>

      <FilterBar
        fields={[
          searchField("Tìm mẫu", "Tên hoặc mã mẫu…", search, setSearch),
          {
            label: "Danh mục",
            control: (
              <Select<TemplateCategory>
                value={category}
                onChange={setCategory}
                className="w-full"
                options={TEMPLATE_CATEGORIES.map(({ key, label }) => ({ value: key, label }))}
              />
            ),
          },
          {
            label: "Gói",
            control: <Select<TierFilter> value={tier} onChange={setTier} className="w-full" options={[...TIER_FILTERS]} />,
          },
        ]}
      />

      <DataTable<Template>
        rowKey="id"
        dataSource={items}
        total={`${formatNumber(items.length)} mẫu`}
        empty={<EmptyState illustration="empty-search" title="Không có mẫu phù hợp" description="Thử đổi từ khoá hoặc bộ lọc." />}
        columns={[
          {
            title: "Mẫu",
            key: "name",
            render: (_, item) => (
              <Link href={templateDetailHref(item.id)} target="_blank" className="group flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnail}
                  alt=""
                  loading="lazy"
                  className="h-14 w-10.5 shrink-0 rounded-md border border-line bg-surface-muted object-cover"
                />
                <span className="min-w-0">
                  <span className="block max-w-56 truncate text-sm font-semibold text-ink transition-colors group-hover:text-link">
                    {item.name}
                  </span>
                  <span className="block text-xs text-ink-3">
                    {[item.code, categoryLabel(item.category)].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </Link>
            ),
          },
          { title: "Gói", key: "tier", render: (_, item) => <TierTag tier={templateTier(item)} /> },
          { title: "Lượt xem", key: "views", align: "right", sorter: (a, b) => stat(a).views - stat(b).views, render: (_, item) => count(stat(item).views) },
          { title: "Lượt dùng", key: "uses", align: "right", sorter: (a, b) => stat(a).uses - stat(b).uses, render: (_, item) => count(stat(item).uses) },
          { title: "Lượt thích", key: "likes", align: "right", sorter: (a, b) => stat(a).likes - stat(b).likes, render: (_, item) => count(stat(item).likes) },
          {
            title: "Đưa lên",
            dataIndex: "publishedAt",
            render: (value?: string) => <span className="text-[13px] whitespace-nowrap text-ink-3">{formatDate(value) || "—"}</span>,
          },
        ]}
      />
    </>
  );
}
