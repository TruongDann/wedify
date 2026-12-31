import React from "react";
import type { MusicLibrary } from "./library";

/** Chỗ danh sách nhạc khi không có bài nào để hiện: đang tải, lỗi mạng, thư viện trống hoặc tìm không ra */
export const MusicLibraryNotice: React.FC<{ library: MusicLibrary; onUploadOwn: () => void }> = ({ library, onUploadOwn }) => {
  const { status, tracks, retry } = library;

  if (status === "loading") {
    return (
      <div role="status" aria-label="Đang tải thư viện nhạc" className="flex flex-col gap-0.5">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex animate-pulse items-center gap-3 p-2">
            <span className="size-8 shrink-0 rounded-full bg-surface-muted" />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="h-3 w-3/5 rounded bg-surface-muted" />
              <span className="h-2.5 w-2/5 rounded bg-surface-muted" />
            </span>
          </div>
        ))}
      </div>
    );
  }

  const [text, action, onAction] =
    status === "error"
      ? (["Chưa tải được thư viện nhạc.", "Thử lại", retry] as const)
      : tracks.length === 0
        ? (["Thư viện chưa có bài nào.", "Tải nhạc của bạn lên", onUploadOwn] as const)
        : (["Không tìm thấy bài hát.", "Tải nhạc của bạn lên", onUploadOwn] as const);

  return (
    <div className="px-2 py-12 text-center text-[13px] text-ink-3">
      <p className="m-0">{text}</p>
      <button type="button" className="mt-1 cursor-pointer font-medium text-link hover:underline" onClick={onAction}>
        {action}
      </button>
    </div>
  );
};
