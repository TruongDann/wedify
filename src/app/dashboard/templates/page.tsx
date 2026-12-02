"use client";

import { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Modal, Skeleton, Tooltip } from "antd";
import { Heart, PenTool } from "lucide-react";
import { EDITOR_TEMPLATES, editorTemplateHref } from "@/data/editorTemplates";
import TemplatePreview from "@/features/invitation/components/TemplatePreview";
import { EmptyState, PageHeader, PageTabs } from "@/features/dashboard/ui";
import { Chip } from "@/features/editor/panels/left/ui";

const KIND_FILTERS = [
  { key: "all", label: "Tất cả" },
  { key: "wedding", label: "Thiệp cưới" },
  { key: "engagement", label: "Đính hôn" },
  { key: "birthday", label: "Sinh nhật" },
  { key: "baby", label: "Thôi nôi" },
] as const;

type Kind = (typeof KIND_FILTERS)[number]["key"];

const KIND_LABEL: Record<string, string> = Object.fromEntries(KIND_FILTERS.map((f) => [f.key, f.label]));
type Tab = "all" | "favorite";

// Mẫu yêu thích lưu trên trình duyệt (chưa có API)
const FAVORITE_KEY = "wedify_favorite_templates";

const FAVORITE_EVENT = "wedify:favorite-templates";

const subscribeFavorites = (onChange: () => void) => {
  window.addEventListener(FAVORITE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(FAVORITE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const readFavoritesRaw = () => {
  try {
    return localStorage.getItem(FAVORITE_KEY) || "[]";
  } catch {
    return "[]";
  }
};

const parseFavorites = (raw: string): string[] => {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

function TemplatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("tab") === "favorite" ? "favorite" : "all");
  const [kind, setKind] = useState<Kind>("all");
  const favoritesRaw = useSyncExternalStore(subscribeFavorites, readFavoritesRaw, () => "[]");
  const favorites = useMemo(() => parseFavorites(favoritesRaw), [favoritesRaw]);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    try {
      localStorage.setItem(FAVORITE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(FAVORITE_EVENT));
    } catch {
      // bộ nhớ trình duyệt bị chặn: không lưu được mẫu yêu thích
    }
  };

  const visible = useMemo(
    () =>
      EDITOR_TEMPLATES.filter(
        (template) => (kind === "all" || template.category === kind) && (tab === "all" || favorites.includes(template.id)),
      ),
    [kind, tab, favorites],
  );
  const previewTemplate = EDITOR_TEMPLATES.find((t) => t.id === previewId) ?? null;

  const pickTemplate = (id: string) => router.push(editorTemplateHref(id));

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
          { key: "favorite", label: `Mẫu yêu thích${favorites.length ? ` (${favorites.length})` : ""}` },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div className="mb-5 flex gap-2 overflow-x-auto scrollbar-hide">
        {KIND_FILTERS.map((filter) => (
          <Chip key={filter.key} active={kind === filter.key} onClick={() => setKind(filter.key)}>
            {filter.label}
          </Chip>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyState
            illustration={tab === "favorite" ? "empty-favorites" : "template-library"}
            title={tab === "favorite" ? "Chưa có mẫu yêu thích" : "Chưa có mẫu ở mục này"}
            description={
              tab === "favorite"
                ? "Bấm biểu tượng trái tim trên mẫu để lưu lại và xem sau."
                : "Thử chọn một loại thiệp khác."
            }
            action={
              tab === "favorite" ? (
                <Button shape="round" onClick={() => setTab("all")}>
                  Xem thư viện mẫu
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((template) => {
            const liked = favorites.includes(template.id);
            return (
              <article key={template.id} className="group overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-line-strong">
                <div className="relative aspect-[3/4] overflow-hidden bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={template.thumbnail}
                    alt={template.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <Tooltip title={liked ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}>
                    <button
                      type="button"
                      aria-label={liked ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}
                      aria-pressed={liked}
                      onClick={() => toggleFavorite(template.id)}
                      className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink hover:bg-white transition-colors"
                    >
                      <Heart size={16} className={liked ? "fill-primary text-primary" : ""} />
                    </button>
                  </Tooltip>
                  <div className="absolute inset-x-0 bottom-0 flex gap-2 p-2.5 md:translate-y-2 md:opacity-0 md:transition md:duration-200 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                    <Button size="small" className="flex-1" onClick={() => setPreviewId(template.id)}>
                      Xem trước
                    </Button>
                    <Button size="small" type="primary" className="flex-1" onClick={() => pickTemplate(template.id)}>
                      Dùng mẫu
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                  <span className="truncate text-sm font-semibold text-ink">{template.name}</span>
                  <span className="shrink-0 text-xs text-ink-3">{KIND_LABEL[template.category] ?? ""}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(previewTemplate)}
        onCancel={() => setPreviewId(null)}
        footer={null}
        centered
        width={440}
        destroyOnHidden
        title={previewTemplate?.name}
      >
        <div className="flex flex-col items-center gap-4">
          <TemplatePreview template={previewTemplate} width={360} height={620} />
          <Button type="primary" shape="round" onClick={() => previewTemplate && pickTemplate(previewTemplate.id)}>
            Dùng mẫu này
          </Button>
        </div>
      </Modal>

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
