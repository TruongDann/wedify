import type { Card } from "./api";

export interface PageCase {
  name: string;
  path: string;
}

export const PUBLIC_PAGES: PageCase[] = [
  { name: "trang chủ", path: "/" },
  { name: "kho mẫu", path: "/templates" },
  { name: "chi tiết mẫu", path: "/templates/olive-grove" },
  { name: "xem thử mẫu", path: "/templates/olive-grove/preview" },
  { name: "bảng giá", path: "/pricing" },
  { name: "hướng dẫn", path: "/guides" },
  { name: "pháp lý", path: "/legal/dieu-khoan-dich-vu" },
  { name: "video dạm ngõ", path: "/video-dam-ngo" },
  { name: "màn hình LED", path: "/man-hinh-led-dam-cuoi" },
  { name: "đăng nhập", path: "/login" },
  { name: "đăng ký", path: "/register" },
  { name: "đặt lại mật khẩu", path: "/reset-password" },
  { name: "trang 404", path: "/khong-co-trang-nay" },
  { name: "trình thiết kế", path: "/editor?template=olive-grove" },
];

export const dashboardPages = (card: Card): PageCase[] => [
  { name: "tổng quan", path: "/dashboard" },
  { name: "thiệp của tôi", path: "/dashboard/invitations" },
  { name: "chi tiết thiệp", path: `/dashboard/invitations/${card.id}` },
  { name: "khách mời", path: `/dashboard/invitations/${card.id}?tab=guests` },
  { name: "cài đặt thiệp", path: `/dashboard/invitations/${card.id}?tab=settings` },
  { name: "kho mẫu", path: "/dashboard/templates" },
  { name: "lời chúc", path: "/dashboard/wishes" },
  { name: "quà tặng", path: "/dashboard/gifts" },
  { name: "ví", path: "/dashboard/wallet" },
  { name: "xác nhận tham dự", path: "/dashboard/rsvp" },
  { name: "gói dịch vụ", path: "/dashboard/plan" },
  { name: "mua thêm", path: "/dashboard/addons" },
  { name: "hồ sơ cưới", path: "/dashboard/wedding-profile" },
  { name: "video", path: "/dashboard/videos" },
  { name: "LED", path: "/dashboard/led" },
  { name: "hoạt động", path: "/dashboard/activities" },
  { name: "thông tin cá nhân", path: "/dashboard/profile" },
  { name: "hỗ trợ", path: "/dashboard/support" },
  { name: "góp ý", path: "/dashboard/feedback" },
];

export const ADMIN_PAGES: PageCase[] = [
  "", "/users", "/orders", "/transactions", "/withdrawals", "/invitations", "/led", "/wishes",
  "/plans", "/addons", "/gifts", "/templates", "/support", "/feedback", "/affiliates", "/system",
].map((path) => ({ name: path.slice(1) || "tổng quan", path: `/admin${path}` }));
