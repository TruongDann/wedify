"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "antd";

/** Đường dẫn cũ: quản lý khách mời giờ nằm ở tab "Khách mời" của trang chi tiết thiệp. */
export default function GuestsRedirect() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  useEffect(() => {
    router.replace(`/dashboard/invitations/${id}?tab=guests`);
  }, [id, router]);
  return <Skeleton active />;
}
