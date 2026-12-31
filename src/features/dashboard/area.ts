import { LayoutDashboard, Mails, MessageSquareHeart, SquarePen, type LucideIcon } from "lucide-react";
import { APP_NAV_SECTIONS, type AppNavSection } from "@/constants/appNav";

/**
 * Một khu dùng khung dashboard (thanh bên, thanh trên, thanh đáy): dashboard của khách và trang quản trị
 * chỉ khác nhau ở menu và vài nhãn dưới đây.
 */
export interface DashboardArea {
  home: string;
  navLabel: string;
  sections: AppNavSection[];
  /** Ô ở thanh đáy trên điện thoại (thêm ô "Menu" mở menu đầy đủ) */
  tabs: { label: string; icon: LucideIcon; href: string }[];
  searchPlaceholder: string;
  /** Nút "Nâng cấp" trên thanh trên; tắt thì thay bằng nút về dashboard */
  showsUpgrade: boolean;
  /** Nhãn nhỏ cạnh logo */
  badge?: string;
  /** Dòng dưới tên ở chân thanh bên; mặc định là tên gói */
  accountLabel?: string;
}

export const USER_AREA: DashboardArea = {
  home: "/dashboard",
  navLabel: "Điều hướng dashboard",
  sections: APP_NAV_SECTIONS,
  tabs: [
    { label: "Tổng quan", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Thiệp", icon: Mails, href: "/dashboard/invitations" },
    { label: "Tạo thiệp", icon: SquarePen, href: "/dashboard/templates" },
    { label: "Lời chúc", icon: MessageSquareHeart, href: "/dashboard/wishes" },
  ],
  searchPlaceholder: "Tìm trang trong dashboard…",
  showsUpgrade: true,
};
