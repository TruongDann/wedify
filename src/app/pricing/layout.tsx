import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bảng giá – Wedify",
  description: "So sánh các gói thiệp cưới online Free, Basic và Premium của Wedify.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
