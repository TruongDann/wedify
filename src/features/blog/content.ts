import "server-only";
import { parseFragment, serialize, type DefaultTreeAdapterMap } from "parse5";
import { toSiteUrl } from "./wordpress";

type Node = DefaultTreeAdapterMap["childNode"];
type Element = DefaultTreeAdapterMap["element"];

export interface PostHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";

const TAGS = new Set(
  (
    "p br hr h1 h2 h3 h4 h5 h6 ul ol li dl dt dd blockquote cite q figure figcaption pre code kbd samp a strong b em i u s del ins " +
    "mark small sub sup abbr time span div section aside table caption thead tbody tfoot tr th td colgroup col " +
    "img picture source video audio track iframe details summary"
  ).split(" "),
);

const COMMON_ATTRIBUTES = ["class", "id", "title", "lang", "dir"];
const ATTRIBUTES: Record<string, string[]> = {
  a: ["href", "target", "rel"],
  img: ["src", "srcset", "sizes", "alt", "width", "height", "loading", "decoding"],
  source: ["src", "srcset", "sizes", "type", "media"],
  video: ["src", "poster", "width", "height", "controls", "preload", "muted", "loop", "playsinline"],
  audio: ["src", "controls", "preload", "loop"],
  track: ["src", "kind", "srclang", "label", "default"],
  iframe: ["src", "width", "height", "allow", "allowfullscreen", "loading", "referrerpolicy"],
  ol: ["start", "reversed", "type"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan", "scope"],
  col: ["span"],
  time: ["datetime"],
};

const URL_ATTRIBUTES = new Set(["href", "src", "poster", "srcset"]);
const IFRAME_HOSTS = ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com", "www.google.com", "maps.google.com"];

/** Chỉ các kiểu inline mà trình soạn thảo WordPress tạo ra; giá trị không được chứa url(), dấu ngoặc nhọn… */
const STYLES = new Set(["text-align", "color", "background-color", "width", "max-width", "height", "aspect-ratio", "object-fit", "flex-basis"]);

function safeStyle(value: string) {
  return value
    .split(";")
    .map((rule) => rule.split(":").map((part) => part.trim()))
    .filter(([property, text, extra]) => STYLES.has(property) && text && extra === undefined && /^[\w\s.,%#()-]+$/.test(text) && !/url\s*\(/i.test(text))
    .map(([property, text]) => `${property}:${text}`)
    .join(";");
}

const safeUrl = (value: string) => {
  // Trình duyệt bỏ qua khoảng trắng và ký tự điều khiển trong địa chỉ, nên bỏ trước khi kiểm tra
  const compact = value.replace(/[\u0000-\u0020]/g, "");
  return /^(https?:|mailto:|tel:|\/(?!\/)|#|\?)/i.test(compact) || !/^[^/?#]*:|^\/\//.test(compact);
};

const isIframeAllowed = (src: string | undefined) => {
  try {
    const url = new URL(src ?? "");
    return url.protocol === "https:" && IFRAME_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
};

const textOf = (node: Node): string =>
  node.nodeName === "#text" ? (node as DefaultTreeAdapterMap["textNode"]).value : "childNodes" in node ? node.childNodes.map(textOf).join("") : "";

/** "Chụp ảnh cưới & váy" → "chup-anh-cuoi-vay" */
const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/**
 * Lọc nội dung bài theo danh sách thẻ cho phép: `<script>`, `on*`, `javascript:` và iframe lạ bị bỏ, nên WordPress có bị
 * chèn mã thì mã đó cũng không chạy trên website. Đồng thời đổi link WordPress sang website và gắn id cho tiêu đề (mục lục).
 */
export function preparePostHtml(html: string): { html: string; headings: PostHeading[] } {
  const headings: PostHeading[] = [];
  const usedIds = new Set<string>();

  const cleanElement = (element: Element) => {
    const allowed = [...COMMON_ATTRIBUTES, ...(ATTRIBUTES[element.tagName] ?? [])];
    element.attrs = element.attrs.flatMap(({ name, value }) => {
      if (name === "style") {
        const style = safeStyle(value);
        return style ? [{ name, value: style }] : [];
      }
      if (!allowed.includes(name)) return [];
      if (!URL_ATTRIBUTES.has(name)) return [{ name, value }];
      const url = toSiteUrl(value, "") || "/";
      const parts = name === "srcset" ? url.split(",").map((part) => part.trim()) : [url];
      return parts.every(safeUrl) ? [{ name, value: url }] : [];
    });
    const attribute = (name: string) => element.attrs.find((item) => item.name === name);

    if (element.tagName === "a" && attribute("target")) {
      element.attrs = element.attrs.filter((item) => item.name !== "rel" && item.name !== "target");
      element.attrs.push({ name: "target", value: "_blank" }, { name: "rel", value: "noopener noreferrer" });
    }
    // Trang đã có h1 là tên bài
    if (element.tagName === "h1") element.tagName = element.nodeName = "h2";
    if (element.tagName === "h2" || element.tagName === "h3") {
      const text = textOf(element).replace(/\s+/g, " ").trim();
      if (!text) return;
      const base = attribute("id")?.value || slugify(text) || "muc";
      let id = base;
      for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
      usedIds.add(id);
      element.attrs = [...element.attrs.filter((item) => item.name !== "id"), { name: "id", value: id }];
      headings.push({ id, text, level: element.tagName === "h2" ? 2 : 3 });
    }
  };

  const cleanChildren = (nodes: Node[]): Node[] =>
    nodes.filter((node) => {
      if (node.nodeName === "#text") return true;
      if (!("tagName" in node) || node.namespaceURI !== HTML_NAMESPACE || !TAGS.has(node.tagName)) return false;
      if (node.tagName === "iframe") {
        if (!isIframeAllowed(node.attrs.find((item) => item.name === "src")?.value)) return false;
        node.childNodes = [];
      }
      cleanElement(node);
      node.childNodes = cleanChildren(node.childNodes);
      return true;
    });

  const fragment = parseFragment(html);
  fragment.childNodes = cleanChildren(fragment.childNodes);
  return { html: serialize(fragment), headings };
}
