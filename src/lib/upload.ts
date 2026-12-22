import { userAuth } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

/** Tải ảnh của khách hàng lên máy chủ, trả về URL công khai của ảnh. */
export const uploadPhoto = (file: File): Promise<string> => uploadTo("photos", file, "Không thể tải ảnh lên");

/** Video nền thiệp (MP4 / WEBM, tối đa 30MB). */
export const MAX_VIDEO_MB = 30;
export const uploadVideo = (file: File): Promise<string> => uploadTo("videos", file, "Không thể tải video lên");

/** Nhạc nền màn hình LED (MP3 / M4A / OGG / WAV, tối đa 20MB). */
export const MAX_AUDIO_MB = 20;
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
