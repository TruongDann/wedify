"use client";

import { useEffect, useState } from "react";
import type { TemplateStats, TemplateStatsMap } from "../catalog";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

/**
 * Thống kê mọi mẫu (công khai). Lỗi mạng thì để trống: thẻ mẫu vẫn hiện, chỉ thiếu số liệu.
 * `initial`: số liệu server đã lấy sẵn, có rồi thì không gọi lại.
 */
export function useTemplateStats(initial?: TemplateStatsMap) {
  const [stats, setStats] = useState<TemplateStatsMap>(initial ?? {});
  const loaded = Boolean(initial);

  useEffect(() => {
    if (loaded) return;
    const controller = new AbortController();
    fetch(`${API_BASE_URL}/template-stats`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<TemplateStatsMap>) : {}))
      .then(setStats)
      .catch(() => undefined);
    return () => controller.abort();
  }, [loaded]);

  return { stats, setStats };
}

/**
 * Ghi một lượt xem / dùng mẫu. Trong cùng phiên trình duyệt chỉ gửi một lần cho mỗi mẫu
 * (API còn chặn lặp theo máy). Trả về thống kê mới, hoặc null nếu bỏ qua / lỗi.
 */
export async function recordTemplateStat(templateId: string, kind: "view" | "use"): Promise<TemplateStats | null> {
  const key = `wedify_template_${kind}_${templateId}`;
  try {
    if (sessionStorage.getItem(key)) return null;
    sessionStorage.setItem(key, "1");
  } catch {
    // bộ nhớ phiên bị chặn: vẫn gửi, API tự bỏ lượt lặp
  }
  try {
    const res = await fetch(`${API_BASE_URL}/template-stats/${encodeURIComponent(templateId)}/${kind}`, {
      method: "POST",
      keepalive: true,
    });
    return res.ok ? ((await res.json()) as TemplateStats) : null;
  } catch {
    return null;
  }
}
