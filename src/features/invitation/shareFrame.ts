/** Khung ảnh xem trước của link (Zalo, Messenger, Facebook) */
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/**
 * Ảnh rộng từ tỉ lệ này thì cắt vừa khung. Ảnh dọc và gần vuông mà cắt ngang là mất đầu, nên đặt phần trên
 * của ảnh vào giữa, hai bên là chính ảnh đó làm mờ.
 */
export const SHARE_CROP_RATIO = 1.3;
/** Tỉ lệ rộng / cao của phần ảnh dọc đặt ở giữa khung */
export const SHARE_PORTRAIT_RATIO = 0.88;

/** Phần thừa phía trên bị cắt đi: mặt người thường nằm ở nửa trên của ảnh */
export const SHARE_CROP_TOP = 0.12;
export const SHARE_PORTRAIT_TOP = 0.1;

const RASTER = "(?:jpe?g|png|webp|avif)";
/** Ảnh của mẫu thiệp, nằm sẵn trong public */
export const TEMPLATE_PHOTO = new RegExp(`^/assets/images/templates/[\\w-]+/[\\w-]+\\.${RASTER}$`, "i");
const UPLOADED_PHOTO = new RegExp(`^[\\w-]+\\.${RASTER}$`, "i");

/** Ảnh khách tải lên máy chủ của Wedify. Link ngoài thì không: máy chủ không tải hộ địa chỉ người dùng tự nhập. */
export const isUploadedPhoto = (url: string, apiBase: string) => {
  const folder = `${apiBase.replace(/\/+$/, "")}/uploads/images/`;
  return url.startsWith(folder) && UPLOADED_PHOTO.test(url.slice(folder.length));
};

/** Mã ngắn theo ảnh gốc: đổi ảnh là đổi đường dẫn, Facebook và Zalo không giữ ảnh cũ */
const versionOf = (text: string) => {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
  return hash.toString(36);
};

/** Tên file ảnh chia sẻ dựng từ ảnh gốc; `null` khi ảnh nằm ở máy chủ khác, lúc đó dùng thẳng ảnh gốc. */
export const shareImageFile = (imageUrl: string | null, apiBase: string) =>
  imageUrl && (TEMPLATE_PHOTO.test(imageUrl) || isUploadedPhoto(imageUrl, apiBase)) ? `${versionOf(imageUrl)}.jpg` : null;

export const shareImagePath = (slug: string, file: string) => `/invitation/${encodeURIComponent(slug)}/share/${file}`;
