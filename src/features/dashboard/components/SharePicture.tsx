"use client";

import { useState } from "react";
import {
  SHARE_CROP_RATIO,
  SHARE_CROP_TOP,
  SHARE_PORTRAIT_RATIO,
  SHARE_PORTRAIT_TOP,
} from "@/features/invitation/shareFrame";

/** Ảnh xem trước của link, đặt vào khung giống ảnh gửi đi thật (features/invitation/shareImage.ts). */
export function SharePicture({ src }: { src: string }) {
  const [loaded, setLoaded] = useState<{ src: string; ratio: number } | null>(null);
  const ratio = loaded?.src === src ? loaded.ratio : null;
  const portrait = ratio !== null && ratio < SHARE_CROP_RATIO;

  return (
    <span className="relative flex h-full w-full justify-center overflow-hidden">
      {portrait && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover object-top blur-lg" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          if (naturalHeight) setLoaded({ src, ratio: naturalWidth / naturalHeight });
        }}
        className={`relative h-full object-cover ${portrait ? "w-auto" : "w-full"}`}
        style={
          portrait
            ? { aspectRatio: Math.max(SHARE_PORTRAIT_RATIO, Math.min(ratio, 1)), objectPosition: `50% ${SHARE_PORTRAIT_TOP * 100}%` }
            : { objectPosition: `50% ${SHARE_CROP_TOP * 100}%` }
        }
      />
    </span>
  );
}
