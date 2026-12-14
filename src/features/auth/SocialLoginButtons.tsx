"use client";

import { useState } from "react";
import { Button } from "antd";
import { userAuth } from "@/lib/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "";

type Provider = "google" | "facebook";

// Kiểu tối thiểu của SDK Google Identity Services / Facebook JS SDK (nạp bằng <script>)
interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}
interface GoogleOAuth2 {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    callback: (res: GoogleTokenResponse) => void;
    error_callback?: (err: { type?: string }) => void;
  }): { requestAccessToken: () => void };
}
interface FacebookSdk {
  init(config: { appId: string; version: string; cookie?: boolean; xfbml?: boolean }): void;
  login(cb: (res: { authResponse?: { accessToken: string } | null }) => void, opts: { scope: string }): void;
}
declare global {
  interface Window {
    google?: { accounts: { oauth2: GoogleOAuth2 } };
    FB?: FacebookSdk;
  }
}

const scriptCache = new Map<string, Promise<void>>();
const loadScript = (src: string) => {
  if (!scriptCache.has(src)) {
    scriptCache.set(
      src,
      new Promise<void>((resolve, reject) => {
        const el = document.createElement("script");
        el.src = src;
        el.async = true;
        el.defer = true;
        el.onload = () => resolve();
        el.onerror = () => {
          scriptCache.delete(src);
          reject(new Error("Không tải được thư viện đăng nhập, hãy kiểm tra mạng."));
        };
        document.head.appendChild(el);
      }),
    );
  }
  return scriptCache.get(src)!;
};

/** Mở popup Google, trả access token */
async function getGoogleToken(): Promise<string> {
  if (!GOOGLE_CLIENT_ID) throw new Error("Đăng nhập Google chưa được cấu hình.");
  await loadScript("https://accounts.google.com/gsi/client");
  const oauth2 = window.google?.accounts.oauth2;
  if (!oauth2) throw new Error("Không khởi tạo được đăng nhập Google.");
  return new Promise((resolve, reject) => {
    oauth2
      .initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        callback: (res) => (res.access_token ? resolve(res.access_token) : reject(new Error("Bạn đã huỷ đăng nhập Google."))),
        error_callback: () => reject(new Error("Bạn đã đóng cửa sổ đăng nhập Google.")),
      })
      .requestAccessToken();
  });
}

let fbReady = false;
/** Mở popup Facebook, trả access token */
async function getFacebookToken(): Promise<string> {
  if (!FACEBOOK_APP_ID) throw new Error("Đăng nhập Facebook chưa được cấu hình.");
  await loadScript("https://connect.facebook.net/vi_VN/sdk.js");
  const FB = window.FB;
  if (!FB) throw new Error("Không khởi tạo được đăng nhập Facebook.");
  if (!fbReady) {
    FB.init({ appId: FACEBOOK_APP_ID, version: "v21.0", cookie: false, xfbml: false });
    fbReady = true;
  }
  return new Promise((resolve, reject) => {
    FB.login(
      (res) =>
        res.authResponse?.accessToken
          ? resolve(res.authResponse.accessToken)
          : reject(new Error("Bạn đã huỷ đăng nhập Facebook.")),
      { scope: "public_profile,email" },
    );
  });
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"
    />
  </svg>
);

interface SocialLoginButtonsProps {
  /** Đăng nhập xong: trang gọi chuyển hướng */
  onSuccess: () => void;
  onError: (message: string | null) => void;
  disabled?: boolean;
}

/** Nút "Tiếp tục với Google / Facebook": lấy access token qua popup → POST /auth/oauth → lưu phiên. */
export function SocialLoginButtons({ onSuccess, onError, disabled }: SocialLoginButtonsProps) {
  const [pending, setPending] = useState<Provider | null>(null);

  const signIn = async (provider: Provider) => {
    setPending(provider);
    onError(null);
    try {
      const accessToken = provider === "google" ? await getGoogleToken() : await getFacebookToken();
      const response = await fetch(`${API_BASE_URL}/auth/oauth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, accessToken }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Đăng nhập thất bại");
      userAuth.setTokens(data.accessToken, data.refreshToken);
      userAuth.setProfile(data.user || null);
      onSuccess();
    } catch (err) {
      onError(
        err instanceof TypeError
          ? "Không kết nối được máy chủ Wedify. Hãy kiểm tra mạng rồi thử lại."
          : err instanceof Error
            ? err.message
            : "Đăng nhập thất bại",
      );
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <Button
        size="large"
        block
        icon={<GoogleIcon />}
        loading={pending === "google"}
        disabled={disabled || (pending !== null && pending !== "google")}
        onClick={() => signIn("google")}
      >
        Google
      </Button>
      <Button
        size="large"
        block
        icon={<FacebookIcon />}
        loading={pending === "facebook"}
        disabled={disabled || (pending !== null && pending !== "facebook")}
        onClick={() => signIn("facebook")}
      >
        Facebook
      </Button>
    </div>
  );
}

/** Đường kẻ "hoặc" giữa form email và nút mạng xã hội */
export const AuthDivider = ({ label = "hoặc" }: { label?: string }) => (
  <div className="my-5 flex items-center gap-3 text-[13px] text-ink-3">
    <span className="h-px flex-1 bg-line" />
    {label}
    <span className="h-px flex-1 bg-line" />
  </div>
);
