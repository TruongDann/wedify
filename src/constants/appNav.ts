import {
  BellRing,
  BookHeart,
  BookOpen,
  CalendarCheck,
  Clapperboard,
  Crown,
  Gift,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Mails,
  MessageSquareHeart,
  MessageSquarePlus,
  MonitorPlay,
  PackagePlus,
  SquarePen,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export interface AppNavItem {
  label: string;
  icon: LucideIcon;
  /** Không có href = tính năng chưa làm, hiện nhãn "Sắp có". */
  href?: string;
}

export interface AppNavSection {
  title: string;
  items: AppNavItem[];
}

/** Menu điều hướng dùng chung cho thanh bên dashboard và menu ☰ của editor. */
export const APP_NAV_SECTIONS: AppNavSection[] = [
  {
    title: "Trang chủ",
    items: [
      { label: "Tổng quan", icon: LayoutDashboard, href: "/dashboard" },
      { label: "Gói dịch vụ của tôi", icon: Crown, href: "/dashboard/plan" },
      { label: "Mua thêm hạn mức", icon: PackagePlus, href: "/dashboard/addons" },
      { label: "Tạo thiệp mới", icon: SquarePen, href: "/dashboard/templates" },
    ],
  },
  {
    title: "Thiết kế của tôi",
    items: [
      { label: "Thiệp online", icon: Mails, href: "/dashboard/invitations" },
      { label: "Hồ sơ cưới", icon: BookHeart, href: "/dashboard/wedding-profile" },
      { label: "Video dạm ngõ", icon: Clapperboard, href: "/dashboard/videos" },
      { label: "Màn hình LED", icon: MonitorPlay, href: "/dashboard/led" },
      { label: "Website khác", icon: Globe },
    ],
  },
  {
    title: "Quà tặng & lời chúc",
    items: [
      { label: "Lời chúc", icon: MessageSquareHeart, href: "/dashboard/wishes" },
      { label: "Quà tặng", icon: Gift, href: "/dashboard/gifts" },
      { label: "Xác nhận tham dự", icon: CalendarCheck, href: "/dashboard/rsvp" },
    ],
  },
  {
    title: "Tài khoản",
    items: [
      { label: "Hoạt động", icon: BellRing, href: "/dashboard/activities" },
      { label: "Thông tin cá nhân", icon: UserRound, href: "/dashboard/profile" },
    ],
  },
  {
    title: "Hỗ trợ",
    items: [
      { label: "Hướng dẫn sử dụng", icon: BookOpen, href: "/guides" },
      { label: "Yêu cầu hỗ trợ", icon: LifeBuoy, href: "/dashboard/support" },
      { label: "Đóng góp ý kiến", icon: MessageSquarePlus, href: "/dashboard/feedback" },
    ],
  },
];

/** Các trang con thuộc về mục menu nào (vd. ví thuộc "Quà tặng"). */
const PARENT_OVERRIDES: Record<string, string> = {
  "/dashboard/wallet": "/dashboard/gifts",
};

/** Mục menu đang chọn: khớp chính xác hoặc là tiền tố dài nhất của đường dẫn hiện tại. */
export const isNavItemActive = (href: string, pathname: string | null) => {
  if (!pathname) return false;
  const path = Object.entries(PARENT_OVERRIDES).find(([child]) => pathname.startsWith(child))?.[1] ?? pathname;
  // Trang chủ của mỗi khu là tiền tố của mọi trang con nên chỉ sáng khi khớp chính xác
  if (href === "/dashboard" || href === "/admin") return path === href;
  return path === href || path.startsWith(`${href}/`);
};
