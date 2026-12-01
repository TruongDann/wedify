/**
 * Image Source
 * Tải ảnh cho canvas (Konva) với kích thước gốc đáng tin.
 *
 * SVG không có kích thước điểm ảnh thật: `naturalWidth` của <img> SVG (nhất là SVG chỉ có viewBox)
 * không khớp với hệ toạ độ trình duyệt dùng khi vẽ có cắt vùng (crop), nên ảnh chỉ hiện một góc.
 * Vì vậy SVG được vẽ sẵn ra một canvas đúng tỉ lệ viewBox, độ phân giải đủ nét khi phóng to;
 * từ đó mọi phép cắt / lọc màu đều dùng kích thước của canvas này.
 */

export type CanvasImage = HTMLImageElement | HTMLCanvasElement;

/** Cạnh dài của bản vẽ SVG (px): đủ nét cho sticker / khung viền khi zoom 200% */
const SVG_RASTER_SIZE = 1024;

export const isSvgSource = (src: string) =>
  src.startsWith("data:image/svg") || /\.svg(?:[?#]|$)/i.test(src);

/** Kích thước gốc của ảnh đã tải (canvas hay <img>) */
export const imageSize = (img: CanvasImage | null | undefined) =>
  !img
    ? { width: 0, height: 0 }
    : img instanceof HTMLCanvasElement
      ? { width: img.width, height: img.height }
      : { width: img.naturalWidth, height: img.naturalHeight };

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Không tải được ảnh: ${src.slice(0, 80)}`));
    img.src = src;
  });

/** Đọc tỉ lệ ngang/dọc của SVG từ viewBox (hoặc width/height); null nếu không đọc được */
const svgAspect = async (src: string): Promise<number | null> => {
  try {
    let text: string;
    if (src.startsWith("data:")) {
      const [meta, data] = src.split(",", 2);
      text = meta.includes(";base64") ? atob(data) : decodeURIComponent(data);
    } else {
      text = await (await fetch(src)).text();
    }
    const root = text.match(/<svg\b[^>]*>/i)?.[0] ?? "";
    const viewBox = root.match(/viewBox\s*=\s*["']([^"']+)["']/i)?.[1];
    if (viewBox) {
      const [, , w, h] = viewBox.split(/[\s,]+/).map(Number);
      if (w > 0 && h > 0) return w / h;
    }
    const w = parseFloat(root.match(/\bwidth\s*=\s*["']([\d.]+)/i)?.[1] ?? "");
    const h = parseFloat(root.match(/\bheight\s*=\s*["']([\d.]+)/i)?.[1] ?? "");
    return w > 0 && h > 0 ? w / h : null;
  } catch {
    return null;
  }
};

/** Tải ảnh để vẽ lên canvas; SVG được vẽ sẵn ra canvas có kích thước rõ ràng */
export const loadCanvasImage = async (src: string): Promise<CanvasImage> => {
  const img = await loadImg(src);
  if (!isSvgSource(src)) return img;

  const aspect =
    (await svgAspect(src)) ??
    (img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(aspect >= 1 ? SVG_RASTER_SIZE : SVG_RASTER_SIZE * aspect);
  canvas.height = Math.round(aspect >= 1 ? SVG_RASTER_SIZE / aspect : SVG_RASTER_SIZE);
  const ctx = canvas.getContext("2d");
  if (!ctx) return img;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};

/**
 * Áp bộ lọc màu (độ sáng, tương phản, bão hoà, mờ, đen trắng) ra một canvas mới.
 * Trả về canvas (vẽ được ngay), không qua toDataURL + <img> phải chờ tải.
 */
export const applyImageFilters = (
  source: CanvasImage,
  filter: string,
): HTMLCanvasElement | null => {
  const { width, height } = imageSize(source);
  if (!width || !height) return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.filter = filter;
  ctx.drawImage(source, 0, 0, width, height);
  return canvas;
};
