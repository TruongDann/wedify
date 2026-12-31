/**
 * Kho mẫu: danh mục, gói, sắp xếp, tìm kiếm và "Có trong mẫu này" (suy ra từ phần tử của mẫu).
 * Danh sách mẫu nằm ở `@/data/editorTemplates`; thống kê lượt xem / dùng / thích lấy từ API `/template-stats`.
 */

import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  Gift,
  Images,
  Mail,
  MapPin,
  MessageSquareHeart,
  Music,
  Phone,
  PlayCircle,
  Sparkles,
  UserCheck,
} from "lucide-react";
import type { Template } from "@/types/editor";
import { EDITOR_TEMPLATES } from "@/data/editorTemplates";

export interface TemplateStats {
  views: number;
  uses: number;
  likes: number;
}

export type TemplateStatsMap = Record<string, TemplateStats>;

export const EMPTY_STATS: TemplateStats = { views: 0, uses: 0, likes: 0 };

export const TEMPLATE_CATEGORIES = [
  { key: "all", label: "Tất cả" },
  { key: "wedding", label: "Thiệp cưới" },
  { key: "engagement", label: "Đính hôn" },
  { key: "birthday", label: "Sinh nhật" },
  { key: "baby", label: "Thôi nôi" },
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number]["key"];

export const categoryLabel = (key: string) => TEMPLATE_CATEGORIES.find((c) => c.key === key)?.label ?? "Khác";

export type TemplateTier = NonNullable<Template["tier"]>;

export const TIER_LABEL: Record<TemplateTier, string> = { FREE: "Free", BASIC: "Basic", PREMIUM: "Premium" };

export const templateTier = (template: Template): TemplateTier => template.tier ?? "FREE";

export const TIER_FILTERS = [
  { value: "all", label: "Mọi gói" },
  { value: "FREE", label: "Free" },
  { value: "BASIC", label: "Basic" },
  { value: "PREMIUM", label: "Premium" },
] as const;

export type TierFilter = (typeof TIER_FILTERS)[number]["value"];

export const SORT_OPTIONS = [
  { value: "featured", label: "Đề xuất" },
  { value: "newest", label: "Mới nhất" },
  { value: "popular", label: "Dùng nhiều" },
  { value: "liked", label: "Yêu thích nhiều" },
] as const;

export type TemplateSort = (typeof SORT_OPTIONS)[number]["value"];

/** Bỏ dấu, chữ thường: tìm "ky vat" vẫn ra "Kỷ vật". */
const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

export interface TemplateQuery {
  search?: string;
  category?: TemplateCategory;
  tier?: TierFilter;
  sort?: TemplateSort;
  /** Chỉ giữ các mẫu có mã trong danh sách này (tab Yêu thích) */
  only?: readonly string[];
}

const newest = (a: Template, b: Template) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");

export function queryTemplates(
  query: TemplateQuery,
  stats: TemplateStatsMap = {},
  templates: Template[] = EDITOR_TEMPLATES,
): Template[] {
  const search = fold(query.search ?? "");
  const stat = (t: Template) => stats[t.id] ?? EMPTY_STATS;
  const list = templates.filter(
    (t) =>
      (!query.category || query.category === "all" || t.category === query.category) &&
      (!query.tier || query.tier === "all" || templateTier(t) === query.tier) &&
      (!query.only || query.only.includes(t.id)) &&
      (!search || fold(`${t.name} ${t.code ?? ""} ${t.id}`).includes(search)),
  );

  switch (query.sort) {
    case "newest":
      return list.sort(newest);
    case "popular":
      return list.sort((a, b) => stat(b).uses - stat(a).uses || stat(b).views - stat(a).views || newest(a, b));
    case "liked":
      return list.sort((a, b) => stat(b).likes - stat(a).likes || newest(a, b));
    default:
      // Đề xuất: mẫu được dùng + thích nhiều lên trước, mẫu mới (chưa có số liệu) xen theo ngày
      return list.sort((a, b) => {
        const score = (t: Template) => stat(t).uses * 3 + stat(t).likes * 2 + stat(t).views * 0.1;
        return score(b) - score(a) || newest(a, b);
      });
  }
}

/** Mẫu cùng danh mục (ưu tiên cùng gói), không gồm mẫu đang xem. */
export function relatedTemplates(template: Template, limit = 4, templates: Template[] = EDITOR_TEMPLATES): Template[] {
  return templates
    .filter((t) => t.id !== template.id && t.category === template.category)
    .sort((a, b) => Number(templateTier(b) === templateTier(template)) - Number(templateTier(a) === templateTier(template)))
    .slice(0, limit);
}

export interface TemplateFeature {
  key: string;
  icon: LucideIcon;
  label: string;
}

const WIDGET_FEATURES: Record<string, { icon: LucideIcon; label: string }> = {
  countdown: { icon: Clock, label: "Đếm ngược tới ngày tiệc" },
  calendar: { icon: CalendarDays, label: "Lịch đánh dấu ngày tiệc" },
  rsvp: { icon: UserCheck, label: "Xác nhận tham dự" },
  map: { icon: MapPin, label: "Bản đồ chỉ đường" },
  giftQr: { icon: Gift, label: "Hộp quà mừng (QR)" },
  envelope: { icon: Mail, label: "Phong bì mở ra ảnh" },
  particle: { icon: Sparkles, label: "Hiệu ứng hạt" },
  album: { icon: Images, label: "Album ảnh" },
  slideshow: { icon: Images, label: "Trình chiếu ảnh" },
  youtube: { icon: PlayCircle, label: "Video YouTube" },
  reminder: { icon: CalendarPlus, label: "Thêm vào lịch" },
  call: { icon: Phone, label: "Nút gọi điện" },
};

const TOOL_FEATURES: Record<string, { icon: LucideIcon; label: string }> = {
  guestbook: { icon: MessageSquareHeart, label: "Sổ lưu bút" },
  contactCard: { icon: Phone, label: "Thẻ liên hệ" },
};

const PHOTO_ALTS = ["Ảnh cưới", "Ảnh sinh nhật", "Ảnh đính hôn"];

/** "Có trong mẫu này": đếm ảnh, tiện ích, nhạc, màn mở đầu và hiệu ứng từ dữ liệu mẫu. */
export function templateFeatures(template: Template): TemplateFeature[] {
  const features: TemplateFeature[] = [];
  const { canvasSettings: canvas, elements } = template;

  if (canvas.intro) features.push({ key: "intro", icon: Mail, label: "Màn mở thiệp" });

  // Mẫu dựng bằng templateBuilder: ảnh thay được có alt trong PHOTO_ALTS; giấy nền, họa tiết dùng alt khác
  const photos = elements.filter((el) => el.type === "image" && PHOTO_ALTS.includes(el.alt)).length;
  if (photos) features.push({ key: "photos", icon: Images, label: `${photos} khung ảnh` });

  const seen = new Set<string>();
  for (const el of elements) {
    const kind = el.type === "widget" ? el.widget : el.type === "tool" ? el.tool : null;
    const info = kind ? (el.type === "widget" ? WIDGET_FEATURES[kind] : TOOL_FEATURES[kind]) : undefined;
    if (!kind || !info || seen.has(kind)) continue;
    seen.add(kind);
    features.push({ key: kind, ...info });
  }

  if (canvas.backgroundMusic) features.push({ key: "music", icon: Music, label: "Nhạc nền" });
  if (canvas.fallingEffect) features.push({ key: "effect", icon: Sparkles, label: "Hiệu ứng rơi" });
  return features;
}

export const formatCount = (value: number) =>
  value >= 1000 ? `${(value / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}k` : String(value);

export const templateDetailHref = (id: string) => `/templates/${encodeURIComponent(id)}`;

/** Tên nối ảnh mẫu giữa hai trang (`<ViewTransition name>`): ảnh ở thẻ mẫu phóng thành khung xem trước ở trang chi tiết. */
export const templateMorphName = (id: string) => `template-${id}`;

/** Cộng / trừ lượt thích đang hiển thị khi người dùng bấm thích (trước khi tải lại thống kê). */
export const bumpLikes = (stats: TemplateStatsMap, templateId: string, delta: number): TemplateStatsMap => {
  const current = stats[templateId] ?? EMPTY_STATS;
  return { ...stats, [templateId]: { ...current, likes: Math.max(0, current.likes + delta) } };
};
