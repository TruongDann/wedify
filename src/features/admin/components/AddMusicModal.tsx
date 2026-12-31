"use client";

import React, { useState } from "react";
import { App, Button, Form, Input, Modal, Select, Typography, Upload } from "antd";
import { CircleCheck, Trash2, Upload as UploadIcon } from "lucide-react";
import { errorText } from "@/features/dashboard/api";
import { formatDuration, MUSIC_CATEGORIES, MUSIC_CATEGORY, type MusicCategory } from "@/features/music/library";
import { AUDIO_ACCEPT, audioDuration, audioFileError, MAX_AUDIO_MB, uploadLibraryAudio } from "@/lib/upload";
import { send } from "../api";

interface PendingTrack {
  key: string;
  file: File;
  name: string;
  artist: string;
  duration: number;
  state: "waiting" | "saving" | "done";
  error?: string;
}

/** "Tên bài - Ca sĩ.mp3" → tên bài và ca sĩ, sửa lại được trước khi lưu */
const fromFileName = (fileName: string) => {
  const [name, ...rest] = fileName.replace(/\.[^.]+$/, "").replace(/_/g, " ").split(/\s+[-–]\s+/);
  return { name: name.trim().slice(0, 120), artist: rest.join(" - ").trim().slice(0, 120) };
};

export const categoryOptions = MUSIC_CATEGORIES.map((value) => ({ value, label: MUSIC_CATEGORY[value] }));

/** Thêm nhiều bài một lượt: chọn file, sửa tên và ca sĩ từng bài, chung một nhóm và một ghi chú quyền sử dụng */
export const AddMusicModal: React.FC<{ onClose: () => void; onSaved: () => void }> = ({ onClose, onSaved }) => {
  const { message } = App.useApp();
  const [tracks, setTracks] = useState<PendingTrack[]>([]);
  const [saving, setSaving] = useState(false);

  const patch = (key: string, changes: Partial<PendingTrack>) =>
    setTracks((prev) => prev.map((track) => (track.key === key ? { ...track, ...changes } : track)));

  const addFile = async (file: File) => {
    const invalid = audioFileError(file);
    if (invalid) {
      message.error(`${file.name}: ${invalid}`);
      return;
    }
    const url = URL.createObjectURL(file);
    const duration = await audioDuration(url);
    URL.revokeObjectURL(url);
    if (!duration) {
      message.error(`${file.name}: không đọc được file nhạc này`);
      return;
    }
    setTracks((prev) => [
      ...prev,
      { key: crypto.randomUUID(), file, ...fromFileName(file.name), duration: Math.max(1, Math.round(duration)), state: "waiting" },
    ]);
  };

  const save = async ({ category, license }: { category: MusicCategory; license: string }) => {
    const waiting = tracks.filter((track) => track.state !== "done");
    if (!waiting.length) {
      message.warning("Hãy chọn ít nhất một file nhạc");
      return;
    }
    const incomplete = waiting.filter((track) => !track.name.trim() || !track.artist.trim());
    if (incomplete.length) {
      incomplete.forEach((track) => patch(track.key, { error: "Hãy nhập đủ tên bài và ca sĩ" }));
      return;
    }

    setSaving(true);
    let saved = 0;
    // Lần lượt từng bài: file nặng, và bài nào lỗi thì chỉ bài đó phải làm lại
    for (const track of waiting) {
      patch(track.key, { state: "saving", error: undefined });
      try {
        const file = await uploadLibraryAudio(track.file);
        await send("POST", "/admin/music", { name: track.name, artist: track.artist, duration: track.duration, category, license, file });
        patch(track.key, { state: "done" });
        saved += 1;
      } catch (err) {
        patch(track.key, { state: "waiting", error: errorText(err, "Chưa lưu được, hãy thử lại") });
      }
    }
    setSaving(false);
    if (saved) onSaved();
    if (saved === waiting.length) {
      message.success(`Đã thêm ${saved} bài`);
      onClose();
    } else {
      message.error(`${waiting.length - saved} bài chưa lưu được, xem lý do ở từng bài`);
    }
  };

  return (
    <Modal title="Thêm nhạc" open width={640} onCancel={onClose} closable={!saving} maskClosable={false} keyboard={!saving} footer={null}>
      <Form layout="vertical" requiredMark={false} disabled={saving} className="mt-4" initialValues={{ category: "VPOP" }} onFinish={save}>
        <Upload.Dragger
          accept={AUDIO_ACCEPT}
          multiple
          showUploadList={false}
          beforeUpload={(file) => {
            void addFile(file);
            return false;
          }}
        >
          <span className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink">
            <UploadIcon size={16} />
            Chọn file nhạc
          </span>
          <span className="mt-1 block text-[13px] text-ink-3">
            MP3, M4A, OGG, WAV · tối đa {MAX_AUDIO_MB}MB mỗi bài. Đặt tên file “Tên bài - Ca sĩ” để tự điền.
          </span>
        </Upload.Dragger>

        {tracks.length > 0 && (
          <ul className="m-0 mt-4 flex max-h-72 list-none flex-col gap-3 overflow-y-auto p-0">
            {tracks.map((track) => (
              <li key={track.key}>
                <div className="flex items-center gap-2">
                  <Input
                    aria-label="Tên bài"
                    placeholder="Tên bài"
                    maxLength={120}
                    value={track.name}
                    disabled={saving || track.state === "done"}
                    status={track.error && !track.name.trim() ? "error" : undefined}
                    onChange={(event) => patch(track.key, { name: event.target.value, error: undefined })}
                  />
                  <Input
                    aria-label="Ca sĩ hoặc tác giả"
                    placeholder="Ca sĩ hoặc tác giả"
                    maxLength={120}
                    value={track.artist}
                    disabled={saving || track.state === "done"}
                    status={track.error && !track.artist.trim() ? "error" : undefined}
                    onChange={(event) => patch(track.key, { artist: event.target.value, error: undefined })}
                  />
                  <span className="w-10 shrink-0 text-right text-[13px] text-ink-3 tabular-nums">{formatDuration(track.duration)}</span>
                  {track.state === "done" ? (
                    <Typography.Text type="success" className="grid! size-8 shrink-0 place-items-center" title="Đã lưu">
                      <CircleCheck size={16} />
                    </Typography.Text>
                  ) : (
                    <Button
                      type="text"
                      shape="circle"
                      className="shrink-0"
                      loading={track.state === "saving"}
                      aria-label={`Bỏ ${track.name || "bài này"}`}
                      icon={<Trash2 size={15} />}
                      onClick={() => setTracks((prev) => prev.filter((item) => item.key !== track.key))}
                    />
                  )}
                </div>
                {track.error && <Typography.Text type="danger" className="mt-1 block! text-xs!">{track.error}</Typography.Text>}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 grid grid-cols-1 gap-x-4 sm:grid-cols-[180px_1fr]">
          <Form.Item label="Nhóm" name="category">
            <Select<MusicCategory> options={categoryOptions} />
          </Form.Item>
          <Form.Item
            label="Quyền sử dụng"
            name="license"
            extra="Ghi căn cứ được dùng các bài này, ví dụ số hợp đồng hoặc nơi mua. Chỉ quản trị viên thấy."
            rules={[{ required: true, whitespace: true, message: "Hãy ghi quyền sử dụng" }]}
          >
            <Input maxLength={300} placeholder="Hợp đồng số…, mua tại…" />
          </Form.Item>
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Huỷ</Button>
          <Button type="primary" htmlType="submit" loading={saving}>
            {tracks.length > 1 ? `Thêm ${tracks.filter((track) => track.state !== "done").length} bài` : "Thêm bài"}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
