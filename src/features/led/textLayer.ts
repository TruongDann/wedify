import { CUSTOM_FONT_MAP } from "@/constants/customFonts";
import { getAnimation } from "@/features/card/components/ElementFrame";
import { fontVariantCss, isFontVariant, loadGoogleFonts } from "@/utils/fontLoader";
import type { LedElement } from "./ledElements";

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
      const css = isFontVariant(family)
        ? await fontVariantCss(family)
        : (await Promise.all(hrefs.map(async (href) => (await fetch(href)).text()))).join("\n");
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

/** Chuyển động của một phần tử, đọc thẳng từ CSS animation của nó nên khớp với lúc trình chiếu */
interface TextMotion {
  probe: HTMLElement;
  animation: Animation;
  /** true: chạy một lần lúc trang hiện · false: lặp liên tục */
  appear: boolean;
  /** Hết hiệu ứng xuất hiện, hoặc độ dài một chu kỳ lặp (giây) */
  seconds: number;
  /** Tâm (px trên khung xuất) và góc xoay (rad) của phần tử */
  x: number;
  y: number;
  angle: number;
  /** Đổi px trong keyframes ra px của khung xuất */
  unit: number;
}

/** Một mảnh của lớp chữ: các phần tử đứng yên liền nhau, hoặc một phần tử có chuyển động */
export interface TextPart {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  motion?: TextMotion;
}

const createMotion = (element: LedElement, width: number, height: number): TextMotion | undefined => {
  const motion = getAnimation(element.animation);
  if (!motion) return undefined;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none";
  probe.style.animation = motion.css;
  document.body.appendChild(probe);
  const [animation] = probe.getAnimations();
  if (!animation) {
    probe.remove();
    return undefined;
  }
  animation.pause();
  const timing = animation.effect?.getComputedTiming();
  return {
    probe,
    animation,
    appear: motion.appear,
    // Lặp kiểu alternate: đi và về mới hết một chu kỳ
    seconds: (motion.appear ? Number(timing?.endTime ?? 0) : Number(timing?.duration ?? 0) * 2) / 1000,
    x: (element.x / 100) * width,
    y: (element.y / 100) * height,
    angle: (element.rotation * Math.PI) / 180,
    unit: Math.min(width, height) / 1080,
  };
};

/** Cắt bỏ phần trong suốt quanh chữ để không giữ nhiều khung 4K trong bộ nhớ */
const crop = (full: HTMLCanvasElement): TextPart | null => {
  const step = 8;
  const small = document.createElement("canvas");
  small.width = Math.ceil(full.width / step);
  small.height = Math.ceil(full.height / step);
  const ctx = small.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { canvas: full, x: 0, y: 0 };
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(full, 0, 0, small.width, small.height);
  const { data } = ctx.getImageData(0, 0, small.width, small.height);
  let left = small.width;
  let top = small.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < small.height; y += 1) {
    for (let x = 0; x < small.width; x += 1) {
      if (!data[(y * small.width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) return null;
  const x = Math.max(0, (left - 2) * step);
  const y = Math.max(0, (top - 2) * step);
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(full.width, (right + 3) * step) - x;
  canvas.height = Math.min(full.height, (bottom + 3) * step) - y;
  canvas.getContext("2d")?.drawImage(full, -x, -y);
  return { canvas, x, y };
};

interface TextLayerInput {
  /** Phần tử LedStage chỉ có chữ (layer="text") */
  stage: HTMLElement;
  /** Các phần tử của trang; màn hình cũ chưa có thì để trống */
  elements: LedElement[];
  /** Kích thước thiết kế (px); `width` × `height` là kích thước xuất */
  base: { width: number; height: number };
  width: number;
  height: number;
  /** Tách riêng các phần tử có hiệu ứng để vẽ chuyển động */
  animate: boolean;
}

/** Lớp chữ của một trang, chia thành các mảnh theo thứ tự vẽ. Dùng xong phải gọi `disposeTextParts`. */
export const renderTextParts = async ({ stage, elements, base, width, height, animate }: TextLayerInput): Promise<TextPart[]> => {
  const families = Array.from(new Set(elements.filter((item) => item.kind === "text").map((item) => item.font)));
  const fonts = await embedFonts(families, stage.textContent ?? "");

  const draw = async (ids: Set<string> | null) => {
    const clone = stage.cloneNode(true) as HTMLElement;
    clone.style.width = `${base.width}px`;
    clone.style.height = `${base.height}px`;
    if (ids) {
      clone.querySelectorAll<HTMLElement>("[data-led-el]").forEach((node) => {
        if (!ids.has(node.dataset.ledEl ?? "")) node.remove();
      });
    }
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
    const part = crop(canvas);
    if (part?.canvas !== canvas) canvas.width = canvas.height = 0;
    return part;
  };

  const moves = (element: LedElement) => animate && getAnimation(element.animation) !== null;
  if (!elements.some(moves)) {
    const part = await draw(null);
    return part ? [part] : [];
  }

  // Phần tử đứng yên liền nhau gộp làm một; giữ đúng thứ tự trên dưới
  const groups: Array<{ ids: Set<string>; moving?: LedElement }> = [];
  for (const element of elements) {
    const last = groups[groups.length - 1];
    if (moves(element)) groups.push({ ids: new Set([element.id]), moving: element });
    else if (last && !last.moving) last.ids.add(element.id);
    else groups.push({ ids: new Set([element.id]) });
  }
  const parts: TextPart[] = [];
  try {
    for (const { ids, moving } of groups) {
      const part = await draw(ids);
      if (part) parts.push({ ...part, motion: moving && createMotion(moving, width, height) });
    }
  } catch (error) {
    disposeTextParts(parts);
    throw error;
  }
  return parts;
};

/** Vẽ một mảnh chữ ở giây `time` kể từ lúc trang hiện, nhân thêm độ mờ `alpha` */
export const drawTextPart = (ctx: CanvasRenderingContext2D, { canvas, x, y, motion }: TextPart, time: number, alpha = 1) => {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (motion && !(motion.appear && time >= motion.seconds)) {
    motion.animation.currentTime = Math.max(0, time) * 1000;
    const style = getComputedStyle(motion.probe);
    const pose = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
    const blur = Number(/blur\(([\d.]+)px\)/.exec(style.filter)?.[1] ?? 0) * motion.unit;
    ctx.globalAlpha *= Number(style.opacity);
    ctx.translate(motion.x, motion.y);
    ctx.rotate(motion.angle);
    ctx.transform(pose.a, pose.b, pose.c, pose.d, pose.e * motion.unit, pose.f * motion.unit);
    ctx.rotate(-motion.angle);
    ctx.translate(-motion.x, -motion.y);
    if (blur > 0.1) ctx.filter = `blur(${blur}px)`;
  }
  if (ctx.globalAlpha > 0) ctx.drawImage(canvas, x, y);
  ctx.restore();
};

export const disposeTextParts = (parts: TextPart[]) => {
  for (const { canvas, motion } of parts) {
    canvas.width = canvas.height = 0;
    motion?.animation.cancel();
    motion?.probe.remove();
  }
};
