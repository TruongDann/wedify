"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Music, Pause, Play, SkipForward, Volume2, VolumeX } from "lucide-react";
import type { LedMusic } from "./led";

// Trình phát nhạc của trang trình chiếu: phát lần lượt / lặp một bài / ngẫu nhiên theo danh sách đã lưu.
// Trình duyệt chặn tự phát tiếng khi chưa có thao tác: khi bị chặn, hiện lời nhắc và phát ngay ở lần
// bấm / nhấn phím đầu tiên. Phím M tắt / bật tiếng, N chuyển bài.

const button =
  "grid size-10 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75";

export const LedMusicPlayer: React.FC<{ music?: LedMusic; idle: boolean }> = ({ music, idle }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const tracks = music?.tracks ?? [];
  const [index, setIndex] = useState(0);
  const [wantPlay, setWantPlay] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const failures = useRef(0);

  const current = tracks[index < tracks.length ? index : 0];
  const src = current?.src;

  const next = useCallback(() => {
    if (tracks.length === 0) return;
    setIndex((value) => {
      if (music?.shuffle && tracks.length > 1) {
        let pick = value;
        while (pick === value) pick = Math.floor(Math.random() * tracks.length);
        return pick;
      }
      return (value + 1) % tracks.length;
    });
    setWantPlay(true);
  }, [music?.shuffle, tracks.length]);

  // Phát / dừng theo ý người xem; bị chặn tự phát thì chờ thao tác đầu tiên
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (!wantPlay) {
      audio.pause();
      return;
    }
    audio.play().then(
      () => setBlocked(false),
      (error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") setBlocked(true);
      },
    );
  }, [src, wantPlay]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = (music?.volume ?? 80) / 100;
  }, [music?.volume, src]);

  // Lần bấm / phím đầu tiên mở khoá âm thanh (play() phải gọi ngay trong thao tác của người dùng)
  useEffect(() => {
    if (!blocked) return;
    const unlock = () => {
      const audio = audioRef.current;
      if (!audio) return;
      void audio.play().then(() => setBlocked(false)).catch(() => undefined);
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
  }, [blocked]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "m" || event.key === "M") setMuted((value) => !value);
      if (event.key === "n" || event.key === "N") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next]);

  if (!current) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
        muted={muted}
        loop={music?.repeat === "one" || tracks.length === 1}
        onPlay={() => {
          failures.current = 0;
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={next}
        onError={() => {
          // Bài lỗi (file bị xoá, mất mạng): bỏ qua, nhưng không lặp vô hạn khi cả danh sách đều lỗi
          failures.current += 1;
          if (failures.current < tracks.length) window.setTimeout(next, 800);
        }}
      />

      {blocked && (
        <button
          type="button"
          className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-sm text-white"
        >
          <Music size={16} />
          Bấm vào màn hình để bật nhạc
        </button>
      )}

      <div
        className={`absolute top-4 left-4 flex max-w-[min(420px,60vw)] items-center gap-2 transition-opacity duration-300 ${
          idle ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <button
          type="button"
          className={button}
          onClick={() => setWantPlay(!playing)}
          aria-label={playing ? "Tạm dừng nhạc" : "Phát nhạc"}
          title={playing ? "Tạm dừng nhạc" : "Phát nhạc"}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        {tracks.length > 1 && (
          <button type="button" className={button} onClick={next} aria-label="Bài tiếp theo (N)" title="Bài tiếp theo (N)">
            <SkipForward size={18} />
          </button>
        )}
        <button
          type="button"
          className={button}
          onClick={() => setMuted(!muted)}
          aria-label={muted ? "Bật tiếng (M)" : "Tắt tiếng (M)"}
          title={muted ? "Bật tiếng (M)" : "Tắt tiếng (M)"}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <span className="min-w-0 truncate rounded-full bg-black/55 px-3 py-1.5 text-xs text-white/85">
          {current.name}
          {current.artist ? ` · ${current.artist}` : ""}
        </span>
      </div>
    </>
  );
};
