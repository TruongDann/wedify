"use client";

import React from "react";

/** Ảnh 3D cho từng món quà trong catalog (mã quà ở api/src/hearts/hearts.constants.ts). */
export const GIFT_IMAGES: Record<string, string> = {
  "heart-burst": "/assets/images/invitation/shoot-heart.webp",
  "love-lock": "/assets/images/invitation/gift-love-lock.webp",
  "sweet-cake": "/assets/images/invitation/gift-sweet-cake.webp",
  "party-popper": "/assets/images/invitation/gift-party-popper.webp",
  fireworks: "/assets/images/invitation/gift-fireworks.webp",
  champagne: "/assets/images/invitation/gift-champagne.webp",
  "love-hearts": "/assets/images/invitation/gift-love-hearts.webp",
  "lucky-money": "/assets/images/invitation/gift-lucky-money.webp",
};

export const INVITATION_ICONS = {
  heart: "/assets/images/invitation/heart.webp",
  shootHeart: "/assets/images/invitation/shoot-heart.webp",
  giftBox: "/assets/images/invitation/gift-box.webp",
  like: "/assets/images/invitation/like.webp",
};

/** Ảnh của món quà; quà mới chưa có ảnh thì dùng emoji trong catalog. */
export const GiftArt: React.FC<{ code?: string | null; emoji?: string; size: number; className?: string }> = ({ code, emoji, size, className }) => {
  const src = code ? GIFT_IMAGES[code] : undefined;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} draggable={false} className={className} />;
  }
  if (emoji) {
    return (
      <span className={`inline-flex items-center justify-center leading-none ${className ?? ""}`} style={{ width: size, height: size, fontSize: size * 0.78 }}>
        {emoji}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={INVITATION_ICONS.giftBox} alt="" width={size} height={size} draggable={false} className={className} />;
};
