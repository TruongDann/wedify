"use client";

import React, { useState } from "react";
import { App, Button, Input, Segmented, Slider } from "antd";
import { Film, Trash2, Upload as UploadIcon } from "lucide-react";
import { useEditorStore } from "@/features/editor/store/editorStore";
import type { BackgroundVideo } from "@/types/editor";
import { normalizeBackgroundVideo } from "@/features/card/utils/backgroundVideo";
import { MAX_VIDEO_MB, uploadVideo } from "@/lib/upload";
import { SectionTitle } from "./ui";

const DEFAULTS: Omit<BackgroundVideo, "src"> = { opacity: 0.8, fit: "top" };

/** Tab "Video" của mục Nền: tải lên / dán link, độ mờ, cách đặt. */
export const BackgroundVideoPanel: React.FC = () => {
  const { message } = App.useApp();
  const { canvasSettings, setCanvasSettings } = useEditorStore();
  const video = normalizeBackgroundVideo(canvasSettings.backgroundVideo);
  const [link, setLink] = useState("");
  const [uploading, setUploading] = useState(false);

  const set = (patch: Partial<BackgroundVideo>) => {
    const next = { ...DEFAULTS, ...video, ...patch } as BackgroundVideo;
    setCanvasSettings({ backgroundVideo: next.src ? next : null });
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/^video\/(mp4|webm)$/.test(file.type)) {
      message.error("Chỉ hỗ trợ video MP4 hoặc WEBM");
      return;
    }
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      message.error(`Video tối đa ${MAX_VIDEO_MB}MB. Hãy cắt ngắn hoặc nén video trước khi tải lên.`);
      return;
    }
    setUploading(true);
    try {
      set({ src: await uploadVideo(file) });
      message.success("Đã thêm video nền");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể tải video lên");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 flex flex-col gap-5">
      <p className="text-sm leading-5 text-ink-3">
        Video chạy lặp, không tiếng, nằm trên màu / ảnh nền và dưới mọi phần tử. Nên dùng video ngắn (5–15 giây),
        dưới {MAX_VIDEO_MB}MB.
      </p>

      {video ? (
        <section className="flex flex-col gap-3">
          <div className="relative rounded-[10px] overflow-hidden border border-line bg-surface-muted">
            <video src={video.src} muted loop autoPlay playsInline className="w-full aspect-video object-cover" />
            <Button
              size="small"
              danger
              icon={<Trash2 size={14} />}
              className="absolute! top-2 right-2"
              onClick={() => setCanvasSettings({ backgroundVideo: null })}
            >
              Gỡ
            </Button>
          </div>

          <div>
            <SectionTitle title="Cách đặt" />
            <Segmented
              block
              value={video.fit}
              options={[
                { label: "Đầu thiệp", value: "top" },
                { label: "Phủ cả thiệp", value: "cover" },
              ]}
              onChange={(fit) => set({ fit: fit as BackgroundVideo["fit"] })}
            />
          </div>

          <div>
            <SectionTitle title={`Độ rõ ${Math.round(video.opacity * 100)}%`} />
            <Slider min={0.1} max={1} step={0.05} value={video.opacity} onChange={(opacity) => set({ opacity })} />
          </div>
        </section>
      ) : (
        <div className="rounded-[10px] border border-dashed border-line-strong bg-surface-subtle flex flex-col items-center gap-2 py-6 text-ink-3">
          <Film size={22} />
          <span className="text-sm">Chưa có video nền</span>
        </div>
      )}

      <section className="flex flex-col gap-2">
        <label
          className={`h-9 rounded-[10px] bg-primary text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 ${
            uploading ? "opacity-60 pointer-events-none" : "cursor-pointer hover:opacity-90"
          }`}
        >
          <UploadIcon size={16} />
          {uploading ? "Đang tải video lên…" : video ? "Đổi video" : "Tải video lên"}
          <input
            type="file"
            accept="video/mp4,video/webm"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void onFile(file);
            }}
          />
        </label>
        <div className="flex gap-2">
          <Input
            placeholder="Hoặc dán link video .mp4"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <Button
            disabled={!/^https?:\/\/\S+$/i.test(link.trim())}
            onClick={() => {
              set({ src: link.trim() });
              setLink("");
            }}
          >
            Dùng
          </Button>
        </div>
      </section>
    </div>
  );
};
