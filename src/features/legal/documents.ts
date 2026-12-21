import { parseMarkdown, type ContentBlock } from "@/features/content/markdown";
import { fillCompany } from "./company";
import company from "./content/company";
import complaints from "./content/complaints";
import gifts from "./content/gifts";
import payment from "./content/payment";
import privacy from "./content/privacy";
import refund from "./content/refund";
import terms from "./content/terms";
import { LEGAL_LINKS, type LegalSlug } from "./links";

export interface LegalDocument {
  slug: LegalSlug;
  title: string;
  /** Mô tả ngắn dưới tiêu đề, cũng dùng cho thẻ meta description */
  summary: string;
  /** Ngày sửa gần nhất, YYYY-MM-DD */
  updatedAt: string;
  /** Nội dung markdown (tập con: ##, ###, đoạn văn, danh sách, bảng, **đậm**, [liên kết](url)) */
  body: string;
}

const CONTENT: Record<LegalSlug, Omit<LegalDocument, "slug" | "title">> = {
  "dieu-khoan-dich-vu": {
    summary: "Quyền và nghĩa vụ của bạn và Wedify khi dùng dịch vụ thiệp online.",
    updatedAt: "2026-12-18",
    body: terms,
  },
  "chinh-sach-bao-mat": {
    summary: "Dữ liệu nào được thu thập, dùng vào việc gì và cách bạn kiểm soát dữ liệu của mình.",
    updatedAt: "2026-12-16",
    body: privacy,
  },
  "chinh-sach-thanh-toan": {
    summary: "Giá gói, cách chuyển khoản qua mã QR và cách xử lý khi chuyển nhầm.",
    updatedAt: "2026-12-16",
    body: payment,
  },
  "chinh-sach-hoan-tien": {
    summary: "Khi nào được hoàn tiền, mức hoàn và cách gửi yêu cầu.",
    updatedAt: "2026-12-16",
    body: refund,
  },
  "chinh-sach-qua-tang": {
    summary: "Quà mừng qua QR, quà tim, tỉ lệ nhận theo gói và cách rút tiền về ngân hàng.",
    updatedAt: "2026-12-21",
    body: gifts,
  },
  "giai-quyet-khieu-nai": {
    summary: "Kênh tiếp nhận, thời hạn trả lời và cách báo cáo nội dung vi phạm.",
    updatedAt: "2026-12-16",
    body: complaints,
  },
  "thong-tin-doanh-nghiep": {
    summary: "Đơn vị vận hành Wedify và thông tin liên hệ.",
    updatedAt: "2026-12-16",
    body: company,
  },
};

export const LEGAL_DOCUMENTS: LegalDocument[] = LEGAL_LINKS.map((link) => ({ ...link, ...CONTENT[link.slug] }));

export const findLegalDocument = (slug: string) => LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);

/** Tách nội dung thành khối. Thông tin doanh nghiệp `{{...}}` được điền trước khi tách. */
export const parseLegal = (markdown: string): ContentBlock[] => parseMarkdown(fillCompany(markdown));
