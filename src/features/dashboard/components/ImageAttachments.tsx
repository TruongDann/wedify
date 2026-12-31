"use client";

import React from "react";
import { App, Button, Upload } from "antd";
import { ImagePlus, X } from "lucide-react";

export interface PendingImage {
  file: File;
  preview: string;
}

interface ImageAttachmentsProps {
  value: PendingImage[];
  onChange: (images: PendingImage[]) => void;
  max: number;
  disabled?: boolean;
}

/** Chọn tối đa `max` ảnh để đính kèm (chưa tải lên): ảnh thu nhỏ có nút bỏ, nút "Thêm ảnh" khi còn chỗ. */
export const ImageAttachments: React.FC<ImageAttachmentsProps> = ({ value, onChange, max, disabled }) => {
  const { message } = App.useApp();

  const remove = (index: number) => {
    URL.revokeObjectURL(value[index].preview);
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {value.map((image, index) => (
        <div key={image.preview} className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.preview} alt="" className="size-16 rounded-lg border border-line object-cover" />
          <button
            type="button"
            aria-label="Bỏ ảnh"
            title="Bỏ ảnh"
            disabled={disabled}
            onClick={() => remove(index)}
            className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border border-line bg-white text-ink-2 hover:bg-surface-muted"
          >
            <X size={12} />
          </button>
        </div>
      ))}
      {value.length < max && (
        <Upload
          accept="image/*"
          multiple
          showUploadList={false}
          disabled={disabled}
          beforeUpload={(file, files) => {
            // antd gọi beforeUpload cho từng file; chỉ xử lý cả lượt ở file đầu tiên
            if (file !== files[0]) return false;
            const room = max - value.length;
            const picked = files.filter((item) => item.type.startsWith("image/"));
            if (picked.length > room) message.warning(`Chỉ đính kèm được tối đa ${max} ảnh`);
            onChange([
              ...value,
              ...picked.slice(0, room).map((item) => ({ file: item, preview: URL.createObjectURL(item) })),
            ]);
            return false;
          }}
        >
          <Button size="small" shape="round" icon={<ImagePlus size={15} />} disabled={disabled}>
            Thêm ảnh
          </Button>
        </Upload>
      )}
      <span className="text-xs text-ink-4">
        {value.length}/{max} ảnh
      </span>
    </div>
  );
};
