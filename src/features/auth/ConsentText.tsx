import { legalHref } from "@/features/legal/links";

const LINK = "text-link! hover:underline";

/** Lời đồng ý cạnh ô tích khi tạo tài khoản. Mở văn bản ở tab mới để không mất những gì đang nhập. */
export const ConsentText = () => (
  <span className="text-sm leading-5 text-ink-2">
    Tôi đồng ý với{" "}
    <a href={legalHref("dieu-khoan-dich-vu")} target="_blank" rel="noopener" className={LINK}>
      Điều khoản dịch vụ
    </a>{" "}
    và cho phép Wedify xử lý dữ liệu cá nhân của tôi theo{" "}
    <a href={legalHref("chinh-sach-bao-mat")} target="_blank" rel="noopener" className={LINK}>
      Chính sách bảo mật
    </a>
  </span>
);
