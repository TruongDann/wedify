import { CUSTOM_FONT_MAP } from "@/constants/customFonts";
import { loadGoogleFonts } from "@/utils/fontLoader";

// Chụp lớp chữ của LedStage thành canvas trong suốt để ghép lên từng khung video.
// Chữ được trình duyệt vẽ lại trong SVG (foreignObject) ở đúng độ phân giải video nên mọi hiệu ứng chữ,
// chữ cong, viền, bóng giống hệt trình sửa. SVG không dùng được font của trang: phải nhúng font vào.

/** Lớp Tailwind mà phần chữ của LedStage dùng (SVG không thấy stylesheet của trang) */
const BASE_CSS = `
*{box-sizing:border-box;border:0 solid;margin:0;padding:0}
.absolute{position:absolute}.relative{position:relative}.overflow-hidden{overflow:hidden}
`;

const toDataUrl = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Không tải được font chữ, hãy kiểm tra mạng rồi thử lại");
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

/** unicode-range của một @font-face có chứa ký tự nào đang dùng không */
const coversText = (range: string | undefined, codes: number[]) => {
  if (!range) return true;
  const spans = range.split(",").map((part) => {
    const [from, to] = part.trim().replace(/^U\+/i, "").split("-");
    if (from.includes("?")) return [parseInt(from.replace(/\?/g, "0"), 16), parseInt(from.replace(/\?/g, "f"), 16)];
    return [parseInt(from, 16), parseInt(to ?? from, 16)];
  });
  return codes.some((code) => spans.some(([from, to]) => code >= from && code <= to));
};

/** CSS @font-face (font nhúng thẳng) cho các font và ký tự đang dùng */
const embedFonts = async (families: string[], text: string) => {
  await loadGoogleFonts(families);
  const codes = Array.from(new Set(Array.from(text + text.toLocaleUpperCase("vi") + text.toLocaleLowerCase("vi")))).map(
    (char) => char.codePointAt(0) as number,
  );
  const sheets = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]'))
    .map((link) => link.href)
    // Link có text= chỉ chứa vài ký tự để xem trước tên font
    .filter((href) => !/[?&]text=/.test(href));
  const files = new Map<string, Promise<string>>();
  const file = (url: string) => {
    if (!files.has(url)) files.set(url, toDataUrl(url));
    return files.get(url) as Promise<string>;
  };

  const blocks = await Promise.all(
    families.map(async (family) => {
      const custom = CUSTOM_FONT_MAP[family];
      if (custom) {
        return Promise.all(
          custom.faces.map(
            async (face) =>
              `@font-face{font-family:"${family}";font-weight:${face.weight};font-style:${face.italic ? "italic" : "normal"};src:url(${await file(`/assets/fonts/custom/${face.file}`)}) format("woff2");}`,
          ),
        );
      }
      const wanted = `family=${encodeURIComponent(family).replace(/%20/g, "+")}`;
      const hrefs = sheets.filter((href) => href.includes(`${wanted}:`) || href.includes(`${wanted}&`));
      const css = (await Promise.all(hrefs.map(async (href) => (await fetch(href)).text()))).join("\n");
      const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
      return Promise.all(
        faces
          .filter((face) => coversText(/unicode-range:\s*([^;}]+)/.exec(face)?.[1], codes))
          .map(async (face) => {
            const url = /url\(["']?([^"')]+)["']?\)/.exec(face)?.[1];
            return url ? face.replace(url, await file(url)) : "";
          }),
      );
    }),
  );
  return blocks.flat().join("\n");
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Không dựng được lớp chữ của video"));
    image.src = src;
  });

/**
 * @param stage phần tử LedStage chỉ có chữ (layer="text")
 * @param base kích thước thiết kế (px), `width` × `height` là kích thước xuất
 */
export const renderTextLayer = async (
  stage: HTMLElement,
  families: string[],
  base: { width: number; height: number },
  width: number,
  height: number,
): Promise<HTMLCanvasElement> => {
  const clone = stage.cloneNode(true) as HTMLElement;
  clone.style.width = `${base.width}px`;
  clone.style.height = `${base.height}px`;
  const fonts = await embedFonts(families, stage.textContent ?? "");
  const body = new XMLSerializer().serializeToString(clone);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${base.width} ${base.height}">` +
    `<foreignObject x="0" y="0" width="${base.width}" height="${base.height}">` +
    `<div xmlns="http://www.w3.org/1999/xhtml"><style><![CDATA[${BASE_CSS}${fonts}]]></style>${body}</div>` +
    `</foreignObject></svg>`;
  const image = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  await image.decode().catch(() => undefined);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
  return canvas;
};
