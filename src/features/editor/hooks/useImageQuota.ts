"use client";

import { useCallback, useEffect } from "react";
import { App } from "antd";
import { create } from "zustand";
import { userAuth } from "@/lib/auth";
import { ownImages } from "@/lib/cardImages";
import { useEditorStore } from "@/features/editor/store/editorStore";

interface ImageQuota {
  /** Số ảnh trong bản đã lưu trên máy chủ */
  used: number;
  /** Số ảnh tải lên tối đa mỗi thiệp (gói + mua thêm); null = không giới hạn hoặc chưa đăng nhập */
  limit: number | null;
  planName: string | null;
}

const NO_QUOTA: ImageQuota = { used: 0, limit: null, planName: null };
const useQuotaStore = create<ImageQuota>(() => NO_QUOTA);
let lastRequest = 0;

/** Nạp hạn mức ảnh của thiệp (theo gói của chủ thiệp). Không tải được thì không chặn: máy chủ vẫn kiểm tra khi lưu. */
export const loadImageQuota = async (invitationId: string | null) => {
  const request = ++lastRequest;
  let quota = NO_QUOTA;
  if (userAuth.isLoggedIn()) {
    try {
      quota = await userAuth.apiFetch<ImageQuota>(
        invitationId ? `/invitations/${invitationId}/image-quota` : "/invitations/image-quota",
      );
    } catch {
      // Giữ NO_QUOTA
    }
  }
  // Mở thiệp đã lưu sẽ gọi hai lần (chưa có id, rồi có id): chỉ nhận kết quả của lần gọi cuối
  if (request === lastRequest) useQuotaStore.setState(quota);
};

export const useLoadImageQuota = (invitationId: string | null) => {
  useEffect(() => {
    void loadImageQuota(invitationId);
  }, [invitationId]);
};

const currentContent = () => {
  const { elements, canvasSettings } = useEditorStore.getState();
  return { elements, canvasSettings };
};

/** Số ảnh khách tải lên đang có trên thiệp và hạn mức */
export const useImageUsage = () => {
  const used = useEditorStore(({ elements, canvasSettings }) => ownImages({ elements, canvasSettings }).size);
  const limit = useQuotaStore((state) => state.limit);
  return { used, limit };
};

type Content = ReturnType<typeof currentContent>;

/**
 * Kiểm tra trước khi đưa ảnh vào thiệp: nhận nội dung hiện tại, trả về phần sẽ có thêm / thay đổi.
 * Trả về false (và báo người dùng) khi việc đó làm số ảnh vượt hạn mức. Thay ảnh cũ bằng ảnh mới vẫn được.
 */
export const useImageQuotaGuard = () => {
  const { message } = App.useApp();
  return useCallback(
    (change: (content: Content) => unknown) => {
      const { used, limit, planName } = useQuotaStore.getState();
      if (limit === null) return true;
      const content = currentContent();
      const next = ownImages(change(content)).size;
      if (next <= Math.max(limit, used) || next <= ownImages(content).size) return true;
      message.warning({
        // Bấm thêm nhiều ảnh liên tiếp chỉ hiện một thông báo
        key: "image-quota",
        content: `Gói ${planName ?? "hiện tại"} cho tối đa ${limit} ảnh tải lên mỗi thiệp. Bớt ảnh, nâng cấp gói hoặc mua thêm ảnh để thêm tiếp.`,
      });
      return false;
    },
    [message],
  );
};
