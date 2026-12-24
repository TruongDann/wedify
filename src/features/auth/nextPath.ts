const FALLBACK = "/dashboard";

/**
 * Trang quay lại sau khi đăng nhập, lấy từ ?next=. Chỉ nhận đường dẫn trong trang này.
 * Để trình duyệt tự phân tích địa chỉ rồi so origin: "/\evil.example" hay "/<tab>/evil.example"
 * trông như đường dẫn nội bộ nhưng trình duyệt hiểu là trang khác.
 */
export const nextPath = () => {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next?.startsWith("/")) return FALLBACK;
  try {
    const url = new URL(next, window.location.origin);
    const path = url.pathname + url.search + url.hash;
    // "/.//evil.example" cùng origin nhưng rút gọn thành "//evil.example"
    return url.origin === window.location.origin && !path.startsWith("//") ? path : FALLBACK;
  } catch {
    return FALLBACK;
  }
};
