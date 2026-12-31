"use client";

import { useCallback } from "react";
import { App } from "antd";
import { useEditorStore } from "@/features/editor/store/editorStore";
import { useImageQuotaGuard } from "@/features/editor/hooks/useImageQuota";
import { imageSize, loadCanvasImage } from "@/utils/imageSource";
import type { ImageElement } from "@/types/editor";

/** Mở hộp chọn ảnh của máy (điện thoại: thư viện ảnh hoặc máy ảnh). Phải gọi thẳng trong lúc người dùng bấm. */
const pickImageFile = () =>
  new Promise<File | null>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.hidden = true;
    const finish = () => {
      resolve(input.files?.[0] ?? null);
      input.remove();
    };
    input.addEventListener("change", finish);
    input.addEventListener("cancel", finish);
    // Safari trên iPhone có thể không báo "change" nếu ô chọn file nằm ngoài trang
    document.body.append(input);
    input.click();
  });

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Ảnh cũ có phủ kín khung không: kéo giãn, lấp đầy, hoặc vừa khung mà cùng tỉ lệ với khung */
const fillsFrame = async (element: ImageElement) => {
  if (element.objectFit !== "contain") return true;
  try {
    const natural = imageSize(await loadCanvasImage(element.src));
    const frame = element.size.width / element.size.height;
    return Math.abs(natural.width / natural.height / frame - 1) < 0.05;
  } catch {
    return false;
  }
};

/** Đổi ảnh của một phần tử sang ảnh trong máy: giữ nguyên vị trí, khung, viền, bo góc và hiệu ứng. */
export const useReplaceImage = () => {
  const { message } = App.useApp();
  const fitsQuota = useImageQuotaGuard();

  return useCallback(
    async (elementId: string) => {
      const file = await pickImageFile();
      if (!file) return;
      try {
        const src = await readAsDataUrl(file);
        await loadCanvasImage(src); // file hỏng hoặc trình duyệt không đọc được thì giữ ảnh cũ
        // Đọc lại từ store: thiệp có thể đã đổi trong lúc chọn ảnh
        const current = useEditorStore.getState().elements.find((el) => el.id === elementId);
        if (current?.type !== "image") return;
        const changes: Partial<ImageElement> = {
          src,
          originalSrc: undefined,
          // Ảnh cũ được lật cho hợp bố cục mẫu; ảnh mới mà lật thì chữ và người bị ngược
          flipX: false,
          flipY: false,
          // Ảnh mới hiếm khi cùng tỉ lệ: lấp đầy khung thay vì bị kéo méo hoặc hở mép
          objectFit: (await fillsFrame(current)) ? "cover" : "contain",
        };
        const fits = fitsQuota(({ elements, canvasSettings }) => [
          elements.map((el) => (el.id === elementId ? { ...el, ...changes } : el)),
          canvasSettings,
        ]);
        if (!fits) return;
        useEditorStore.getState().updateElement(elementId, changes);
        message.success("Đã đổi ảnh");
      } catch (error) {
        console.error(error);
        message.error("Không mở được ảnh này. Hãy thử ảnh JPG, PNG hoặc WebP.");
      }
    },
    [fitsQuota, message],
  );
};
