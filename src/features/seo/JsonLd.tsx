import React from "react";

/** Dữ liệu có cấu trúc (schema.org) cho công cụ tìm kiếm. `<` được mã hoá để nội dung không đóng được thẻ script. */
export const JsonLd: React.FC<{ data: unknown }> = ({ data }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
