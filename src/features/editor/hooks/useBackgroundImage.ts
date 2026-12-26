import { useState, useEffect } from "react";

export const useBackgroundImage = (src: string | null) => {
  // Đổi ảnh: giữ ảnh cũ cho tới khi ảnh mới tải xong; bỏ ảnh (src rỗng) thì trả null ngay
  const [loaded, setLoaded] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) return;

    let isMounted = true;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img.onload = () => {
      if (isMounted) setLoaded(img);
    };

    return () => {
      isMounted = false;
    };
  }, [src]);

  return src ? loaded : null;
};
