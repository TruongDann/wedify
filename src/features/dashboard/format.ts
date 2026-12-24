/** Định dạng dùng được cả ở server lẫn trình duyệt (`api.ts` chỉ chạy ở trình duyệt) */

export const formatNumber = (value: number) => new Intl.NumberFormat("vi-VN").format(value);

/** Phần giá trị quà tim chủ thiệp nhận theo gói */
export const giftShare = (percent?: number) => (percent ? `Nhận ${percent}% giá trị quà tim` : "Chưa đổi được quà tim ra tiền");
