"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Image as ImageIcon, Upload as UploadIcon } from "lucide-react";
import { Upload } from "antd";
import { createImageElement, useEditorStore } from "@/features/editor/store/editorStore";
import { useImageQuotaGuard, useImageUsage } from "@/features/editor/hooks/useImageQuota";
import { UsageMeter } from "@/features/dashboard/ui/UsageMeter";
import { STOCK_IMAGES, stockThumb } from "@/constants/assets";
import { PHOTO_GROUPS, type PhotoGroup } from "@/data/templateLibrary";
import { Chip, ChipRow, LinkButton, SectionTitle } from "./ui";
import { withUploadedMedia } from "@/lib/embeddedMedia";

const MAX_UPLOAD = 15;
const MAX_INSERT_WIDTH = 300;
const PREVIEW_COUNT = 6;
const ALL = "all";

const LIBRARY: PhotoGroup[] = [...PHOTO_GROUPS, { id: "stock", label: "Ảnh khác", images: STOCK_IMAGES }];

const TILE =
  "aspect-square rounded-[10px] overflow-hidden border border-line bg-surface-muted hover:border-line-strong transition-colors";

export const ImageTab: React.FC = () => {
  const { addElement } = useEditorStore();
  const fitsQuota = useImageQuotaGuard();
  const { used, limit } = useImageUsage();
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [selected, setSelected] = useState(ALL);
  const opened = LIBRARY.find((group) => group.id === selected);

  // Thêm ảnh vào thiệp, giữ tỉ lệ và giới hạn chiều rộng
  const addImage = (src: string) => {
    if (!fitsQuota((content) => [content, src])) return;
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      const width = Math.min(img.width, MAX_INSERT_WIDTH);
      const height = width / ratio;
      addElement(createImageElement(src, { size: { width, height } }));
    };
    img.src = src;
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const src = e.target?.result as string;
      setUploadedImages((prev) => [src, ...prev].slice(0, MAX_UPLOAD));
    };
    reader.readAsDataURL(file);
    return false;
  };

  const renderTile = (src: string, alt: string) => (
    <button
      key={alt}
      type="button"
      title="Thêm vào thiệp"
      className={TILE}
      // Ảnh đã tải lên lúc lưu thì thêm bằng link, không nhúng lại lần nữa
      onClick={() => addImage(withUploadedMedia(src))}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={stockThumb(src)}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </button>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Khu tải ảnh */}
      <div className="px-4 pt-2 pb-3 border-b border-line">
        <Upload.Dragger
          accept="image/*"
          multiple
          maxCount={MAX_UPLOAD}
          showUploadList={false}
          beforeUpload={handleUpload}
          className="block [&_.ant-upload-drag]:rounded-[10px]! [&_.ant-upload-drag]:border-line-strong! [&_.ant-upload-drag]:bg-surface-subtle! [&_.ant-upload-btn]:py-3! [&_.ant-upload-btn]:px-4!"
        >
          <div className="flex items-center justify-center gap-1.5 text-sm font-semibold text-ink">
            <UploadIcon size={16} />
            Tải ảnh lên
          </div>
          <div className="text-xs text-ink-3 mt-0.5">
            hoặc kéo tối đa {MAX_UPLOAD} ảnh vào đây
          </div>
        </Upload.Dragger>
        {limit !== null && (
          <div className="mt-3">
            <UsageMeter icon={ImageIcon} label="Ảnh tải lên trong thiệp" used={used} limit={limit} />
            {used >= limit && (
              <p className="mt-1.5 mb-0 text-xs text-ink-3">
                Đã đủ số ảnh của gói.{" "}
                <Link href="/dashboard/addons" target="_blank" className="font-medium text-link">
                  Mua thêm ảnh
                </Link>
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-8 flex flex-col gap-5">
        {uploadedImages.length > 0 && (
          <section>
            <SectionTitle title={`Ảnh của bạn (${uploadedImages.length})`} />
            <div className="grid grid-cols-3 gap-2">
              {uploadedImages.map((src, i) => renderTile(src, `Ảnh ${i + 1}`))}
            </div>
          </section>
        )}

        <ChipRow>
          <Chip active={!opened} onClick={() => setSelected(ALL)}>
            Tất cả
          </Chip>
          {LIBRARY.map((group) => (
            <Chip key={group.id} active={selected === group.id} onClick={() => setSelected(group.id)}>
              {group.label}
            </Chip>
          ))}
        </ChipRow>

        {(opened ? [opened] : LIBRARY).map((group) => (
          <section key={group.id}>
            <SectionTitle
              title={group.label}
              action={
                opened ? (
                  <LinkButton onClick={() => setSelected(ALL)}>
                    <ChevronLeft size={14} /> Quay lại
                  </LinkButton>
                ) : (
                  <LinkButton onClick={() => setSelected(group.id)}>Xem tất cả</LinkButton>
                )
              }
            />
            <div className="grid grid-cols-3 gap-2">
              {(opened ? group.images : group.images.slice(0, PREVIEW_COUNT)).map((src, i) =>
                renderTile(src, `${group.label} ${i + 1}`),
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
