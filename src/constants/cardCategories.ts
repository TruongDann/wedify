/** Loại thiệp chọn được trong Cài đặt thiệp; bốn loại đầu trùng khoá `category` của mẫu trong kho mẫu. */
export const CARD_CATEGORIES = [
  { value: "wedding", label: "Thiệp cưới", defaultTitle: "Thiệp cưới của tôi" },
  { value: "engagement", label: "Đính hôn", defaultTitle: "Thiệp đính hôn của tôi" },
  { value: "birthday", label: "Sinh nhật", defaultTitle: "Thiệp sinh nhật của tôi" },
  { value: "baby", label: "Thôi nôi", defaultTitle: "Thiệp thôi nôi của tôi" },
  { value: "invitation", label: "Thiệp mời", defaultTitle: "Thiệp mời của tôi" },
  { value: "greeting", label: "Thiệp chúc mừng", defaultTitle: "Thiệp chúc mừng của tôi" },
  { value: "other", label: "Khác", defaultTitle: "Thiệp của tôi" },
];

export const DEFAULT_CARD_CATEGORY = "wedding";

/** Tên gợi ý khi người dùng chưa tự đặt tên thiệp. */
export const defaultCardTitle = (category: string) =>
  CARD_CATEGORIES.find((item) => item.value === category)?.defaultTitle ?? "Thiệp của tôi";
