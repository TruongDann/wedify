// Tách khỏi guestName.ts (có hook React) để dữ liệu mẫu thiệp import được cả phía server.

/** Chữ giữ chỗ trong thiệp — trang xem thay bằng tên khách lấy từ link mời. */
export const GUEST_NAME_TOKEN = "{khách mời}";

/** Tên tham số trên link mời: /preview?khach=Anh%20Tuấn */
export const GUEST_NAME_PARAM = "khach";
