"use client";

import React, { useMemo } from "react";
import { Image as KonvaImage, Rect } from "react-konva";
import useImage from "use-image";
import type { WidgetElement } from "@/types/editor";
import {
  envelopeBackSvg,
  envelopeFlapSvg,
  envelopeFrontSvg,
  envelopeLayout,
  envelopeSealSvg,
  svgDataUrl,
  widgetEnvelope,
} from "@/features/card/utils/envelope";
import { fitImage } from "./ImageElement";

/**
 * Phong bì trên trình thiết kế: vẽ ở trạng thái đã mở (nắp lật lên, thiệp nhô ra) để thấy được ảnh bên trong.
 * Hoạt ảnh mở chỉ có ở trang xem thiệp; bảng cài đặt có bản xem thử bấm được.
 */
const EnvelopeShape: React.FC<{ element: WidgetElement }> = ({ element }) => {
  const { width: W, height: H } = element.size;
  const s = widgetEnvelope(element);
  const L = envelopeLayout(W, H);

  const urls = useMemo(
    () => ({
      back: svgDataUrl(envelopeBackSvg(W, L.E, s, "b")),
      front: svgDataUrl(envelopeFrontSvg(W, L.E, s, "f")),
      flap: svgDataUrl(envelopeFlapSvg(W, L.flapDepth, s.liningColor, "i", true, s.flat)),
      seal: svgDataUrl(envelopeSealSvg(L.seal.r, s.sealColor, s.sealText, element.fontFamily)),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- s là object mới mỗi lần render
    [W, L.E, L.flapDepth, L.seal.r, s.paperColor, s.liningColor, s.sealColor, s.sealText, s.flat, element.fontFamily],
  );
  const [back] = useImage(urls.back);
  const [front] = useImage(urls.front);
  const [flap] = useImage(urls.flap);
  const [seal] = useImage(urls.seal);
  const sealSize = L.seal.r * 2.3;
  const [photo] = useImage(s.image, "anonymous");

  const pad = Math.max(4, L.card.width * 0.03);
  const inner = { width: L.card.width - pad * 2, height: L.card.height - pad * 2 };
  const fit = photo
    ? fitImage("cover", { width: photo.naturalWidth, height: photo.naturalHeight }, inner)
    : null;

  return (
    <>
      {back && <KonvaImage image={back} x={0} y={L.top} width={W} height={L.E} />}
      {/* Nắp đã mở: lật lên phía trên mép thân */}
      {flap && <KonvaImage image={flap} x={0} y={L.top} width={W} height={L.flapDepth} scaleY={-1} />}
      <Rect
        x={L.card.x}
        y={L.card.openY}
        width={L.card.width}
        height={L.card.height}
        fill="#ffffff"
        cornerRadius={4}
        shadowColor="#000000"
        shadowOpacity={0.18}
        shadowBlur={14}
        shadowOffsetY={4}
      />
      {photo && fit ? (
        <KonvaImage
          image={photo}
          x={L.card.x + pad + fit.x}
          y={L.card.openY + pad + fit.y}
          width={fit.width}
          height={fit.height}
          crop={fit.crop}
          cornerRadius={2}
        />
      ) : (
        <Rect x={L.card.x + pad} y={L.card.openY + pad} {...inner} fill="#eeeeee" />
      )}
      {front && <KonvaImage image={front} x={0} y={L.top} width={W} height={L.E} />}
      {/* Kiểu chạm để mở: mở rồi dấu sáp vẫn ở trên túi trước, giống trang xem */}
      {seal && s.openOn === "tap" && (
        <KonvaImage image={seal} x={W / 2 - sealSize / 2} y={L.seal.cy - sealSize / 2} width={sealSize} height={sealSize} />
      )}
    </>
  );
};

export default EnvelopeShape;
