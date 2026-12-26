"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { App, Slider, Upload } from "antd";
import { ArrowDown, ArrowUp, Music, Repeat, Repeat1, Shuffle, Trash2, Upload as UploadIcon, Volume2 } from "lucide-react";
import { Pause as PauseData, Play as PlayData } from "lucide";
import { MUSIC_LIBRARY } from "@/constants/music";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { Chip, ChipRow, PanelTabs, SearchBox, SectionTitle } from "@/features/editor/panels/left/ui";
import { MAX_AUDIO_MB, uploadAudio } from "@/lib/upload";
import { DEFAULT_LED_MUSIC, LED_TRACK_LIMIT, type LedKind, type LedMusic, type LedTrack } from "./led";

// Tab Nhạc của trình sửa màn hình LED, cùng bố cục với tab Nhạc của editor thiệp: thẻ nhạc đang chọn
// (nghe thử, tua, âm lượng) ở trên, rồi "Thư viện nhạc" / "Nhạc của tôi". Khác thiệp ở chỗ màn hình LED
// phát cả một danh sách: thẻ trên cùng chứa danh sách phát (sắp xếp, xoá), lặp lại và ngẫu nhiên.

type MusicSubTab = "library" | "mymusic";
type MusicFilter = "all" | "international" | "vpop";

const FILTERS: { key: MusicFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "international", label: "Nhạc ngoại" },
  { key: "vpop", label: "V-POP" },
];

const LIBRARY_SRC = new Set(MUSIC_LIBRARY.map((song) => song.src).filter(Boolean));

const newTrackId = () => `t-${Math.random().toString(36).slice(2, 10)}`;

const formatTime = (time: number) => {
  if (!time || Number.isNaN(time)) return "0:00";
  return `${Math.floor(time / 60)}:${Math.floor(time % 60)
    .toString()
    .padStart(2, "0")}`;
};

const smallButton =
  "grid size-7 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-surface-muted hover:text-ink disabled:pointer-events-none disabled:opacity-35";

/** Nghe thử trong trình sửa: một thẻ audio dùng chung, có thời gian để tua */
const usePreview = (volume: number) => {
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

export const LedMusicTab: React.FC<{ kind: LedKind; music?: LedMusic; onChange: (music: LedMusic) => void }> = ({ kind, music, onChange }) => {
  const { message } = App.useApp();
  const current = music ?? DEFAULT_LED_MUSIC;
  const { tracks } = current;
  const [subTab, setSubTab] = useState<MusicSubTab>("library");
  const [filter, setFilter] = useState<MusicFilter>("all");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState<LedTrack[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const preview = usePreview(current.volume);
  const full = tracks.length >= LED_TRACK_LIMIT;

  const selected = tracks.find((track) => track.id === selectedId) ?? tracks[0];
  const selectedLoaded = selected && preview.loadedSrc === selected.src;

  const patch = (changes: Partial<LedMusic>) => onChange({ ...current, ...changes });
  const setTracks = (next: LedTrack[]) => patch({ tracks: next });
  const inPlaylist = (src: string) => tracks.some((track) => track.src === src);

  const add = (track: Omit<LedTrack, "id">) => {
    if (inPlaylist(track.src)) return;
    if (full) {
      message.warning(`Danh sách phát tối đa ${LED_TRACK_LIMIT} bài`);
      return;
    }
    const id = newTrackId();
    setTracks([...tracks, { id, ...track }]);
    if (!tracks.length) setSelectedId(id);
  };
  const remove = (track: LedTrack) => {
    if (preview.playing === track.src) preview.stop();
    setTracks(tracks.filter((item) => item.id !== track.id));
  };
  const move = (index: number, delta: number) => {
    const next = [...tracks];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    setTracks(next);
  };

  const upload = async (file: File) => {
    if (!file.type.startsWith("audio/")) {
      message.error("Hãy chọn một tệp nhạc (MP3, M4A, OGG, WAV)");
      return;
    }
    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      message.error(`File nhạc tối đa ${MAX_AUDIO_MB}MB`);
      return;
    }
    setUploading(true);
    try {
      const src = await uploadAudio(file);
      const track = { name: file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Bài hát", src };
      setUploads((prev) => [{ id: newTrackId(), ...track }, ...prev]);
      add(track);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể tải nhạc lên");
    } finally {
      setUploading(false);
    }
  };

  const library = useMemo(() => {
    const term = query.trim().toLowerCase();
    return MUSIC_LIBRARY.filter(
      (song) =>
        song.src &&
        (filter === "all" || song.category === filter) &&
        (!term || `${song.name} ${song.artist}`.toLowerCase().includes(term)),
    );
  }, [query, filter]);

  // Nhạc của tôi: bài tải lên trong phiên này và các bài tải lên đã có trong danh sách phát
  const myMusic = useMemo(() => {
    const seen = new Set<string>();
    return [...uploads, ...tracks.filter((track) => !LIBRARY_SRC.has(track.src))].filter((track) => {
      if (seen.has(track.src)) return false;
      seen.add(track.src);
      return true;
    });
  }, [uploads, tracks]);

  const renderSongRow = (song: { key: string; name: string; meta: string; src: string }, onAdd: () => void, extra?: React.ReactNode) => {
    const added = inPlaylist(song.src);
    const playing = preview.playing === song.src;
    return (
      <li
        key={song.key}
        className={`flex cursor-pointer items-center gap-3 rounded-xl p-2 transition-colors ${added ? "bg-surface-muted" : "hover:bg-surface-muted"}`}
        onClick={onAdd}
      >
        <button
          type="button"
          className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors ${
            playing || added ? "bg-primary text-white" : "text-ink-3 hover:bg-white hover:text-ink"
          }`}
          onClick={(event) => {
            event.stopPropagation();
            preview.toggle(song.src);
          }}
          aria-label={playing ? `Dừng nghe ${song.name}` : `Nghe thử ${song.name}`}
        >
          <MorphIcon icon={playing ? PauseData : PlayData} size={12} fill="currentColor" className={playing ? undefined : "ml-0.5"} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 text-sm leading-5 text-ink">{song.name}</div>
          <div className="text-xs leading-4 text-ink-3">{song.meta}</div>
        </div>
        <button
          type="button"
          className={`h-8 shrink-0 rounded-full px-3 text-[13px] font-medium transition-colors ${
            added ? "text-ink-3" : "text-link hover:bg-primary-soft"
          }`}
          onClick={(event) => {
            event.stopPropagation();
            onAdd();
          }}
        >
          {added ? "Đã thêm" : "Thêm"}
        </button>
        {extra}
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col">
      {/* Danh sách phát */}
      <div className="shrink-0 px-4 pt-2 pb-3">
        {selected ? (
          <div className="rounded-xl border border-line p-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-accent"
                onClick={() => preview.toggle(selected.src)}
                title={preview.playing === selected.src ? "Tạm dừng" : "Nghe thử"}
              >
                <MorphIcon
                  icon={preview.playing === selected.src ? PauseData : PlayData}
                  size={16}
                  fill="currentColor"
                  className={preview.playing === selected.src ? undefined : "ml-0.5"}
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-ink-3">
                  Danh sách phát · {tracks.length}/{LED_TRACK_LIMIT} bài
                </div>
                <div className="truncate text-sm font-medium text-ink">{selected.name}</div>
                <div className="truncate text-xs text-ink-3">
                  {selected.artist ? `${selected.artist} · ` : ""}
                  {selectedLoaded ? `${formatTime(preview.time.current)} / ${formatTime(preview.time.duration)}` : "0:00"}
                </div>
              </div>
            </div>

            <Slider
              value={selectedLoaded ? preview.time.current : 0}
              min={0}
              max={(selectedLoaded && preview.time.duration) || 100}
              disabled={!selectedLoaded}
              onChange={preview.seek}
              tooltip={{ formatter: (value) => formatTime(value || 0) }}
              className="mx-1! mt-3! mb-0!"
            />
            <div className="mt-2 flex items-center gap-1 px-1">
              <Volume2 size={15} className="mr-1 shrink-0 text-ink-3" />
              <Slider
                value={current.volume}
                onChange={(volume) => patch({ volume })}
                className="my-1! flex-1"
                tooltip={{ formatter: (value) => `${value}%` }}
              />
              <button
                type="button"
                className={`${smallButton} ${current.repeat === "one" ? "bg-primary-soft text-link" : ""}`}
                onClick={() => patch({ repeat: current.repeat === "one" ? "all" : "one" })}
                title={current.repeat === "one" ? "Lặp lại một bài" : "Lặp lại cả danh sách"}
                aria-pressed={current.repeat === "one"}
              >
                {current.repeat === "one" ? <Repeat1 size={15} /> : <Repeat size={15} />}
              </button>
              <button
                type="button"
                className={`${smallButton} ${current.shuffle ? "bg-primary-soft text-link" : ""}`}
                onClick={() => patch({ shuffle: !current.shuffle })}
                title={current.shuffle ? "Đang phát ngẫu nhiên" : "Phát theo thứ tự"}
                aria-pressed={current.shuffle}
              >
                <Shuffle size={15} />
              </button>
            </div>

            <ol className="m-0 mt-2 max-h-52 list-none overflow-y-auto border-t border-line p-0 pt-2">
              {tracks.map((track, index) => {
                const active = track.id === selected.id;
                // Nút lên / xuống chỉ hiện ở bài đang chọn hoặc khi rê chuột / focus, để tên bài đủ chỗ
                const reorder = active ? "" : "hidden group-hover:grid group-focus-within:grid";
                return (
                  <li
                    key={track.id}
                    className={`group flex cursor-pointer items-center gap-2 rounded-lg py-1 pr-1 pl-2 transition-colors ${
                      active ? "bg-surface-muted" : "hover:bg-surface-muted"
                    }`}
                    onClick={() => setSelectedId(track.id)}
                  >
                    <span className={`w-4 shrink-0 text-xs tabular-nums ${active ? "text-link" : "text-ink-4"}`}>{index + 1}</span>
                    <span className={`min-w-0 flex-1 truncate text-[13px] ${active ? "font-medium text-ink" : "text-ink-2"}`}>{track.name}</span>
                    <button
                      type="button"
                      className={`${smallButton} ${reorder}`}
                      disabled={index === 0}
                      onClick={(event) => {
                        event.stopPropagation();
                        move(index, -1);
                      }}
                      aria-label="Đưa lên trên"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      className={`${smallButton} ${reorder}`}
                      disabled={index === tracks.length - 1}
                      onClick={(event) => {
                        event.stopPropagation();
                        move(index, 1);
                      }}
                      aria-label="Đưa xuống dưới"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      className={smallButton}
                      onClick={(event) => {
                        event.stopPropagation();
                        remove(track);
                      }}
                      aria-label={`Bỏ ${track.name} khỏi danh sách`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-line p-3 text-[13px] leading-4.75 text-ink-3">
            <Music size={20} className="shrink-0" />
            <div>
              <div className="text-ink-2">Chưa có nhạc</div>
              {kind === "video"
                ? "Thêm bài từ thư viện hoặc nhạc của bạn để ghép vào video khi tải về."
                : "Thêm bài từ thư viện hoặc nhạc của bạn, các bài phát lần lượt khi trình chiếu."}
            </div>
          </div>
        )}
        <p className="m-0 mt-2 text-xs leading-4 text-ink-3">{kind === "video"
            ? "Khi tải video, bạn chọn được đoạn nhạc bắt đầu và độ dài video."
            : "Khi trình chiếu, bấm vào màn hình để bật nhạc. Phím M tắt tiếng, phím N chuyển bài."}</p>
      </div>

      <PanelTabs
        tabs={[
          { key: "library" as MusicSubTab, label: "Thư viện nhạc" },
          { key: "mymusic" as MusicSubTab, label: "Nhạc của tôi" },
        ]}
        active={subTab}
        onChange={setSubTab}
      />

      {/* Thư viện nhạc */}
      {subTab === "library" && (
        <>
          <div className="flex shrink-0 flex-col gap-2.5 px-4 pt-3 pb-2">
            <SearchBox value={query} onChange={setQuery} placeholder="Tìm bài hát" />
            <ChipRow>
              {FILTERS.map((item) => (
                <Chip key={item.key} active={filter === item.key} onClick={() => setFilter(item.key)}>
                  {item.label}
                </Chip>
              ))}
            </ChipRow>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-6">
            {library.length > 0 ? (
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                {library.map((song) =>
                  renderSongRow({ key: String(song.id), name: song.name, meta: song.duration, src: song.src! }, () =>
                    add({ name: song.name, artist: song.artist, src: song.src! }),
                  ),
                )}
              </ul>
            ) : (
              <p className="py-12 text-center text-[13px] text-ink-3">Không tìm thấy bài hát</p>
            )}
          </div>
        </>
      )}

      {/* Nhạc của tôi */}
      {subTab === "mymusic" && (
        <div className="flex-1 overflow-y-auto pb-6">
          <div className="px-4 pt-3 pb-3">
            <Upload.Dragger
              accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav"
              showUploadList={false}
              disabled={uploading}
              beforeUpload={(file) => {
                void upload(file);
                return false;
              }}
              className="block [&_.ant-upload-btn]:px-4! [&_.ant-upload-btn]:py-3! [&_.ant-upload-drag]:rounded-[10px]! [&_.ant-upload-drag]:border-line-strong! [&_.ant-upload-drag]:bg-surface-subtle!"
            >
              <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink">
                <UploadIcon size={16} />
                {uploading ? "Đang tải lên…" : "Tải nhạc lên"}
              </div>
              <div className="mt-0.5 text-xs text-ink-3">MP3, WAV, OGG, M4A · tối đa {MAX_AUDIO_MB}MB</div>
            </Upload.Dragger>
          </div>

          {myMusic.length > 0 ? (
            <div className="px-2">
              <div className="px-2">
                <SectionTitle title={`Nhạc đã tải lên (${myMusic.length})`} />
              </div>
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                {myMusic.map((song) =>
                  renderSongRow(
                    { key: song.id, name: song.name, meta: song.artist ?? "Nhạc của tôi", src: song.src },
                    () => add({ name: song.name, artist: song.artist, src: song.src }),
                    <button
                      type="button"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-4 transition-colors hover:bg-white hover:text-ink"
                      onClick={(event) => {
                        event.stopPropagation();
                        if (preview.playing === song.src) preview.stop();
                        setUploads((prev) => prev.filter((item) => item.src !== song.src));
                        setTracks(tracks.filter((item) => item.src !== song.src));
                      }}
                      title="Xoá"
                    >
                      <Trash2 size={15} />
                    </button>,
                  ),
                )}
              </ul>
            </div>
          ) : (
            <p className="px-4 py-10 text-center text-[13px] text-ink-3">Chưa có nhạc nào. Tải lên nhạc của bạn để sử dụng.</p>
          )}
        </div>
      )}
    </div>
  );
};
