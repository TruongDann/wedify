import React from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider } from "antd";
import { appTheme } from "@/constants/theme";

/**
 * Theme của antd. Đặt ở layout của từng khu có dùng antd (dashboard, admin, editor, đăng nhập, kho mẫu, trang thiệp…),
 * không đặt ở layout gốc: trang giới thiệu, blog, hướng dẫn không dùng antd nên không phải tải thư viện này.
 */
export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider theme={appTheme}>{children}</ConfigProvider>
    </AntdRegistry>
  );
}
