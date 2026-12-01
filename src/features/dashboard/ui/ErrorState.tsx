"use client";

import React from "react";
import { Button } from "antd";
import { RotateCw } from "lucide-react";
import { Callout } from "./Callout";
import { Illustration } from "./Illustration";

/** Lỗi tải dữ liệu + nút "Thử lại". */
export const ErrorState: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <Callout
    tone="error"
    media={<Illustration name="error-offline" size={48} />}
    className="mb-6"
    action={
      <Button size="small" shape="round" icon={<RotateCw size={14} />} onClick={onRetry}>
        Thử lại
      </Button>
    }
  >
    {message}
  </Callout>
);
