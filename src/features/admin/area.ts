import {
  ArrowLeftRight,
  Banknote,
  Crown,
  Gift,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Mails,
  MessageSquareHeart,
  MessageSquarePlus,
  MonitorPlay,
  Music,
  PackagePlus,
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
      title: "Nội dung",
      items: [
        { label: "Thiệp online", icon: Mails, href: "/admin/invitations" },
        { label: "Video & LED", icon: MonitorPlay, href: "/admin/led" },
        { label: "Lời chúc", icon: MessageSquareHeart, href: "/admin/wishes" },
        { label: "Thư viện nhạc", icon: Music, href: "/admin/music" },
      ],
    },
    {
      title: "Bán hàng",
      items: [
        { label: "Gói dịch vụ", icon: Crown, href: "/admin/plans" },
        { label: "Mua thêm hạn mức", icon: PackagePlus, href: "/admin/addons" },
        { label: "Quà tặng", icon: Gift, href: "/admin/gifts" },
        { label: "Mẫu thiết kế", icon: LayoutTemplate, href: "/admin/templates" },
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
