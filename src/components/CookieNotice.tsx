"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/ButtonLink";
import { legalHref } from "@/features/legal/links";

const KEY = "wedify:cookie-notice";
const listeners = new Set<() => void>();
/** Trình duyệt chặn lưu trữ thì ít nhất không hiện lại cho tới khi tải lại trang */
let closed = false;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const isClosed = () => {
  try {
    return closed || localStorage.getItem(KEY) !== null;
  } catch {
    return closed;
  }
};

const close = () => {
  closed = true;
  try {
    localStorage.setItem(KEY, new Date().toISOString());
  } catch {
    /* bỏ qua: trình duyệt chặn lưu trữ */
  }
  listeners.forEach((listener) => listener());
};

/**
 * Cho khách biết Wedify dùng cookie vào việc gì. Chỉ có cookie giữ đăng nhập nên không cần hỏi đồng ý / từ chối;
 * khi gắn thêm mã đo lường hoặc quảng cáo thì phải hỏi trước rồi mới được chạy mã đó.
 * Đặt ở chân trang chung và trang đăng nhập, không đặt ở trang thiệp để không che thiệp của khách mời.
 */
export function CookieNotice() {
  // Máy chủ coi như đã đóng để HTML không chớp thông báo với người đã đọc
  const hidden = useSyncExternalStore(subscribe, isClosed, () => true);
  if (hidden) return null;

  return (
    <>
      {/* Điện thoại: chừa chỗ để cuộn hết trang mà thông báo không đè lên phần cuối */}
      <div aria-hidden className="h-24 sm:hidden print:hidden" />
      <section
        aria-label="Thông báo cookie"
        className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex items-center gap-3 rounded-2xl border border-line bg-white py-3 pr-3 pl-4 shadow-[0_4px_16px_rgba(0,0,0,0.18)] sm:right-auto sm:left-5 sm:max-w-md print:hidden"
      >
        <p className="m-0 min-w-0 flex-1 text-[13px] leading-5 text-ink-2">
          Wedify chỉ dùng cookie để giữ bạn đăng nhập, không có cookie quảng cáo.{" "}
          <Link href={`${legalHref("chinh-sach-bao-mat")}#6-cookie-va-luu-tru-tren-trinh-duyet`} className="text-link! hover:underline">
            Tìm hiểu thêm
          </Link>
        </p>
        <button type="button" onClick={close} className={buttonClass("primary")}>
          Đã hiểu
        </button>
      </section>
    </>
  );
}
