import type { BackgroundVideo } from "@/types/editor";

/** Video nền hợp lệ (link http(s), độ mờ trong 0…1) hoặc null. */
export const normalizeBackgroundVideo = (value: BackgroundVideo | null | undefined): BackgroundVideo | null => {
  if (!value || typeof value.src !== "string" || !/^https?:\/\//i.test(value.src)) return null;
  const opacity = Number(value.opacity);
  return {
    src: value.src,
    opacity: Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 1,
    fit: value.fit === "cover" ? "cover" : "top",
  };
};

/** Khung vẽ video trong thiệp rộng W, cao H. "top": rộng bằng thiệp; "cover": phủ kín, cắt phần thừa ở giữa. */
export const backgroundVideoBox = (
  fit: BackgroundVideo["fit"],
  natural: { width: number; height: number },
  card: { width: number; height: number },
) => {
  const ratio = natural.width > 0 && natural.height > 0 ? natural.height / natural.width : 9 / 16;
  if (fit === "top") {
    return { x: 0, y: 0, width: card.width, height: card.width * ratio, crop: undefined };
  }
  // cover: chọn vùng của video có tỉ lệ bằng thiệp
  const cardRatio = card.height / card.width;
  const crop =
    ratio > cardRatio
      ? { x: 0, y: (natural.height - natural.width * cardRatio) / 2, width: natural.width, height: natural.width * cardRatio }
      : { x: (natural.width - natural.height / cardRatio) / 2, y: 0, width: natural.height / cardRatio, height: natural.height };
  return { x: 0, y: 0, width: card.width, height: card.height, crop };
};
