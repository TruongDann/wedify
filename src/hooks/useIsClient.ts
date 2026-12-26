import { useSyncExternalStore } from "react";

/** Không theo dõi gì: dùng cho useSyncExternalStore khi chỉ cần phân biệt server và trình duyệt. */
export const subscribeNothing = () => () => {};

/**
 * `false` khi render trên server và lúc hydrate, `true` sau khi đã chạy ở trình duyệt.
 * Thay cho mẫu `useEffect(() => setMounted(true), [])` mà không cần setState trong effect.
 */
export const useIsClient = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
