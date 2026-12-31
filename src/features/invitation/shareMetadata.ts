import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHARE_HEIGHT, SHARE_WIDTH, shareImageFile, shareImagePath } from "./shareFrame";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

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
  return `Trân trọng kính mời bạn đến chung vui trong ngày đặc biệt của chúng mình${when}.`;
};

/**
 * Thông tin chia sẻ của thiệp. `"missing"`: chắc chắn không có thiệp đã công bố ở đường dẫn này;
 * `null`: chưa biết (API lỗi, mất mạng), để trang tự tải và báo lỗi.
 */
export async function getShareInfo(slug: string): Promise<ShareInfo | "missing" | null> {
  // Đường dẫn thiệp chỉ có chữ, số, "-": file lạ (/.env, /wp-login.php…) khỏi hỏi API
  if (slug.includes(".")) return "missing";
  try {
    const res = await fetch(`${API_BASE_URL}/invitations/by-slug/${encodeURIComponent(slug)}/share`, {
      next: { revalidate: 60 },
    });
    if (res.status === 404) return "missing";
    return res.ok ? ((await res.json()) as ShareInfo) : null;
  } catch {
    return null;
  }
}

// Thiệp có tên, địa chỉ, số điện thoại của gia đình: không đưa lên kết quả tìm kiếm
const PRIVATE: Metadata = { robots: { index: false, follow: false } };

/** Open Graph cho link thiệp — Messenger, Zalo, Facebook đọc các thẻ này để hiện ảnh, tên, mô tả. */
export async function invitationShareMetadata(slug: string): Promise<Metadata> {
  const info = await getShareInfo(slug);
  if (!info || info === "missing") return PRIVATE;
  const description = info.description || defaultShareDescription(info.eventDate);
  const file = shareImageFile(info.imageUrl, API_BASE_URL);
  const images = file
    ? [{ url: shareImagePath(slug, file), width: SHARE_WIDTH, height: SHARE_HEIGHT, type: "image/jpeg" }]
    : info.imageUrl
      ? [{ url: info.imageUrl }]
      : undefined;
  return {
    ...PRIVATE,
    title: info.title,
    description,
    openGraph: { type: "website", title: info.title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title: info.title, description, images },
  };
}

/** Trả trang 404 khi đường dẫn không phải thiệp nào. Gọi ở layout, trước khi dựng trang. */
export async function assertInvitationExists(slug: string) {
  if ((await getShareInfo(slug)) === "missing") notFound();
}
