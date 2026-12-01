/**
 * Ảnh động (sticker chuyển động) — Google "Noto Emoji Animation". Editor không còn thêm mới loại ảnh này,
 * nhưng thiệp đã dùng vẫn phải ghi nguồn.
 * Giấy phép CC BY 4.0: phải ghi nguồn. Trang thiệp tự hiện dòng ghi nguồn khi có dùng ảnh loại này.
 * https://googlefonts.github.io/noto-emoji-animation/
 */
export const NOTO_ANIMATED_ATTRIBUTION = "Ảnh động: Google Noto Emoji Animation (CC BY 4.0)";

export const isNotoAnimatedSrc = (src?: string) => Boolean(src && src.includes("fonts.gstatic.com/s/e/notoemoji/"));
