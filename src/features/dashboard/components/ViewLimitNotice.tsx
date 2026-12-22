import React from "react";
import Link from "next/link";
import { Button } from "antd";
import { formatNumber } from "@/features/dashboard/api";
import { Callout } from "@/features/dashboard/ui";

interface ViewLimitNoticeProps {
  views: number;
  /** Hạn mức lượt xem (gói + mua thêm); 0 hoặc không có = không giới hạn */
  limit?: number | null;
}

/** Nhắc chủ thiệp khi lượt xem chạm 80% và 100% hạn mức. Hết lượt thì thiệp vẫn mở cho khách. */
export const ViewLimitNotice: React.FC<ViewLimitNoticeProps> = ({ views, limit }) => {
  if (!limit || views < limit * 0.8) return null;
  const out = views >= limit;

  return (
    <Callout
      className="mb-5"
      action={
        <Link href="/dashboard/addons">
          <Button size="small" shape="round">
            Mua thêm lượt xem
          </Button>
        </Link>
      }
    >
      <span className="font-semibold text-ink">{out ? "Đã dùng hết lượt xem." : "Sắp hết lượt xem."}</span>{" "}
      Các thiệp của bạn đã có {formatNumber(views)} / {formatNumber(limit)} lượt xem. Khách vẫn mở được thiệp.
    </Callout>
  );
};
