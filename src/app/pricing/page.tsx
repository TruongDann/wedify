import type { Metadata } from "next";
import { HomeCta } from "@/features/home/components/HomeSections";
import { SiteShell } from "@/features/home/components/SiteShell";
import { PricingCompare, PricingFaq, PricingHero, PricingShowcase } from "@/features/pricing/components/PricingSections";
import { getPlans } from "@/features/pricing/plans";
import { pageMetadata } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Bảng giá thiệp cưới online – Wedify",
  description: "So sánh ba gói thiệp cưới online Free, Basic và Premium: giá, số thiệp, số ảnh, khách mời có link riêng và thời hạn lưu.",
  path: "/pricing",
});

/** Trang bảng giá công khai: dữ liệu gói lấy từ `GET /plans` (không cần đăng nhập). */
export default async function PricingPage() {
  const plans = await getPlans();
  return (
    <SiteShell>
      <main>
        <PricingHero plans={plans} />
        <PricingShowcase />
        <PricingCompare plans={plans} />
        <PricingFaq />
        <HomeCta />
      </main>
    </SiteShell>
  );
}
