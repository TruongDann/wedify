import { authFetch } from "@/lib/auth";

/** Tải ảnh của khách hàng lên máy chủ, trả về URL công khai của ảnh. */
export const uploadPhoto = (file: File): Promise<string> => uploadTo("photos", file, "Không thể tải ảnh lên");

/** Video nền thiệp (MP4 / WEBM, tối đa 30MB). */
export const MAX_VIDEO_MB = 30;
export const uploadVideo = (file: File): Promise<string> => uploadTo("videos", file, "Không thể tải video lên");

/** Nhạc nền của thiệp và màn hình LED (MP3 / M4A / OGG / WAV, tối đa 20MB). */
export const MAX_AUDIO_MB = 20;
const AUDIO_TYPES = ["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav", "audio/wave"];
/** Giá trị `accept` cho ô chọn file nhạc */
export const AUDIO_ACCEPT = [...AUDIO_TYPES, ".mp3", ".m4a", ".ogg", ".wav"].join(",");
/** Lý do máy chủ sẽ từ chối file nhạc này, `null` nếu dùng được */
export const audioFileError = (file: File): string | null => {
  if (!AUDIO_TYPES.includes(file.type)) return "Hãy chọn một tệp nhạc (MP3, M4A, OGG, WAV)";
  if (file.size > MAX_AUDIO_MB * 1024 * 1024) return `File nhạc tối đa ${MAX_AUDIO_MB}MB`;
  return null;
};
export const uploadAudio = (file: File): Promise<string> => uploadTo("audios", file, "Không thể tải nhạc lên");
/** Nhạc cho thư viện chung (chỉ quản trị viên), trả về tên file để ghi vào danh sách bài */
export const uploadLibraryAudio = async (file: File): Promise<string> =>
  (await uploadTo("library-audios", file, "Không thể tải nhạc lên")).split("/").pop() ?? "";

/** Độ dài bài (giây), `null` nếu trình duyệt không đọc được */
export const audioDuration = (src: string) =>
  new Promise<number | null>((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.addEventListener("loadedmetadata", () => resolve(Number.isFinite(audio.duration) ? audio.duration : null));
    audio.addEventListener("error", () => resolve(null));
    audio.src = src;
  });

const uploadTo = async (path: "photos" | "videos" | "audios" | "library-audios", file: File, fallbackError: string): Promise<string> => {
  const body = new FormData();
  body.append("file", file);
  const response = await authFetch(`/uploads/${path}`, { method: "POST", body });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) {
    throw new Error(Array.isArray(data.message) ? data.message[0] : data.message || fallbackError);
  }
  return data.url as string;
};
