import React from "react";
import { legalHref } from "../links";

interface PrivacyNoteProps {
  /** Nói thông tin khách gửi sẽ đi đâu, viết liền trước link chính sách */
  children: React.ReactNode;
  className?: string;
  /** Biểu mẫu nằm trên thiệp dùng màu và cỡ chữ của thiệp */
  style?: React.CSSProperties;
}

/** Dòng nhỏ cạnh nút gửi ở các biểu mẫu của khách mời */
export const PrivacyNote: React.FC<PrivacyNoteProps> = ({ children, className, style }) => (
  <p className={className} style={{ margin: 0, ...style }}>
    {children}{" "}
    <a href={legalHref("chinh-sach-bao-mat")} target="_blank" rel="noopener" style={{ color: "inherit", textDecoration: "underline" }}>
      Chính sách bảo mật
    </a>
  </p>
);
