import { useCallback, useEffect, useState } from "react";

// Thư viện nhạc nền dùng chung cho trình sửa thiệp và màn hình LED. Quản trị viên thêm bài ở /admin/music.

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export type MusicCategory = "INTERNATIONAL" | "VPOP" | "INSTRUMENTAL";
export type MusicFilter = "all" | MusicCategory;

export const MUSIC_CATEGORY: Record<MusicCategory, string> = {
  INTERNATIONAL: "Nhạc ngoại",
  VPOP: "V-POP",
  INSTRUMENTAL: "Không lời",
};
export const MUSIC_CATEGORIES = Object.keys(MUSIC_CATEGORY) as MusicCategory[];

export const MUSIC_FILTERS: { key: MusicFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  ...MUSIC_CATEGORIES.map((key) => ({ key, label: MUSIC_CATEGORY[key] })),
];

export interface MusicTrack {
  id: string;
  name: string;
  artist: string;
  category: MusicCategory;
  /** Giây */
  duration: number;
  src: string;
}

export interface MusicLibrary {
  tracks: MusicTrack[];
  status: "loading" | "ready" | "error";
  retry: () => void;
}

/** 215 → "3:35" */
export const formatDuration = (seconds: number) => {
  if (!seconds || Number.isNaN(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
};

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

/** Lọc theo nhóm và tên bài / ca sĩ, không phân biệt hoa thường và dấu */
export const searchMusic = (tracks: MusicTrack[], filter: MusicFilter, query: string) => {
  const term = plain(query.trim());
  return tracks.filter(
    (track) => (filter === "all" || track.category === filter) && (!term || plain(`${track.name} ${track.artist}`).includes(term)),
  );
};

const fetchLibrary = async (): Promise<MusicTrack[]> => {
  const response = await fetch(`${API_BASE_URL}/music`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

/** Danh sách bài của lần mở gần nhất: đổi tab qua lại không phải chờ tải lại */
let cached: MusicTrack[] | null = null;

export const useMusicLibrary = (): MusicLibrary => {
  const [tracks, setTracks] = useState<MusicTrack[]>(() => cached ?? []);
  const [status, setStatus] = useState<MusicLibrary["status"]>(() => (cached ? "ready" : "loading"));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchLibrary().then(
      (result) => {
        cached = result;
        if (!active) return;
        setTracks(result);
        setStatus("ready");
      },
      () => {
        if (active && !cached) setStatus("error");
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((count) => count + 1);
  }, []);

  return { tracks, status, retry };
};
