import { Suspense } from "react";
import { LedScreenList } from "@/features/led/LedScreenList";

export default function EngagementVideosPage() {
  // Suspense: danh sách đọc ?template= trên địa chỉ
  return (
    <Suspense>
      <LedScreenList kind="video" />
    </Suspense>
  );
}
