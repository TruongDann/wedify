import { test as base, expect, type Page } from "@playwright/test";
import { API_URL, WEB_URL } from "../env.mjs";
import { Api, fakeIp, type Session } from "./api";

const PLACEHOLDER = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="100%" height="100%" fill="#e7e1f5"/></svg>`;

/** Lỗi của trình duyệt không phải lỗi trang: tài nguyên ngoài bị chặn trong test. */
const IGNORED_CONSOLE = /net::ERR_(FAILED|BLOCKED_BY_CLIENT|ABORTED)/;

/**
 * Mở trang với phiên đăng nhập có sẵn, khỏi đi qua form mỗi lần. Đặt cả token trong localStorage lẫn cookie HttpOnly
 * (PR #135 chuyển từ cách trước sang cách sau) để test chạy được trên cả hai.
 */
export async function signIn(page: Page, { accessToken, refreshToken, user }: Session) {
  const cookie = { url: API_URL, httpOnly: true, sameSite: "Strict" as const };
  await page.context().addCookies([
    { ...cookie, name: "wedify_access", value: accessToken },
    { ...cookie, name: "wedify_refresh", value: refreshToken },
  ]);
  await page.addInitScript((session) => {
    // Chỉ nạp một lần: sau khi test đăng xuất, tải lại trang không được tự đăng nhập lại
    if (sessionStorage.getItem("e2e:signed-in")) return;
    sessionStorage.setItem("e2e:signed-in", "1");
    localStorage.setItem("wedify_user_session", String(Date.now()));
    localStorage.setItem("wedify_user_access", session.accessToken);
    localStorage.setItem("wedify_user_refresh", session.refreshToken);
    localStorage.setItem("wedify_user_profile", JSON.stringify(session.user));
  }, { accessToken, refreshToken, user });
}

interface Fixtures {
  /** Tài khoản mới tinh cho riêng test này */
  owner: Api;
  /** Lỗi JS và lỗi console gom được trong lúc chạy */
  pageErrors: string[];
  network: void;
}

export const test = base.extend<Fixtures>({
  owner: async ({}, provide) => {
    const api = await Api.register();
    await provide(api);
    await api.dispose();
  },
  pageErrors: async ({ page }, provide) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(`Lỗi JS: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error" && !IGNORED_CONSOLE.test(message.text())) errors.push(`Console: ${message.text()}`);
    });
    await provide(errors);
  },
  // Chặn mạng ngoài để kết quả không phụ thuộc Internet; mỗi test một IP riêng khi gọi API
  network: [
    async ({ context }, provide) => {
      const ip = fakeIp();
      await context.route(
        (url) => /^https?:$/.test(url.protocol) && url.origin !== WEB_URL,
        (route) => {
          const request = route.request();
          if (request.url().startsWith(API_URL)) {
            return route.continue({ headers: { ...request.headers(), "x-forwarded-for": ip } });
          }
          if (request.resourceType() === "image") return route.fulfill({ contentType: "image/svg+xml", body: PLACEHOLDER });
          return route.abort();
        },
      );
      await provide();
    },
    { auto: true },
  ],
});

export { expect };
