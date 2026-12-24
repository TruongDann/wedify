"use client";

import { useEffect, useState } from "react";
import { userAuth } from "@/lib/auth";

// Nhiều nút trên cùng trang cùng hỏi một lúc: gọi API một lần
let checking: Promise<unknown> | null = null;

/** Khách đang xem trang công khai đã đăng nhập chưa (đổi nút trên thanh điều hướng) */
export function useIsLoggedIn() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    checking ??= userAuth.hydrateSession().finally(() => {
      checking = null;
    });
    void checking.then(() => setIsLoggedIn(Boolean(userAuth.getAccess())));
  }, []);

  return isLoggedIn;
}
