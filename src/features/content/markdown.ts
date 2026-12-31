/**
 * Markdown tối giản cho nội dung viết sẵn trong repo (văn bản pháp lý, bài hướng dẫn).
 * Hỗ trợ: `##`, `###`, đoạn văn, danh sách `-` / `1.`, bảng `| … |`, ảnh `![chú thích](đường dẫn)` trên một dòng
 * riêng, khung mẹo `> …`, và trong dòng: **đậm**, [liên kết](url).
 */

export type ContentBlock =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "image"; src: string; alt: string }
  | { type: "tip"; text: string };

/** Mã neo cho tiêu đề: bỏ dấu, chữ thường, nối bằng gạch */
export const anchor = (text: string) =>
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

const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
/** Dòng mở đầu một khối khác (để dừng đoạn văn) */
const BLOCK_START = /^(#{2,3}\s|\||-\s|\d+\.\s|>|!\[)/;

export function parseMarkdown(markdown: string): ContentBlock[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: ContentBlock[] = [];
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
    const image = IMAGE.exec(line);
    if (image) {
      blocks.push({ type: "image", alt: image[1], src: image[2] });
      i += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const tip: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) tip.push(lines[i++].trim().replace(/^>\s?/, ""));
      blocks.push({ type: "tip", text: tip.join(" ") });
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
    while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i].trim())) {
      para.push(lines[i++].trim());
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

/** Số phút đọc ước tính (khoảng 200 chữ mỗi phút, tối thiểu 1) */
export const readingMinutes = (markdown: string) =>
  Math.max(1, Math.round(markdown.replace(/[#|>*![\]()-]/g, " ").split(/\s+/).filter(Boolean).length / 200));
