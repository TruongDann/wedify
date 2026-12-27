import { useEffect, useRef, useState } from "react";

/** Nghe thử trong trình sửa: một thẻ audio dùng chung cho cả danh sách, có thời gian để tua. */
export const useAudioPreview = (volume: number) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    [],
  );

  const audio = () => {
    if (!audioRef.current) {
      const element = new Audio();
      element.addEventListener("timeupdate", () => setTime({ current: element.currentTime, duration: element.duration || 0 }));
      element.addEventListener("loadedmetadata", () => setTime({ current: 0, duration: element.duration || 0 }));
      element.addEventListener("ended", () => setPlaying(null));
      element.addEventListener("error", () => setPlaying(null));
      audioRef.current = element;
    }
    return audioRef.current;
  };

  const toggle = (src: string) => {
    const element = audio();
    if (playing === src) {
      element.pause();
      setPlaying(null);
      return;
    }
    if (loadedSrc !== src) {
      element.src = src;
      setLoadedSrc(src);
      setTime({ current: 0, duration: 0 });
    }
    element.volume = volume / 100;
    void element.play().catch(() => setPlaying(null));
    setPlaying(src);
  };

  const stop = () => {
    audioRef.current?.pause();
    setPlaying(null);
  };

  const seek = (value: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = value;
    setTime((prev) => ({ ...prev, current: value }));
  };

  return { playing, time, loadedSrc, toggle, stop, seek };
};
