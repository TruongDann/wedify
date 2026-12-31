import { createContext } from "react";
import type { InvitationProfile } from "@/types/editor";

/** Dữ liệu đi kèm khi khách bấm nút tiện ích, vd. số điện thoại / địa chỉ / link của nút. */
export interface WidgetActionProps {
  value?: unknown;
  [key: string]: unknown;
}

/** Dữ liệu của thiệp đã xuất bản mà các tiện ích dạng form (tham dự, sổ lưu bút, quà mừng...) cần dùng. */
export interface ViewerData {
  slug: string;
  guestToken: string | null;
  guestName: string;
  title: string;
  apiBase: string;
  profile: InvitationProfile;
}

export interface ViewerContextValue {
  data?: ViewerData;
  /** Trang xuất bản: không sửa/kéo phần tử. */
  readOnly: boolean;
  /** Xử lý khi khách bấm nút tiện ích (mở form tham dự, quà mừng, bản đồ...). */
  onAction?: (action: string, props: WidgetActionProps) => void;
}

/** Null trong editor; có giá trị khi hiển thị thiệp đã xuất bản. */
export const ViewerContext = createContext<ViewerContextValue | null>(null);
