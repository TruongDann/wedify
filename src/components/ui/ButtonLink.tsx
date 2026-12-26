import React from "react";
import { SiteLink as Link } from "@/components/ui/SiteLink";

const VARIANTS = {
  primary: "bg-primary text-white! hover:bg-accent",
  default: "border border-line-strong bg-white text-ink! hover:border-primary hover:text-link!",
  /** Trên nền màu chủ đạo */
  white: "bg-white font-semibold text-link! hover:bg-white/90",
  ghost: "border border-white font-semibold text-white! hover:bg-white/15",
};

const SIZES = { md: "h-9 px-4 text-sm", lg: "h-11 px-6 text-base" };

export type ButtonLinkVariant = keyof typeof VARIANTS;

export const buttonClass = (variant: ButtonLinkVariant = "default", size: keyof typeof SIZES = "md") =>
  `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors ${VARIANTS[variant]} ${SIZES[size]}`;

interface ButtonLinkProps {
  href: string;
  variant?: ButtonLinkVariant;
  size?: keyof typeof SIZES;
  className?: string;
  children: React.ReactNode;
}

/** Link dạng nút cho trang công khai (không cần antd) */
export const ButtonLink: React.FC<ButtonLinkProps> = ({ href, variant, size, className = "", children }) => (
  <Link href={href} className={`${buttonClass(variant, size)} ${className}`}>
    {children}
  </Link>
);
