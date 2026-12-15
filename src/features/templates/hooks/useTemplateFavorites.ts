"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { App } from "antd";
import { userAuth } from "@/lib/auth";
import { errorText, isAuthError } from "@/features/dashboard/api";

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
  if (!legacy.length) return userAuth.apiFetch<string[]>("/template-favorites");
  const merged = await userAuth.apiFetch<string[]>("/template-favorites/import", {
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

/**
 * Mẫu yêu thích của tài khoản. Chưa đăng nhập: danh sách trống, bấm thích thì chuyển tới đăng nhập
 * rồi quay lại trang đang xem. `onLikeChange` báo +1 / -1 để cập nhật số lượt thích đang hiển thị.
 */
export function useTemplateFavorites(onLikeChange?: (templateId: string, delta: 1 | -1) => void) {
  const router = useRouter();
  const pathname = usePathname();
  const { message } = App.useApp();
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toLogin = useCallback(
    () => router.push(`/login?next=${encodeURIComponent(pathname || "/templates")}`),
    [router, pathname],
  );

  // Đọc phiên rồi tải danh sách; state chỉ đổi trong callback của promise, sau khi có kết quả
  const fetchFavorites = useCallback(
    () =>
      userAuth
        .hydrateSession()
        .then(async () => {
          const hasSession = Boolean(userAuth.getAccess());
          setLoggedIn(hasSession);
          if (!hasSession) {
            setFavorites([]);
            return;
          }
          try {
            setFavorites(await loadFavorites());
          } catch (err) {
            if (isAuthError(err)) setLoggedIn(false);
            else setError(errorText(err));
          }
        })
        .finally(() => setLoading(false)),
    [],
  );

  // Tải lại theo yêu cầu: về trạng thái đang tải ngay trong handler (lần đầu `loading` đã là true)
  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return fetchFavorites();
  }, [fetchFavorites]);

  useEffect(() => {
    // Đọc phiên đăng nhập (localStorage / refresh token) chỉ chạy được phía trình duyệt
    void fetchFavorites();
  }, [fetchFavorites]);

  // Đổi ngay trên giao diện, lỗi thì trả lại như cũ
  const toggle = async (templateId: string) => {
    if (!loggedIn) return toLogin();
    const liked = favorites.includes(templateId);
    const previous = favorites;
    setFavorites(liked ? favorites.filter((f) => f !== templateId) : [templateId, ...favorites]);
    onLikeChange?.(templateId, liked ? -1 : 1);
    try {
      const next = await userAuth.apiFetch<string[]>(`/template-favorites/${encodeURIComponent(templateId)}`, {
        method: liked ? "DELETE" : "PUT",
      });
      setFavorites(next);
    } catch (err) {
      setFavorites(previous);
      onLikeChange?.(templateId, liked ? 1 : -1);
      if (isAuthError(err)) return toLogin();
      message.error(errorText(err, liked ? "Chưa bỏ được mẫu khỏi yêu thích" : "Chưa lưu được mẫu yêu thích"));
    }
  };

  return { loggedIn, favorites, loading, error, reload, toggle };
}
