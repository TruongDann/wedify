import { useCallback, useSyncExternalStore } from "react";

/**
 * Theo dõi một media query (vd. `"(max-width: 767.98px)"`).
 * Trên server và lúc hydrate luôn trả `false` (bố cục desktop), sau đó cập nhật theo trình duyệt.
 */
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
};

/** Dưới `md` (768px): editor dùng thanh tab ở đáy và bảng trượt từ dưới lên. */
export const MOBILE_QUERY = "(max-width: 767.98px)";
/** Dưới `xl` (1280px): không đủ chỗ cho 2 panel cố định, panel thành lớp phủ. */
export const COMPACT_QUERY = "(max-width: 1279.98px)";
