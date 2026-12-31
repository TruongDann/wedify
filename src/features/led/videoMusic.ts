import type { LedMusic } from "./led";

// Nhạc cho file MP4: đọc các bài trong danh sách phát, nối theo thứ tự, vào và tắt êm ở hai đầu.

export const MUSIC_SAMPLE_RATE = 48_000;
export const MUSIC_BITRATE = 192_000;
const FADE_IN_SECONDS = 0.4;
const FADE_OUT_SECONDS = 2;

const LIBRARY_HOST = "https://www.soundhelix.com/examples/mp3/";

/** Máy chủ của nhạc thư viện không cho trang khác đọc file: lấy qua đường dẫn cùng tên miền (rewrites trong next.config.ts) */
const readableUrl = (src: string) => (src.startsWith(LIBRARY_HOST) ? `/media/library/${src.slice(LIBRARY_HOST.length)}` : src);

/** Trình duyệt ghi được tiếng AAC không (loại tiếng mà TV và đầu phát đều đọc) */
export const canExportMusic = async () => {
  if (typeof AudioEncoder === "undefined") return false;
  const { supported } = await AudioEncoder.isConfigSupported({
    codec: "mp4a.40.2",
    sampleRate: MUSIC_SAMPLE_RATE,
    numberOfChannels: 2,
    bitrate: MUSIC_BITRATE,
  });
  return supported === true;
};

const decode = async (src: string, signal?: AbortSignal) => {
  const response = await fetch(readableUrl(src), { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  // OfflineAudioContext đổi luôn về đúng tần số lấy mẫu của file
  return new OfflineAudioContext(2, 1, MUSIC_SAMPLE_RATE).decodeAudioData(await response.arrayBuffer());
};

/**
 * Tiếng của cả video, trả về từng giây một để không giữ hết trong bộ nhớ.
 * @param start giây bắt đầu của bài đầu tiên
 * @param seconds độ dài video
 */
export async function* musicChunks(music: LedMusic, start: number, seconds: number, signal?: AbortSignal): AsyncGenerator<AudioBuffer> {
  const total = Math.floor(seconds * MUSIC_SAMPLE_RATE);
  const fadeIn = FADE_IN_SECONDS * MUSIC_SAMPLE_RATE;
  const fadeOut = Math.min(FADE_OUT_SECONDS * MUSIC_SAMPLE_RATE, total / 4);
  const gain = music.volume / 100;
  // Lặp một bài thì chỉ dùng bài đầu; phát ngẫu nhiên vẫn theo thứ tự để lần nào tạo cũng ra cùng một file
  const tracks = music.repeat === "one" ? music.tracks.slice(0, 1) : music.tracks;
  let index = 0;
  let failures = 0;
  let decoded: { src: string; buffer: AudioBuffer } | null = null;
  let position = Math.floor(start * MUSIC_SAMPLE_RATE);

  const nextTrack = async (): Promise<AudioBuffer> => {
    while (failures < tracks.length) {
      const { src } = tracks[index % tracks.length];
      try {
        if (decoded?.src !== src) {
          decoded = null;
          decoded = { src, buffer: await decode(src, signal) };
        }
        if (decoded.buffer.length === 0) throw new Error("empty");
        failures = 0;
        return decoded.buffer;
      } catch (error) {
        if (signal?.aborted) throw error;
        // Bài lỗi thì bỏ qua như khi trình chiếu
        failures += 1;
        index += 1;
        position = 0;
      }
    }
    throw new Error("Không tải được nhạc, hãy kiểm tra mạng hoặc tắt nhạc rồi thử lại");
  };

  let track = await nextTrack();
  if (position >= track.length) position = 0;
  for (let at = 0; at < total; at += MUSIC_SAMPLE_RATE) {
    const length = Math.min(MUSIC_SAMPLE_RATE, total - at);
    const chunk = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: MUSIC_SAMPLE_RATE });
    const out = [chunk.getChannelData(0), chunk.getChannelData(1)];
    let filled = 0;
    while (filled < length) {
      if (position >= track.length) {
        index += 1;
        position = 0;
        track = await nextTrack();
      }
      const count = Math.min(length - filled, track.length - position);
      out.forEach((channel, side) => {
        const from = track.getChannelData(Math.min(side, track.numberOfChannels - 1));
        channel.set(from.subarray(position, position + count), filled);
      });
      filled += count;
      position += count;
    }
    for (const channel of out) {
      for (let i = 0; i < length; i += 1) {
        const sample = at + i;
        channel[i] *= gain * Math.min(1, sample / fadeIn, (total - sample) / fadeOut);
      }
    }
    yield chunk;
  }
}
