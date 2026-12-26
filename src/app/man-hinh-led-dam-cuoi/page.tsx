import type { Metadata } from "next";
import { LedLanding } from "@/features/led/LedLanding";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Màn hình LED đám cưới – Wedify",
  description: "Tạo màn hình tên cô dâu chú rể cho sân khấu, TV đón khách và máy chiếu: phông nền động, hiệu ứng, danh sách nhạc, mở bằng một link.",
  path: "/man-hinh-led-dam-cuoi",
});

export default function LedLandingPage() {
  return <LedLanding kind="led" />;
}
