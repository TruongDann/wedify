"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { fetchLedDisplay, type LedScreen } from "./led";
import { LedSlides } from "./LedSlides";
import { LedMusicPlayer } from "./LedMusicPlayer";

/** Hỏi lại nội dung định kỳ: chủ thiệp sửa ở dashboard thì màn đang chiếu tự cập nhật. */
const REFRESH_MS = 20_000;
/** Không động chuột trong khoảng này thì ẩn nút và con trỏ. */
const IDLE_MS = 2_500;

type WakeLock = { release: () => Promise<void> };

export function LedDisplay({ id }: { id: string }) {
  const [screen, setScreen] = useState<LedScreen | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [idle, setIdle] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const idleTimer = useRef<number | undefined>(undefined);

  // Tải lần đầu + hỏi lại định kỳ; lỗi mạng tạm thời thì giữ hình đang chiếu
  useEffect(() => {
    let cancelled = false;
    let version = "";
    const load = async () => {
      try {
        const next = await fetchLedDisplay(id);
        if (cancelled) return;
        setError(null);
        if (next.updatedAt !== version) {
          version = next.updatedAt;
          setScreen(next);
          document.title = `${next.title} – Wedify`;
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Không tải được màn hình");
      }
    };
    void load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [id]);

  // Giữ màn hình sáng khi đang chiếu (trình duyệt hỗ trợ Wake Lock)
  useEffect(() => {
    let lock: WakeLock | null = null;
    const request = async () => {
      try {
        const wakeLock = (navigator as Navigator & { wakeLock?: { request: (type: "screen") => Promise<WakeLock> } }).wakeLock;
        lock = (await wakeLock?.request("screen")) ?? null;
      } catch {
        lock = null;
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, []);

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "f" || event.key === "F") toggleFullscreen();
      wake();
    };
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onChange);
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE_MS);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onChange);
      window.clearTimeout(idleTimer.current);
    };
  }, [toggleFullscreen, wake]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black"
      style={{ cursor: idle ? "none" : "default", containerType: "size" }}
      onMouseMove={wake}
      onTouchStart={wake}
      onDoubleClick={toggleFullscreen}
    >
      {screen ? (
        <LedSlides screen={screen} keys style={{ width: `min(100cqw, ${(screen.width / screen.height) * 100}cqh)` }} />
      ) : (
        <p className="m-0 px-6 text-center text-sm text-white/70">{error ?? "Đang tải màn hình…"}</p>
      )}

      {screen && <LedMusicPlayer music={screen.content.music} idle={idle} />}

      {screen && error && (
        <p className="absolute bottom-4 left-1/2 m-0 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-xs text-white/80">
          {error}
        </p>
      )}

      <div
        className={`absolute top-4 right-4 flex items-center gap-2 transition-opacity duration-300 ${
          idle ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <span className="hidden rounded-full bg-black/55 px-3 py-1.5 text-xs text-white/80 sm:inline">
          Nhấn F hoặc nhấp đúp để {fullscreen ? "thoát" : "chiếu"} toàn màn hình
        </span>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
          title={fullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
          className="grid size-10 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
        >
          {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
    </div>
  );
}
