"use client";

import React, { useEffect, useRef, useState } from "react";
import Konva from "konva";
import { Image as KonvaImage } from "react-konva";
import type { BackgroundVideo } from "@/types/editor";
import { backgroundVideoBox, normalizeBackgroundVideo } from "@/features/card/utils/backgroundVideo";

interface Props {
  video: BackgroundVideo | null | undefined;
  width: number;
  height: number;
}

/**
 * Video nền vẽ thẳng vào canvas Konva (dưới mọi phần tử): chạy lặp, không tiếng, phát ngay trên điện thoại
 * (muted + playsInline). Mỗi khung hình vẽ lại lớp chứa nó bằng Konva.Animation.
 */
const BackgroundVideoShape: React.FC<Props> = ({ video, width, height }) => {
  const settings = normalizeBackgroundVideo(video);
  const src = settings?.src ?? "";
  const imageRef = useRef<Konva.Image>(null);
  const [element, setElement] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!src) return;
    const el = document.createElement("video");
    // Cùng nguồn CORS với ảnh để canvas không bị "bẩn" (xuất ảnh thiệp vẫn được)
    el.crossOrigin = "anonymous";
    el.src = src;
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.setAttribute("playsinline", "");
    el.preload = "auto";
    const onReady = () => {
      setElement(el);
      el.play().catch(() => {
        // Trình duyệt chặn tự phát: vẫn hiện khung hình đầu
      });
    };
    el.addEventListener("loadedmetadata", onReady);
    return () => {
      el.removeEventListener("loadedmetadata", onReady);
      el.pause();
      el.removeAttribute("src");
      el.load();
      setElement(null);
    };
  }, [src]);

  useEffect(() => {
    const layer = imageRef.current?.getLayer();
    if (!element || !layer) return;
    const animation = new Konva.Animation(() => {}, layer);
    animation.start();
    return () => {
      animation.stop();
    };
  }, [element]);

  if (!settings || !element || element.src !== src) return null;
  const box = backgroundVideoBox(settings.fit, { width: element.videoWidth, height: element.videoHeight }, { width, height });
  return (
    <KonvaImage
      ref={imageRef}
      name="background"
      image={element}
      x={box.x}
      y={box.y}
      width={box.width}
      height={box.height}
      crop={box.crop}
      opacity={settings.opacity}
      listening={false}
    />
  );
};

export default BackgroundVideoShape;
