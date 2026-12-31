import type { Metadata } from "next";
import { LedLanding } from "@/features/led/LedLanding";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Video dạm ngõ, đám hỏi chiếu TV – Wedify",
  description: "Tạo video nền giấy đỏ vàng, sen hồng, đêm trăng có tên cô dâu chú rể và ngày âm lịch, tải MP4 Full HD hoặc 4K về chiếu trên TV.",
  path: "/video-dam-ngo",
});

export default function VideoLandingPage() {
  return <LedLanding kind="video" />;
}
