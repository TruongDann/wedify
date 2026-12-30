"use client";

import { useRef, useState } from "react";
import { App, Button, Input, Modal, Slider, Tooltip } from "antd";
import Cropper, { type ReactCropperElement } from "react-cropper";
import "cropperjs/dist/cropper.css";
import {
  Crop,
  ImageOff,
  ImagePlus,
  Move,
  Pencil,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  api,
  invitationCover,
  uploadPhoto,
  type Invitation,
} from "@/features/dashboard/api";
import { Card } from "@/features/dashboard/ui";
import { defaultShareDescription } from "@/features/invitation/shareMetadata";

interface ShareFields {
  title: string;
  description: string;
  imageUrl: string;
}

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 200;

const readShare = (item: Invitation): Partial<ShareFields> => {
  const share = (item.profileJson?.share ?? {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    title: text(share.title),
    description: text(share.description),
    imageUrl: text(share.imageUrl),
  };
};

/** Thẻ "Thông tin chia sẻ": xem trước link thiệp khi gửi qua Messenger / Zalo, bấm để sửa ảnh, tên, mô tả. */
export function SharePreviewCard({
  invitation,
  onSaved,
}: {
  invitation: Invitation;
  onSaved: (next: Invitation) => void;
}) {
  const { message } = App.useApp();
  const saved = readShare(invitation);
  const fallbackImage = invitationCover(invitation);
  const shown = {
    title: saved.title || invitation.title,
    description:
      saved.description || defaultShareDescription(invitation.eventDate),
    imageUrl: saved.imageUrl || fallbackImage || "",
  };
  const host = typeof window === "undefined" ? "" : window.location.host;

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ShareFields>(shown);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const startEdit = (focus?: "title" | "description" | "image") => {
    setDraft(shown);
    setOpen(true);
    setTimeout(() => {
      if (focus === "title") titleRef.current?.focus();
      if (focus === "description") descriptionRef.current?.focus();
      if (focus === "image") fileRef.current?.click();
    }, 150);
  };

  // Ảnh chọn / kéo thả vào → mở bước căn khung 1.91:1 trước khi tải lên
  const pickImage = (file?: File) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      message.error("Hãy chọn một tệp ảnh (JPG, PNG, WebP)");
      return;
    }
    setCropSrc(URL.createObjectURL(file));
  };

  // Căn lại ảnh đang dùng: tải ảnh về dạng blob để canvas không bị chặn khi cắt
  const recrop = async () => {
    if (!draft.imageUrl) return;
    try {
      const res = await fetch(draft.imageUrl);
      if (!res.ok) throw new Error();
      setCropSrc(URL.createObjectURL(await res.blob()));
    } catch {
      message.error(
        "Không mở được ảnh này để căn lại, hãy chọn lại ảnh từ máy",
      );
    }
  };

  const closeCrop = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  const uploadCropped = async (blob: Blob) => {
    closeCrop();
    setUploading(true);
    try {
      const url = await uploadPhoto(
        new File([blob], "share-preview.jpg", { type: "image/jpeg" }),
      );
      setDraft((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      message.error(
        err instanceof Error
          ? err.message
          : "Không tải được ảnh lên, hãy thử lại",
      );
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    const title = draft.title.trim();
    if (!title) {
      message.error("Tên hiển thị không được để trống");
      return;
    }
    // Giá trị trùng mặc định thì không lưu, để sau này đổi tên / ngày tổ chức vẫn tự cập nhật
    const share = {
      title: title === invitation.title ? "" : title,
      description:
        draft.description.trim() ===
        defaultShareDescription(invitation.eventDate)
          ? ""
          : draft.description.trim(),
      imageUrl: draft.imageUrl === fallbackImage ? "" : draft.imageUrl,
    };
    setSaving(true);
    try {
      const profileJson = { ...(invitation.profileJson ?? {}), share };
      await api<Invitation>(`/invitations/${invitation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileJson }),
      });
      onSaved({ ...invitation, profileJson });
      message.success("Đã lưu thông tin chia sẻ");
      setOpen(false);
    } catch (err) {
      message.error(
        err instanceof Error ? err.message : "Không lưu được, hãy thử lại",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="Thông tin chia sẻ"
      description="Thiệp hiện như thế này khi gửi qua Messenger, Zalo. Bấm vào ảnh, tên hoặc mô tả để sửa."
      action={
        <Button
          size="small"
          shape="round"
          icon={<Pencil size={14} />}
          onClick={() => startEdit()}
        >
          Sửa
        </Button>
      }
    >
      <div className="overflow-hidden rounded-xl border border-line bg-surface-subtle">
        <button
          type="button"
          aria-label="Đổi ảnh chia sẻ"
          title="Đổi ảnh chia sẻ"
          onClick={() => startEdit("image")}
          className="group relative block aspect-[1.91/1] w-full overflow-hidden bg-surface-muted"
        >
          {shown.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shown.imageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[13px] text-ink-3">
              <ImagePlus size={22} className="text-ink-4" />
              Thêm ảnh xem trước
            </span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-ink/0 text-sm font-semibold text-white opacity-0 transition-all group-hover:bg-ink/35 group-hover:opacity-100">
            Đổi ảnh
          </span>
        </button>
        <div className="px-3.5 py-3">
          <div className="text-[11.5px] uppercase tracking-wide text-ink-4">
            {host}
          </div>
          <button
            type="button"
            onClick={() => startEdit("title")}
            className="mt-0.5 block w-full truncate rounded text-left text-[15px] font-semibold leading-[22px] text-ink hover:text-link transition-colors"
          >
            {shown.title}
          </button>
          <button
            type="button"
            onClick={() => startEdit("description")}
            className="mt-0.5 line-clamp-2 block w-full rounded text-left text-[13px] leading-5 text-ink-3 hover:text-ink-2 transition-colors"
          >
            {shown.description}
          </button>
        </div>
      </div>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        title="Sửa thông tin chia sẻ"
        centered
        okText="Lưu"
        cancelText="Huỷ"
        onOk={save}
        okButtonProps={{ loading: saving, disabled: uploading, shape: "round" }}
        cancelButtonProps={{ shape: "round" }}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pickImage(e.target.files?.[0])}
        />
        <div className="flex flex-col gap-4">
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-2">
              Ảnh xem trước
            </div>
            <button
              type="button"
              aria-label="Chọn hoặc kéo thả ảnh xem trước"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                pickImage(e.dataTransfer.files?.[0]);
              }}
              className={`group relative flex aspect-[1.91/1] w-full items-center justify-center overflow-hidden rounded-[10px] border border-dashed transition-colors ${
                dragOver
                  ? "border-primary bg-primary-soft"
                  : "border-line-strong bg-surface-muted hover:border-primary"
              }`}
            >
              {draft.imageUrl && !dragOver ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/0 text-sm font-semibold text-white opacity-0 transition-all group-hover:bg-ink/35 group-hover:opacity-100">
                    Bấm hoặc kéo thả để đổi ảnh
                  </span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-1.5 text-[13px] text-ink-3">
                  {dragOver ? (
                    <ImagePlus size={22} className="text-link" />
                  ) : (
                    <ImageOff size={22} className="text-ink-4" />
                  )}
                  {dragOver
                    ? "Thả ảnh vào đây"
                    : "Bấm để chọn hoặc kéo thả ảnh vào đây"}
                </span>
              )}
              {uploading && (
                <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-[13px] font-medium text-ink-2">
                  Đang tải ảnh…
                </span>
              )}
            </button>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button
                size="small"
                shape="round"
                icon={<ImagePlus size={14} />}
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                Chọn ảnh
              </Button>
              {draft.imageUrl && (
                <Button
                  size="small"
                  shape="round"
                  icon={<Crop size={14} />}
                  disabled={uploading}
                  onClick={recrop}
                >
                  Căn lại ảnh
                </Button>
              )}
              {draft.imageUrl && draft.imageUrl !== fallbackImage && (
                <Button
                  size="small"
                  shape="round"
                  type="text"
                  icon={<Trash2 size={14} />}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      imageUrl: fallbackImage ?? "",
                    }))
                  }
                >
                  Dùng ảnh mặc định
                </Button>
              )}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-2">
              Tên hiển thị
            </div>
            <Input
              ref={(node) => {
                titleRef.current = node?.input ?? null;
              }}
              value={draft.title}
              maxLength={TITLE_MAX}
              showCount
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, title: e.target.value }))
              }
            />
          </div>
          <div>
            <div className="mb-1.5 text-sm font-medium text-ink-2">Mô tả</div>
            <Input.TextArea
              ref={(node) => {
                descriptionRef.current =
                  node?.resizableTextArea?.textArea ?? null;
              }}
              rows={3}
              value={draft.description}
              maxLength={DESCRIPTION_MAX}
              showCount
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </div>
          <div className="text-xs text-ink-3">
            Messenger và Zalo có thể lưu bản xem trước cũ một thời gian; link
            gửi sau khi lưu sẽ hiện thông tin mới.
          </div>
        </div>
      </Modal>

      <ShareImageCropper
        src={cropSrc}
        onCancel={closeCrop}
        onDone={uploadCropped}
      />
    </Card>
  );
}

const OUTPUT = { width: 1200, height: 630 };

/** Căn khung ảnh chia sẻ: kéo để đổi vị trí, cuộn / thanh trượt để phóng to; xuất JPG 1200×630. */
function ShareImageCropper({
  src,
  onCancel,
  onDone,
}: {
  src: string | null;
  onCancel: () => void;
  onDone: (blob: Blob) => void;
}) {
  const { message } = App.useApp();
  const cropperRef = useRef<ReactCropperElement>(null);
  const [zoom, setZoom] = useState(0);
  const baseRatio = useRef(1);

  const confirm = () => {
    const canvas = cropperRef.current?.cropper.getCroppedCanvas({
      ...OUTPUT,
      fillColor: "#fff",
      imageSmoothingQuality: "high",
    });
    if (!canvas) return;
    canvas.toBlob(
      (blob) =>
        blob
          ? onDone(blob)
          : message.error("Không cắt được ảnh, hãy thử ảnh khác"),
      "image/jpeg",
      0.9,
    );
  };

  return (
    <Modal
      open={!!src}
      onCancel={onCancel}
      title="Căn chỉnh ảnh chia sẻ"
      centered
      width={640}
      destroyOnHidden
      okText="Dùng ảnh này"
      cancelText="Huỷ"
      onOk={confirm}
      okButtonProps={{ shape: "round" }}
      cancelButtonProps={{ shape: "round" }}
    >
      {src && (
        <div className="flex flex-col gap-3">
          <div className="h-80 overflow-hidden rounded-xl bg-canvas">
            <Cropper
              ref={cropperRef}
              src={src}
              style={{ height: "100%", width: "100%" }}
              aspectRatio={OUTPUT.width / OUTPUT.height}
              viewMode={1}
              dragMode="move"
              autoCropArea={1}
              cropBoxMovable={false}
              cropBoxResizable={false}
              toggleDragModeOnDblclick={false}
              guides={false}
              center={false}
              background={false}
              checkOrientation={false}
              ready={() => {
                const cropper = cropperRef.current?.cropper;
                if (!cropper) return;
                const img = cropper.getImageData();
                baseRatio.current = img.width / img.naturalWidth;
                setZoom(0);
              }}
              zoom={(e) => {
                const ratio = e.detail.ratio / baseRatio.current;
                setZoom(
                  Math.max(0, Math.min(200, Math.round((ratio - 1) * 100))),
                );
              }}
            />
          </div>
          <div className="flex items-center gap-3">
            <ZoomOut size={16} className="shrink-0 text-ink-3" />
            <Slider
              className="flex-1"
              min={0}
              max={200}
              value={zoom}
              tooltip={{ formatter: (v) => `${100 + (v ?? 0)}%` }}
              onChange={(v) => {
                setZoom(v);
                cropperRef.current?.cropper.zoomTo(
                  baseRatio.current * (1 + v / 100),
                );
              }}
            />
            <ZoomIn size={16} className="shrink-0 text-ink-3" />
            <Tooltip title="Đặt lại">
              <button
                type="button"
                aria-label="Đặt lại vị trí và cỡ ảnh"
                onClick={() => {
                  cropperRef.current?.cropper.reset();
                  setZoom(0);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface-muted transition-colors"
              >
                <RotateCcw size={15} />
              </button>
            </Tooltip>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ink-3">
            <Move size={13} /> Kéo ảnh để chọn vị trí, cuộn chuột hoặc kéo thanh
            trượt để phóng to.
          </div>
        </div>
      )}
    </Modal>
  );
}
