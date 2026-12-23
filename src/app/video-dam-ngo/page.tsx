import type { Metadata } from "next";
import { LedLanding } from "@/features/led/LedLanding";

export const metadata: Metadata = {
  title: "Video dạm ngõ, đám hỏi chiếu TV – Wedify",
  description: "Tạo video nền giấy đỏ vàng, sen hồng, đêm trăng có tên cô dâu chú rể và ngày âm lịch, tải MP4 Full HD hoặc 4K về chiếu trên TV.",
};

export default function VideoLandingPage() {
  return <LedLanding kind="video" />;
}
