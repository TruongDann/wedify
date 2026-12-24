import {
  ArrowLeftRight,
  Banknote,
  LayoutDashboard,
  LifeBuoy,
  MessageSquarePlus,
  ReceiptText,
  Server,
  Share2,
  UsersRound,
} from "lucide-react";
import type { DashboardArea } from "@/features/dashboard/area";

/** Trang quản trị: cùng khung với dashboard, chỉ khác menu và nhãn. */
export const ADMIN_AREA: DashboardArea = {
  home: "/admin",
  navLabel: "Điều hướng quản trị",
  badge: "Quản trị",
  accountLabel: "Quản trị viên",
  searchPlaceholder: "Tìm trang trong khu quản trị…",
  showsUpgrade: false,
  tabs: [
    { label: "Tổng quan", icon: LayoutDashboard, href: "/admin" },
    { label: "Khách", icon: UsersRound, href: "/admin/users" },
    { label: "Đơn hàng", icon: ReceiptText, href: "/admin/orders" },
    { label: "Hỗ trợ", icon: LifeBuoy, href: "/admin/support" },
  ],
  sections: [
    {
      title: "Trang chủ",
      items: [
        { label: "Tổng quan", icon: LayoutDashboard, href: "/admin" },
        { label: "Người dùng", icon: UsersRound, href: "/admin/users" },
      ],
    },
    {
      title: "Doanh thu",
      items: [
        { label: "Đơn hàng", icon: ReceiptText, href: "/admin/orders" },
        { label: "Đối soát tiền vào", icon: ArrowLeftRight, href: "/admin/transactions" },
        { label: "Yêu cầu rút tiền", icon: Banknote, href: "/admin/withdrawals" },
      ],
    },
    {
      title: "Hỗ trợ",
      items: [
        { label: "Yêu cầu hỗ trợ", icon: LifeBuoy, href: "/admin/support" },
        { label: "Góp ý", icon: MessageSquarePlus, href: "/admin/feedback" },
      ],
    },
    {
      title: "Vận hành",
      items: [
        { label: "Cộng tác viên", icon: Share2, href: "/admin/affiliates" },
        { label: "Hệ thống", icon: Server, href: "/admin/system" },
      ],
    },
  ],
};
