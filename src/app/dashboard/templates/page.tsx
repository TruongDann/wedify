"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { App, Button, Modal, Skeleton, Tooltip } from "antd";
import { Heart, PenTool } from "lucide-react";
import { EDITOR_TEMPLATES, editorTemplateHref } from "@/data/editorTemplates";
import TemplatePreview from "@/features/invitation/components/TemplatePreview";
import { api, errorText, useDashboardQuery } from "@/features/dashboard/api";
import { EmptyState, ErrorState, PageHeader, PageTabs } from "@/features/dashboard/ui";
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

// Bản cũ lưu mẫu yêu thích trên trình duyệt: lần đầu mở trang thì gộp vào tài khoản rồi xoá
const LEGACY_FAVORITE_KEY = "wedify_favorite_templates";

const takeLegacyFavorites = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LEGACY_FAVORITE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
};

const loadFavorites = async () => {
  const legacy = takeLegacyFavorites();
  if (!legacy.length) return api<string[]>("/template-favorites");
  const merged = await api<string[]>("/template-favorites/import", {
    method: "POST",
    body: JSON.stringify({ templateKeys: legacy }),
  });
  try {
    localStorage.removeItem(LEGACY_FAVORITE_KEY);
  } catch {
    // bộ nhớ trình duyệt bị chặn: lần sau gộp lại, API bỏ qua mẫu đã có
  }
  return merged;
};

function TemplatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("tab") === "favorite" ? "favorite" : "all");
  const [kind, setKind] = useState<Kind>("all");
  const { message } = App.useApp();
  const {
    data: favoriteData,
    setData: setFavorites,
    loading: loadingFavorites,
    error: favoritesError,
    reload: reloadFavorites,
  } = useDashboardQuery(loadFavorites);
  const favorites = useMemo(() => favoriteData ?? [], [favoriteData]);
  const [previewId, setPreviewId] = useState<string | null>(null);

  // Đổi ngay trên giao diện, lỗi thì trả lại như cũ
  const toggleFavorite = async (id: string) => {
    const liked = favorites.includes(id);
    const previous = favorites;
    setFavorites(liked ? favorites.filter((f) => f !== id) : [id, ...favorites]);
    try {
      const next = await api<string[]>(`/template-favorites/${encodeURIComponent(id)}`, {
        method: liked ? "DELETE" : "PUT",
      });
      setFavorites(next);
    } catch (err) {
      setFavorites(previous);
      message.error(errorText(err, liked ? "Chưa bỏ được mẫu khỏi yêu thích" : "Chưa lưu được mẫu yêu thích"));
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

      {tab === "favorite" && favoritesError ? (
        <ErrorState message={favoritesError} onRetry={reloadFavorites} />
      ) : tab === "favorite" && loadingFavorites ? (
        <Skeleton active paragraph={{ rows: 4 }} />
      ) : visible.length === 0 ? (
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
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((template) => {
            const liked = favorites.includes(template.id);
            return (
              <article key={template.id} className="group min-w-0">
                <div className="relative aspect-3/4 overflow-hidden rounded-2xl border border-line bg-surface-muted transition-colors group-hover:border-line-strong">
                  {/* Bấm vào ảnh để xem trước; trên điện thoại không có hover nên đây là lối chính */}
                  <button
                    type="button"
                    aria-label={`Xem trước mẫu ${template.name}`}
                    onClick={() => setPreviewId(template.id)}
                    className="block h-full w-full cursor-zoom-in"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink/55 to-transparent opacity-0 transition-opacity duration-200 md:group-hover:opacity-100 md:group-focus-within:opacity-100" />

                  <Tooltip title={liked ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}>
                    <button
                      type="button"
                      aria-label={liked ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}
                      aria-pressed={liked}
                      onClick={() => toggleFavorite(template.id)}
                      className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition hover:bg-white ${
                        liked ? "" : "md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                      }`}
                    >
                      <Heart size={15} className={liked ? "fill-primary text-primary" : ""} />
                    </button>
                  </Tooltip>

                  <div className="absolute inset-x-0 bottom-0 hidden gap-2 p-3 md:flex md:translate-y-2 md:opacity-0 md:transition md:duration-200 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
                    <Button shape="round" className="min-w-0 flex-1 px-2!" onClick={() => setPreviewId(template.id)}>
                      Xem trước
                    </Button>
                    <Button shape="round" type="primary" className="min-w-0 flex-1 px-2!" onClick={() => pickTemplate(template.id)}>
                      Dùng mẫu
                    </Button>
                  </div>
                </div>

                <div className="mt-3 px-0.5">
                  <h3 className="m-0 truncate text-[15px] font-semibold leading-[22px] text-ink">{template.name}</h3>
                  <p className="m-0 text-[13px] leading-5 text-ink-3">{KIND_LABEL[template.category] ?? ""}</p>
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
