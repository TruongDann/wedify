"use client";

import React from "react";
import { MorphIcon as BaseMorphIcon, type MorphIconProps } from "morphicons/react";

/**
 * Icon đổi trạng thái có hiệu ứng biến hình (morphicons).
 * Truyền icon dạng dữ liệu từ gói `lucide` (không phải `lucide-react`):
 *   import { Eye, Pencil } from "lucide";
 *   <MorphIcon icon={editing ? Pencil : Eye} size={16} />
 * Mặc định lò xo "snappy" và tôn trọng cài đặt giảm chuyển động của hệ điều hành.
 */
export const MorphIcon: React.FC<MorphIconProps> = ({
  spring = "snappy",
  reducedMotion = "user",
  ...props
}) => <BaseMorphIcon spring={spring} reducedMotion={reducedMotion} {...props} />;

export default MorphIcon;
