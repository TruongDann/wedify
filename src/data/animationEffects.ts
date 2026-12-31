/**
 * Animation effects configuration for the wedding card editor
 * Centralized location for all animation effects
 */

import type { EffectArtName } from "@/features/editor/panels/left/ui";

export interface AnimationEffect {
  id: "none" | "fadeInAll" | "slideUpAll" | "scaleInAll" | "slideSideMix" | "fadeInSequence";
  name: string;
  /** Ảnh minh hoạ trong public/assets/images/effects */
  art: EffectArtName;
  description: string;
}

/**
 * Hiệu ứng áp cho cả thiệp — mỗi lựa chọn đặt lại hiệu ứng xuất hiện của mọi phần tử
 * (xem applyAnimationPreset trong panels/left/EffectsTab.tsx).
 */
export const ANIMATION_EFFECTS: AnimationEffect[] = [
  {
    id: "none",
    name: "Không có",
    art: "none",
    description: "Tắt hiệu ứng của mọi phần tử",
  },
  {
    id: "fadeInAll",
    name: "Hiện dần",
    art: "fade",
    description: "Mọi phần tử hiện dần khi cuộn tới",
  },
  {
    id: "slideUpAll",
    name: "Trượt lên",
    art: "slide-up",
    description: "Mọi phần tử trượt lên khi cuộn tới",
  },
  {
    id: "scaleInAll",
    name: "Phóng to",
    art: "zoom",
    description: "Mọi phần tử phóng to khi cuộn tới",
  },
  {
    id: "slideSideMix",
    name: "Trượt hai bên",
    art: "slide-sides",
    description: "Bên trái trượt sang phải, bên phải trượt sang trái, ở giữa trượt lên",
  },
  {
    id: "fadeInSequence",
    name: "Lần lượt",
    art: "sequence",
    description: "Các phần tử cùng hàng hiện lần lượt từ trái qua phải",
  },
];

