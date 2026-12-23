import { userAuth } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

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

const uploadTo = async (path: "photos" | "videos" | "audios", file: File, fallbackError: string): Promise<string> => {
  const send = (token: string | null) => {
    const body = new FormData();
    body.append("file", file);
    return fetch(`${API_BASE_URL}/uploads/${path}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    });
  };

  let response = await send(userAuth.getAccess());
  if (response.status === 401) {
    const refreshed = await userAuth.refreshAccessToken();
    if (!refreshed) throw new Error("Phiên đăng nhập đã hết hạn");
    response = await send(refreshed);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) {
    throw new Error(Array.isArray(data.message) ? data.message[0] : data.message || fallbackError);
  }
  return data.url as string;
};
