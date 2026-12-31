"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Music,
  Trash2,
  Upload as UploadIcon,
  Volume2,
} from "lucide-react";
import { Pause as PauseData, Play as PlayData } from "lucide";
import { MorphIcon } from "@/features/editor/shared/MorphIcon";
import { useAudioPreview } from "@/features/editor/shared/useAudioPreview";
import { DEFAULT_MUSIC_VOLUME } from "@/features/card/utils/musicTrim";
import { App, Upload, Slider } from "antd";
import { MUSIC_FILTERS, formatDuration, searchMusic, useMusicLibrary, type MusicFilter } from "@/features/music/library";
import { MusicLibraryNotice } from "@/features/music/MusicLibraryNotice";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { userAuth } from "@/lib/auth";
import { createLocalMusic, withUploadedMedia } from "@/lib/embeddedMedia";
import { AUDIO_ACCEPT, MAX_AUDIO_MB, audioDuration, audioFileError, uploadAudio } from "@/lib/upload";
import { Chip, ChipRow, PanelTabs, SearchBox, SectionTitle } from "./ui";

type MusicSubTab = "library" | "mymusic";

interface UploadedMusic {
  id: string;
  name: string;
  src: string;
  duration: string;
}

export const MusicTab: React.FC = () => {
  const { message } = App.useApp();
  const { canvasSettings, setCanvasSettings } = useEditorStore();
  const [musicSubTab, setMusicSubTab] = useState<MusicSubTab>("library");
  const [musicFilter, setMusicFilter] = useState<MusicFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadedMusic, setUploadedMusic] = useState<UploadedMusic[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);

  const library = useMusicLibrary();

  const currentMusic = canvasSettings.backgroundMusic;

  // Âm lượng lưu theo thiệp; đang kéo thì giữ tạm, thả ra mới ghi (và ghi lịch sử hoàn tác)
  const [dragVolume, setDragVolume] = useState<number | null>(null);
  const volume = dragVolume ?? currentMusic?.volume ?? DEFAULT_MUSIC_VOLUME;

  const preview = useAudioPreview(volume);
  const currentSrc = currentMusic?.src;
  const isPlaying = !!currentSrc && preview.playing === currentSrc;
  const isLoaded = !!currentSrc && preview.loadedSrc === currentSrc;
  const currentTime = isLoaded ? preview.time.current : 0;

  // Nút nhạc trên khung vẽ xoay khi đang nghe bài của thiệp
  useEffect(() => {
    if (useEditorStore.getState().canvasSettings.isMusicPlaying !== isPlaying) setCanvasSettings({ isMusicPlaying: isPlaying });
  }, [isPlaying, setCanvasSettings]);
  useEffect(
    () => () => {
      if (useEditorStore.getState().canvasSettings.isMusicPlaying) setCanvasSettings({ isMusicPlaying: false });
    },
    [setCanvasSettings],
  );

  const filteredMusic = searchMusic(library.tracks, musicFilter, searchQuery);

  const handleSelectMusic = (song: {
    name: string;
    artist: string;
    duration: string;
    src?: string;
  }) => {
    setCanvasSettings({
      backgroundMusic: {
        name: song.name,
        artist: song.artist,
        duration: song.duration,
        src: song.src,
        icon: currentMusic?.icon || "music",
        iconColor: currentMusic?.iconColor || "#000000",
        volume: currentMusic?.volume,
        autoPlay: currentMusic?.autoPlay,
      },
    });
  };

  const handleRemoveMusic = () => {
    preview.stop();
    setCanvasSettings({ backgroundMusic: null });
  };

  const handleMusicUpload = async (file: File) => {
    const invalid = audioFileError(file);
    if (invalid) {
      message.error(invalid);
      return;
    }

    setUploadingCount((count) => count + 1);
    try {
      // Chưa đăng nhập thì giữ file trong trình duyệt, lúc lưu thiệp mới tải lên
      const localSrc = createLocalMusic(file);
      const [src, length] = await Promise.all([
        userAuth.isLoggedIn() ? uploadAudio(file) : localSrc,
        audioDuration(localSrc),
      ]);
      setUploadedMusic((prev) => [
        {
          id: src,
          name: file.name.replace(/\.[^/.]+$/, "") || "Bài hát",
          src,
          duration: length === null ? "--:--" : formatDuration(length),
        },
        ...prev,
      ]);
    } catch (error) {
      message.error(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Mất kết nối khi tải nhạc lên. Hãy thử lại.",
      );
    } finally {
      setUploadingCount((count) => count - 1);
    }
  };

  // Nhạc của tôi: bài vừa tải lên, và bài đang dùng nếu không phải nhạc thư viện (thiệp mở lại)
  const myMusic: UploadedMusic[] =
    currentMusic?.src &&
    library.status !== "loading" &&
    !library.tracks.some((song) => song.src === currentMusic.src) &&
    !uploadedMusic.some((song) => withUploadedMedia(song.src) === currentMusic.src || song.src === currentMusic.src)
      ? [
          { id: currentMusic.src, name: currentMusic.name, src: currentMusic.src, duration: currentMusic.duration },
          ...uploadedMusic,
        ]
      : uploadedMusic;

  const renderSongRow = (
    song: { key: string; name: string; meta: string; src?: string },
    onUse: () => void,
    extra?: React.ReactNode,
  ) => {
    const isCurrent = song.src ? withUploadedMedia(song.src) === currentSrc || song.src === currentSrc : currentMusic?.name === song.name;
    const playing = !!song.src && preview.playing === song.src;
    return (
      <li
        key={song.key}
        className={`flex items-center gap-3 p-2 rounded-xl transition-colors cursor-pointer ${
          isCurrent ? "bg-surface-muted" : "hover:bg-surface-muted"
        }`}
        onClick={onUse}
      >
        <button
          type="button"
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            playing || isCurrent ? "bg-primary text-white" : "text-ink-3 hover:bg-white hover:text-ink"
          }`}
          disabled={!song.src}
          onClick={(e) => {
            e.stopPropagation();
            if (song.src) preview.toggle(song.src);
          }}
          aria-label={playing ? `Dừng nghe ${song.name}` : `Nghe thử ${song.name}`}
        >
          <MorphIcon icon={playing ? PauseData : PlayData} size={12} fill="currentColor" className={playing ? undefined : "ml-0.5"} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-sm leading-5 text-ink line-clamp-2">
            {song.name}
          </div>
          <div className="text-xs leading-4 text-ink-3">{song.meta}</div>
        </div>
        <button
          type="button"
          className={`h-8 px-3 rounded-full text-[13px] font-medium shrink-0 transition-colors ${
            isCurrent ? "text-ink-3" : "text-link hover:bg-[#EEF4FD]"
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onUse();
          }}
        >
          {isCurrent ? "Đang dùng" : "Dùng"}
        </button>
        {extra}
      </li>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Nhạc đang dùng */}
      <div className="px-4 pt-2 pb-3 shrink-0">
        {currentMusic ? (
          <div className="rounded-xl border border-line p-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  currentMusic.src
                    ? "bg-primary text-white hover:bg-accent"
                    : "bg-surface-muted text-ink-4 cursor-not-allowed"
                }`}
                onClick={() => currentSrc && preview.toggle(currentSrc)}
                disabled={!currentMusic.src}
                title={
                  currentMusic.src
                    ? isPlaying
                      ? "Tạm dừng"
                      : "Phát"
                    : "Không có file nhạc"
                }
              >
                <MorphIcon
                  icon={isPlaying ? PauseData : PlayData}
                  size={16}
                  fill="currentColor"
                  className={isPlaying ? undefined : "ml-0.5"}
                />
              </button>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-ink-3">Nhạc nền đang dùng</div>
                <div className="text-sm font-medium text-ink truncate">
                  {currentMusic.name}
                </div>
                <div className="text-xs text-ink-3 truncate">
                  {currentMusic.src
                    ? `${formatDuration(currentTime)} / ${isLoaded && preview.time.duration ? formatDuration(preview.time.duration) : currentMusic.duration}`
                    : currentMusic.duration}
                </div>
              </div>
              <button
                type="button"
                className="w-7 h-7 rounded-full flex items-center justify-center text-ink-3 hover:bg-surface-muted hover:text-ink"
                onClick={handleRemoveMusic}
                title="Bỏ nhạc nền"
              >
                <X size={15} />
              </button>
            </div>

            {currentMusic.src && (
              <Slider
                value={currentTime}
                min={0}
                max={(isLoaded && preview.time.duration) || 100}
                disabled={!isLoaded}
                onChange={preview.seek}
                tooltip={{ formatter: (val) => formatDuration(val || 0) }}
                className="mt-3! mb-0! mx-1!"
              />
            )}
            <div className="flex items-center gap-2 mt-2 px-1">
              <Volume2 size={15} className="text-ink-3 shrink-0" />
              <Slider
                value={volume}
                onChange={setDragVolume}
                onChangeComplete={(val) => {
                  setDragVolume(null);
                  setCanvasSettings({ backgroundMusic: { ...currentMusic, volume: val } });
                }}
                ariaLabelForHandle="Âm lượng nhạc nền"
                className="flex-1 my-1!"
                tooltip={{ formatter: (val) => `${val}%` }}
              />
            </div>
            <p className="px-1 text-xs leading-4 text-ink-3">Mức nhạc khách nghe trên thiệp. Trên iPhone, nhạc theo âm lượng của máy.</p>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-line p-3 text-[13px] leading-[19px] text-ink-3">
            <Music size={20} className="shrink-0" />
            <div>
              <div className="text-ink-2">Chưa có nhạc nền</div>
              Chọn một bài trong thư viện hoặc nhạc của bạn.
            </div>
          </div>
        )}
      </div>

      <PanelTabs
        tabs={[
          { key: "library" as MusicSubTab, label: "Thư viện nhạc" },
          { key: "mymusic" as MusicSubTab, label: "Nhạc của tôi" },
        ]}
        active={musicSubTab}
        onChange={setMusicSubTab}
      />

      {/* Thư viện nhạc */}
      {musicSubTab === "library" && (
        <>
          <div className="px-4 pt-3 pb-2 flex flex-col gap-2.5 shrink-0">
            <SearchBox
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm bài hát"
            />
            <ChipRow>
              {MUSIC_FILTERS.map((filter) => (
                <Chip
                  key={filter.key}
                  active={musicFilter === filter.key}
                  onClick={() => setMusicFilter(filter.key)}
                >
                  {filter.label}
                </Chip>
              ))}
            </ChipRow>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-6">
            {filteredMusic.length > 0 ? (
              <ul className="flex flex-col gap-0.5">
                {filteredMusic.map((song) =>
                  renderSongRow(
                    {
                      key: song.id,
                      name: song.name,
                      meta: `${song.artist} · ${formatDuration(song.duration)}`,
                      src: song.src,
                    },
                    () => handleSelectMusic({ ...song, duration: formatDuration(song.duration) }),
                  ),
                )}
              </ul>
            ) : (
              <MusicLibraryNotice library={library} onUploadOwn={() => setMusicSubTab("mymusic")} />
            )}
          </div>
        </>
      )}

      {/* Nhạc của tôi */}
      {musicSubTab === "mymusic" && (
        <div className="flex-1 overflow-y-auto pb-6">
          <div className="px-4 pt-3 pb-3">
            <Upload.Dragger
              accept={AUDIO_ACCEPT}
              multiple
              showUploadList={false}
              beforeUpload={(file) => {
                void handleMusicUpload(file);
                return false;
              }}
              className="block [&_.ant-upload-drag]:rounded-[10px]! [&_.ant-upload-drag]:border-line-strong! [&_.ant-upload-drag]:bg-surface-subtle! [&_.ant-upload-btn]:py-3! [&_.ant-upload-btn]:px-4!"
            >
              <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink">
                <UploadIcon size={16} />
                {uploadingCount > 0 ? "Đang tải lên…" : "Tải nhạc lên"}
              </div>
              <div className="text-xs text-ink-3 mt-0.5">
                MP3, WAV, OGG, M4A · tối đa {MAX_AUDIO_MB}MB
              </div>
            </Upload.Dragger>
            <p className="mt-2 text-xs leading-4 text-ink-3">
              Hãy dùng bài bạn có quyền sử dụng. Bạn chịu trách nhiệm bản quyền với bài tự tải lên.
            </p>
          </div>

          {myMusic.length > 0 ? (
            <div className="px-2">
              <div className="px-2">
                <SectionTitle
                  title={`Nhạc đã tải lên (${myMusic.length})`}
                />
              </div>
              <ul className="flex flex-col gap-0.5">
                {myMusic.map((song) =>
                  renderSongRow(
                    { key: song.id, name: song.name, meta: song.duration, src: song.src },
                    () =>
                      handleSelectMusic({
                        name: song.name,
                        artist: "Nhạc của tôi",
                        duration: song.duration,
                        src: withUploadedMedia(song.src),
                      }),
                    <button
                      type="button"
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-ink-4 hover:text-red-600 hover:bg-red-50 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedMusic((prev) =>
                          prev.filter((m) => m.id !== song.id),
                        );
                        if (currentMusic?.name === song.name) {
                          setCanvasSettings({ backgroundMusic: null });
                        }
                      }}
                      title="Xóa"
                    >
                      <Trash2 size={15} />
                    </button>,
                  ),
                )}
              </ul>
            </div>
          ) : (
            <p className="px-4 py-10 text-center text-[13px] text-ink-3">
              Chưa có nhạc nào. Tải lên nhạc của bạn để sử dụng.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
