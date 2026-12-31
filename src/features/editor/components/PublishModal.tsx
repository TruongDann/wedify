"use client";

import React, { useState } from "react";
import { App, Input, Modal } from "antd";
import { useRouter } from "next/navigation";
import { userAuth } from "@/lib/auth";
import { uploadEmbeddedMedia, withUploadedMedia } from "@/lib/embeddedMedia";
import { useEditorStore } from "@/features/editor/store/editorStore";
import type { SavedContent } from "@/features/editor/hooks/useDraftAutosave";
import type { InvitationProfile } from "@/types/editor";

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  initialTitle: string;
  /** Id thiệp đang sửa (mở bằng /editor?id=...); trống = tạo thiệp mới. */
  invitationId: string | null;
  /** Hồ sơ thiệp đã có (tên, quà mừng, ảnh mở thiệp...) — giữ nguyên khi lưu từ editor. */
  existingProfile: InvitationProfile | null;
  initialEventDate?: string;
  /** `content`: nội dung thiệp như máy chủ vừa lưu; `details`: tên và ngày vừa lưu, để lần mở hộp sau không quay về giá trị cũ */
  onSaved: (id: string, content: SavedContent, details: { title: string; eventDate: string }) => void;
}

const tomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
};

/** Lưu thiệp đang thiết kế vào tài khoản (API Wedify) và công bố link cho khách. */
export const PublishModal: React.FC<PublishModalProps> = ({ open, onClose, initialTitle, invitationId, existingProfile, initialEventDate, onSaved }) => {
  const { message } = App.useApp();
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [eventDate, setEventDate] = useState(initialEventDate || tomorrow());
  const [busy, setBusy] = useState<"draft" | "publish" | null>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);

  // Mỗi lần mở hộp (hoặc dữ liệu thiệp đổi khi đang mở): nạp lại tên và ngày ngay khi render
  const syncKey = { open, initialTitle, initialEventDate, existingProfile };
  const [prevSync, setPrevSync] = useState({ ...syncKey, open: false });
  if (
    prevSync.open !== open ||
    prevSync.initialTitle !== initialTitle ||
    prevSync.initialEventDate !== initialEventDate ||
    prevSync.existingProfile !== existingProfile
  ) {
    setPrevSync(syncKey);
    if (open) {
      setTitle(initialTitle);
      setEventDate(initialEventDate || existingProfile?.weddingDate || tomorrow());
    }
  }

  const music = useEditorStore((state) => state.canvasSettings.backgroundMusic);

  const save = async (publish: boolean) => {
    if (!title.trim()) return message.warning("Vui lòng nhập tên thiệp");
    if (!eventDate) return message.warning("Vui lòng chọn ngày tổ chức");
    if (!userAuth.isLoggedIn()) {
      router.push(`/login?next=${encodeURIComponent("/editor" + (invitationId ? `?id=${invitationId}` : ""))}`);
      return;
    }

    const { elements, canvasSettings } = useEditorStore.getState();
    if (!elements.length) return message.warning("Thiệp chưa có nội dung nào");

    // Giữ chiều cao trang chủ thiệp đã đặt, chỉ nới khi có phần tử nằm quá mép dưới
    const pageHeight = Math.ceil(elements.reduce((max, el) => Math.max(max, el.position.y + el.size.height), Number(canvasSettings.height) || 0));
    const buildPayload = () => ({
      title: title.trim(),
      eventDate: new Date(`${eventDate}T12:00:00`).toISOString(),
      location: existingProfile?.location || "Chưa cập nhật",
      // Thiệp đã chỉnh tay trong editor thì không còn "dựng tự động" từ form nữa
      profileJson: { ...(existingProfile ?? {}), weddingDate: eventDate, ...(existingProfile?.guided ? { guided: false } : {}) },
      contentJson: withUploadedMedia({ canvasSettings: { ...canvasSettings, width: canvasSettings.width || 600, height: pageHeight }, elements }),
    });

    setBusy(publish ? "publish" : "draft");
    try {
      await uploadEmbeddedMedia({ elements, canvasSettings }, (done, total) => setUploading({ done, total }));
      // Thiệp đang mở cũng chuyển sang dùng link (kể cả phần vừa sửa trong lúc tải)
      const current = useEditorStore.getState();
      useEditorStore.setState({
        elements: withUploadedMedia(current.elements),
        canvasSettings: withUploadedMedia(current.canvasSettings),
      });

      const payload = buildPayload();
      let id = invitationId;
      let slug: string | undefined;
      let savedContent: SavedContent;
      if (id) {
        const updated = await userAuth.apiFetch<{ slug?: string; contentJson?: SavedContent }>(`/invitations/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
        slug = updated.slug;
        savedContent = updated.contentJson;
      } else {
        const created = await userAuth.apiFetch<{ id: string; slug?: string; contentJson?: SavedContent }>("/invitations", { method: "POST", body: JSON.stringify(payload) });
        id = created.id;
        slug = created.slug;
        savedContent = created.contentJson;
      }
      onSaved(id, savedContent, { title: payload.title, eventDate: payload.profileJson.weddingDate });

      if (publish) {
        const published = await userAuth.apiFetch<{ slug?: string }>(`/invitations/${id}/publish`, { method: "POST" });
        slug = published.slug ?? slug;
        message.success("Thiệp đã được xuất bản!");
        if (slug) window.open(`/invitation/${slug}`, "_blank", "noopener,noreferrer");
        router.push("/dashboard/invitations");
      } else {
        message.success("Đã lưu thiệp vào tài khoản");
        onClose();
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Không thể lưu thiệp");
    } finally {
      setBusy(null);
      setUploading(null);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Xuất bản thiệp"
      centered
      okText="Xuất bản"
      cancelText="Huỷ"
      okButtonProps={{ loading: busy === "publish", disabled: busy === "draft" }}
      onOk={() => save(true)}
      footer={(_, { OkBtn, CancelBtn }) => (
        <>
          <CancelBtn />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => save(false)}
            className="ml-2 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-700 hover:border-primary disabled:opacity-60"
          >
            {busy === "draft" ? "Đang lưu…" : "Chỉ lưu"}
          </button>
          <span className="ml-2"><OkBtn /></span>
        </>
      )}
    >
      <div className="flex flex-col gap-4 py-2">
        <label className="block text-sm">
          <span className="mb-1 block text-gray-500">Tên thiệp</span>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-gray-500">Ngày tổ chức</span>
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-pink-400" />
        </label>
        <p className="text-xs text-gray-400">“Chỉ lưu” giữ thiệp ở dạng nháp trong tài khoản; “Xuất bản” tạo link cho khách mở.</p>
        {music && !music.src && (
          <p className="m-0 text-[13px] text-ink-2">
            Bài “{music.name}” không còn file nhạc nên khách sẽ không nghe được. Tải lại bài này ở tab Âm nhạc, mục Nhạc của tôi.
          </p>
        )}
        {uploading && (
          <p role="status" className="m-0 text-[13px] text-ink-2">
            Đang tải tệp lên: {uploading.done}/{uploading.total}
          </p>
        )}
      </div>
    </Modal>
  );
};
