import { readingMinutes } from "@/features/content/markdown";
import accountGuides from "./content/account";
import designGuides from "./content/design";
import responseGuides from "./content/responses";
import sendGuides from "./content/send";
import startGuides from "./content/start";

/**
 * Trung tâm hướng dẫn: bài viết trong repo (markdown tối giản, xem `@/features/content/markdown`),
 * dựng tĩnh ở `/guides` và `/guides/[slug]`. Ảnh chụp màn hình nằm ở `public/assets/images/guides/`.
 */

export type GuideGroupKey = "start" | "design" | "send" | "responses" | "account";

export interface GuideGroup {
  key: GuideGroupKey;
  title: string;
  description: string;
}

export interface GuideInput {
  /** Đường dẫn bài, chữ không dấu nối gạch */
  slug: string;
  title: string;
  /** Tên ngắn trong danh sách bài bên trái, khi tiêu đề dài quá một dòng */
  navTitle?: string;
  /** Một câu dưới tiêu đề, cũng là meta description */
  summary: string;
  /** Ngày sửa gần nhất, YYYY-MM-DD */
  updatedAt: string;
  body: string;
}

export interface Guide extends GuideInput {
  group: GuideGroupKey;
  minutes: number;
}

export const GUIDE_GROUPS: GuideGroup[] = [
  { key: "start", title: "Bắt đầu", description: "Tạo thiệp đầu tiên và chuẩn bị thông tin đám cưới." },
  { key: "design", title: "Thiết kế thiệp", description: "Chữ, ảnh, nhạc, tiện ích và hiệu ứng trong trình thiết kế." },
  { key: "send", title: "Gửi thiệp", description: "Xuất bản, chia sẻ và gửi link riêng cho từng khách." },
  { key: "responses", title: "Phản hồi của khách", description: "Xác nhận tham dự, lời chúc và quà mừng cưới." },
  { key: "account", title: "Tài khoản và gói", description: "Gói dịch vụ, mua thêm hạn mức, thông báo và hỗ trợ." },
];

const SOURCES: Record<GuideGroupKey, GuideInput[]> = {
  start: startGuides,
  design: designGuides,
  send: sendGuides,
  responses: responseGuides,
  account: accountGuides,
};

export const GUIDES: Guide[] = GUIDE_GROUPS.flatMap((group) =>
  SOURCES[group.key].map((guide) => ({ ...guide, group: group.key, minutes: readingMinutes(guide.body) })),
);

export const guideHref = (slug: string) => `/guides/${slug}`;

export const findGuide = (slug: string) => GUIDES.find((guide) => guide.slug === slug);

export const guidesInGroup = (key: GuideGroupKey) => GUIDES.filter((guide) => guide.group === key);

export const findGuideGroup = (key: GuideGroupKey) => GUIDE_GROUPS.find((group) => group.key === key)!;

/** Bài trước / sau theo thứ tự đọc (qua cả các nhóm) */
export const neighbourGuides = (slug: string) => {
  const index = GUIDES.findIndex((guide) => guide.slug === slug);
  return { prev: index > 0 ? GUIDES[index - 1] : null, next: index >= 0 ? (GUIDES[index + 1] ?? null) : null };
};

/** Ảnh chụp màn hình trong bài */
export const guideImage = (name: string) => `/assets/images/guides/${name}.webp`;
