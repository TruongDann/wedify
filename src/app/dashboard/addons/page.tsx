"use client";

import Link from "next/link";
import { Button } from "antd";
import { Crown } from "lucide-react";
import { AddonStore } from "@/features/dashboard/components/AddonStore";
import { PageHeader } from "@/features/dashboard/ui";

/** Mua thêm hạn mức (Add-on) ngoài gói: lượt xem, ảnh, thiệp, thời hạn. */
export default function AddonsPage() {
  return (
    <>
      <PageHeader
        title="Mua thêm hạn mức"
        description="Cần thêm một chút mà chưa muốn lên gói cao hơn? Mua đúng phần bạn cần, thanh toán một lần."
        action={
          <Link href="/dashboard/plan">
            <Button shape="round" icon={<Crown size={16} />}>
              Xem gói dịch vụ
            </Button>
          </Link>
        }
      />
      <AddonStore />
    </>
  );
}
