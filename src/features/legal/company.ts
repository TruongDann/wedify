import { SITE_URL } from "@/lib/site";

/**
 * Thông tin doanh nghiệp vận hành Wedify, dùng trong các văn bản pháp lý (`{{tên}}` trong nội dung).
 * Ô nào còn `null` thì trang hiện "đang cập nhật": điền đủ trước khi bật thanh toán thật.
 */
export const COMPANY = {
  brand: "Wedify",
  website: SITE_URL,
  /** Tên doanh nghiệp / hộ kinh doanh theo giấy đăng ký */
  legalName: null as string | null,
  /** Mã số doanh nghiệp / mã số thuế */
  taxCode: null as string | null,
  /** Nơi cấp, ngày cấp giấy chứng nhận đăng ký */
  registration: null as string | null,
  representative: null as string | null,
  address: null as string | null,
  email: null as string | null,
  phone: null as string | null,
  /** Giờ làm việc của bộ phận hỗ trợ */
  supportHours: "8:00 – 21:00, thứ Hai đến Chủ nhật",
};

export type CompanyKey = keyof typeof COMPANY;

export const MISSING_COMPANY_VALUE = "đang cập nhật";

/** Thay `{{legalName}}`, `{{email}}`… trong văn bản bằng thông tin doanh nghiệp */
export const fillCompany = (text: string) =>
  text.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    key in COMPANY ? (COMPANY[key as CompanyKey] ?? MISSING_COMPANY_VALUE) : match,
  );
