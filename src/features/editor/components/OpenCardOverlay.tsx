"use client";

import React from "react";
import Link from "next/link";
import { Button, Spin } from "antd";
import { RotateCw } from "lucide-react";
import { userAuth } from "@/lib/auth";

interface OpenCardOverlayProps {
  /** Lý do không mở được thiệp; trống = đang tải */
  error: string | null;
  onRetry: () => void;
}

/** Che trình thiết kế cho tới khi mở xong thiệp đã lưu, để không sửa hay lưu nhầm nội dung khác vào thiệp đó. */
export const OpenCardOverlay: React.FC<OpenCardOverlayProps> = ({ error, onRetry }) => (
  <div className="fixed inset-0 z-60 flex flex-col items-center justify-center gap-3 bg-white px-4 text-center">
    {error ? (
      <div role="alert" className="flex max-w-sm flex-col items-center gap-3">
        <h1 className="m-0 text-lg font-semibold text-ink">Không mở được thiệp</h1>
        <p className="m-0 text-sm text-ink-3">{error}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {userAuth.isLoggedIn() ? (
            <Button type="primary" shape="round" icon={<RotateCw size={14} />} onClick={onRetry}>
              Thử lại
            </Button>
          ) : (
            <Link href={`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`}>
              <Button type="primary" shape="round">Đăng nhập</Button>
            </Link>
          )}
          <Link href="/dashboard/invitations">
            <Button shape="round">Về danh sách thiệp</Button>
          </Link>
        </div>
      </div>
    ) : (
      <div role="status" className="flex flex-col items-center gap-3 text-sm text-ink-3">
        <Spin size="large" />
        Đang mở thiệp
      </div>
    )}
  </div>
);
