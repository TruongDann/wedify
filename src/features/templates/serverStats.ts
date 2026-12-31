import type { TemplateStatsMap } from "./catalog";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

/** Số liệu mẫu lấy sẵn ở server: lưới mẫu xếp đúng thứ tự ngay từ đầu, không đổi chỗ sau khi trang hiện ra. */
export async function getTemplateStats(): Promise<TemplateStatsMap | undefined> {
  try {
    const res = await fetch(`${API_BASE_URL}/template-stats`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) });
    return res.ok ? ((await res.json()) as TemplateStatsMap) : undefined;
  } catch {
    return undefined;
  }
}
