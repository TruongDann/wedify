/**
 * Danh sách văn bản pháp lý (đường dẫn + tên), tách khỏi nội dung để chân trang, form thanh toán
 * dùng được mà không kéo cả văn bản vào bundle. Thứ tự ở đây là thứ tự trong menu và chân trang.
 */
export const LEGAL_LINKS = [
  { slug: "dieu-khoan-dich-vu", title: "Điều khoản dịch vụ" },
  { slug: "chinh-sach-bao-mat", title: "Chính sách bảo mật" },
  { slug: "chinh-sach-thanh-toan", title: "Chính sách thanh toán" },
  { slug: "chinh-sach-hoan-tien", title: "Chính sách hoàn tiền" },
  { slug: "chinh-sach-qua-tang", title: "Chính sách quà tặng" },
  { slug: "giai-quyet-khieu-nai", title: "Giải quyết khiếu nại" },
  { slug: "thong-tin-doanh-nghiep", title: "Thông tin doanh nghiệp" },
] as const;

export type LegalSlug = (typeof LEGAL_LINKS)[number]["slug"];

export const legalHref = (slug: LegalSlug) => `/legal/${slug}`;
