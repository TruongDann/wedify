import React from "react";

/** Ảnh minh hoạ 3D trong public/assets/images/dashboard (xem ../ILLUSTRATIONS.md) */
export type IllustrationName =
  | "empty-invitations"
  | "empty-wishes"
  | "empty-gifts"
  | "empty-rsvp"
  | "empty-favorites"
  | "empty-feedback"
  | "empty-history"
  | "empty-search"
  | "empty-notifications"
  | "empty-support"
  | "error-offline"
  | "upgrade-premium"
  | "wallet"
  | "hearts-exchange"
  | "security"
  | "welcome-rings"
  | "template-library"
  | "invitation-unavailable"
  | "scan-phone"
  | "addon-views"
  | "addon-images"
  | "addon-invitations"
  | "addon-months"
  | "video-engagement"
  | "led-screen"
  | "invitation-placeholder";

export const Illustration: React.FC<{ name: IllustrationName; size?: number; className?: string }> = ({
  name,
  size = 96,
  className = "",
}) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/assets/images/dashboard/${name}.webp`}
    alt=""
    aria-hidden
    width={size}
    height={size}
    loading="lazy"
    draggable={false}
    className={`shrink-0 select-none object-contain ${className}`}
    style={{ width: size, height: size }}
  />
);
