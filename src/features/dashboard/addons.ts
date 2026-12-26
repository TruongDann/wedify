import { formatNumber, type Me, type PaymentStatus, type SubscriptionCheckout } from "./api";
import type { IllustrationName } from "./ui";

// Cửa hàng Add-on: mua thêm hạn mức ngoài gói (GET /addons, POST /addons/checkout, /addons/purchases/*)

export type AddonKind = "VIEWS" | "IMAGES" | "INVITATIONS" | "MONTHS" | "VIDEO_UPGRADE" | "LED_UPGRADE";

export interface Addon {
  id: string;
  code: string;
  kind: AddonKind;
  amount: number;
  price: number;
  badge: string | null;
  sortOrder: number;
}

export interface AddonPurchase {
  id: string;
  addonId: string;
  addon?: Addon;
  kind: AddonKind;
  amount: number;
  price: number;
  paymentStatus: PaymentStatus;
  paymentCode: string | null;
  paidAt: string | null;
  createdAt: string;
  /** Video / màn hình LED được nâng cấp (chỉ có ở GET /addons/purchases/mine) */
  ledScreen?: { title: string } | null;
}

export type AddonCheckout = AddonPurchase & Pick<SubscriptionCheckout, "bank" | "qrUrl" | "sandbox">;

/** Các loại bán ở cửa hàng. Nâng cấp lẻ mua ngay tại trang danh sách video, màn hình vì phải chọn đúng bản. */
export const ADDON_KINDS: AddonKind[] = ["VIEWS", "IMAGES", "INVITATIONS", "MONTHS"];

export const ADDON_GROUP: Record<
  AddonKind,
  { title: string; description: string; illustration: IllustrationName; unit: string }
> = {
  VIEWS: {
    title: "Lượt xem",
    description: "Cộng thêm lượt mở thiệp, dùng chung cho mọi thiệp của bạn.",
    illustration: "addon-views",
    unit: "lượt xem",
  },
  IMAGES: {
    title: "Ảnh",
    description: "Thêm chỗ cho ảnh trong mỗi thiệp: album, slideshow, chuyện tình yêu.",
    illustration: "addon-images",
    unit: "ảnh mỗi thiệp",
  },
  INVITATIONS: {
    title: "Thiệp",
    description: "Tạo thêm thiệp mà không cần lên gói cao hơn.",
    illustration: "addon-invitations",
    unit: "thiệp",
  },
  MONTHS: {
    title: "Thời hạn",
    description: "Gia hạn gói đang dùng và kéo dài thời gian lưu các thiệp đã đăng.",
    illustration: "addon-months",
    unit: "tháng",
  },
  VIDEO_UPGRADE: {
    title: "Nâng cấp lẻ",
    description: "Video đã nâng cấp không tính vào hạn mức của gói.",
    illustration: "video-engagement",
    unit: "video",
  },
  LED_UPGRADE: {
    title: "Nâng cấp lẻ",
    description: "Màn hình đã nâng cấp không tính vào hạn mức của gói.",
    illustration: "led-screen",
    unit: "màn hình",
  },
};

/** Áp vào một video / màn hình cụ thể, không cộng vào hạn mức chung */
export const isUpgrade = (kind: AddonKind) => kind === "VIDEO_UPGRADE" || kind === "LED_UPGRADE";

/** "+5.000 lượt xem", "+12 tháng", "Nâng cấp 1 video" */
export const addonLabel = (item: Pick<Addon, "kind" | "amount">) =>
  `${isUpgrade(item.kind) ? "Nâng cấp " : "+"}${formatNumber(item.amount)} ${ADDON_GROUP[item.kind].unit}`;

/** Hạn mức thực dùng = hạn mức gói + phần mua thêm. Gói không giới hạn (0) thì vẫn là không giới hạn. */
export const effectiveLimits = (me: Me | null) => {
  const plan = me?.plan;
  const add = (base: number | undefined, bonus: number | undefined) =>
    base === undefined ? undefined : base > 0 ? base + (bonus ?? 0) : base;
  return {
    maxViews: add(plan?.maxViews, me?.bonusViews),
    maxImages: add(plan?.maxImages, me?.bonusImages),
    maxInvitations: add(plan?.maxInvitations, me?.bonusInvitations),
  };
};
