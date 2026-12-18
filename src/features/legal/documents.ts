import { fillCompany } from "./company";
import company from "./content/company";
import complaints from "./content/complaints";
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

/* ------------------------------------------------------------------ Markdown tối giản */

export type LegalBlock =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

/** Mã neo cho tiêu đề: bỏ dấu, chữ thường, nối bằng gạch */
const anchor = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

/** Tách nội dung thành khối. Thông tin doanh nghiệp `{{...}}` được điền trước khi tách. */
export function parseLegal(markdown: string): LegalBlock[] {
  const lines = fillCompany(markdown).split(/\r?\n/);
  const blocks: LegalBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }
    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    if (heading) {
      const text = heading[2];
      blocks.push({ type: heading[1].length === 2 ? "h2" : "h3", text, id: anchor(text) });
      i += 1;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++].trim());
      // Dòng 2 là dòng kẻ |---|
      blocks.push({ type: "table", head: cells(rows[0]), rows: rows.slice(2).map(cells) });
      continue;
    }
    const list = /^(-|\d+\.)\s+/.exec(line);
    if (list) {
      const ordered = list[1] !== "-";
      const pattern = ordered ? /^\d+\.\s+/ : /^-\s+/;
      const items: string[] = [];
      while (i < lines.length && pattern.test(lines[i].trim())) items.push(lines[i++].trim().replace(pattern, ""));
      blocks.push({ type: ordered ? "ol" : "ul", items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|\||-\s|\d+\.\s)/.test(lines[i].trim())) {
      para.push(lines[i++].trim());
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}
