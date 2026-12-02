import type { Metadata } from "next";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export interface ShareInfo {
  title: string;
  description: string | null;
  imageUrl: string | null;
  eventDate?: string | null;
}

/** Mô tả mặc định khi chủ thiệp chưa tự đặt (dùng chung cho thẻ xem trước ở dashboard). */
export const defaultShareDescription = (eventDate?: string | null) => {
  const date = eventDate ? new Date(eventDate) : null;
  const when =
    date && !Number.isNaN(date.getTime())
      ? ` vào ngày ${date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}`
      : "";
  return `Trân trọng kính mời bạn đến chung vui trong ngày cưới của chúng mình${when}.`;
};

/** Open Graph cho link thiệp — Messenger, Zalo, Facebook đọc các thẻ này để hiện ảnh, tên, mô tả. */
export async function invitationShareMetadata(slug: string): Promise<Metadata> {
  try {
    const res = await fetch(`${API_BASE_URL}/invitations/by-slug/${encodeURIComponent(slug)}/share`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return {};
    const info = (await res.json()) as ShareInfo;
    const description = info.description || defaultShareDescription(info.eventDate);
    const images = info.imageUrl ? [{ url: info.imageUrl }] : undefined;
    return {
      title: info.title,
      description,
      openGraph: { type: "website", title: info.title, description, images },
      twitter: { card: images ? "summary_large_image" : "summary", title: info.title, description, images },
    };
  } catch {
    return {};
  }
}
