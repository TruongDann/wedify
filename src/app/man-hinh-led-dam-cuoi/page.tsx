import type { Metadata } from "next";
import { LedLanding } from "@/features/led/LedLanding";

export const metadata: Metadata = {
  title: "Màn hình LED đám cưới – Wedify",
  description: "Tạo màn hình tên cô dâu chú rể cho sân khấu, TV đón khách và máy chiếu: phông nền động, hiệu ứng, danh sách nhạc, mở bằng một link.",
};

export default function LedLandingPage() {
  return <LedLanding kind="led" />;
}
