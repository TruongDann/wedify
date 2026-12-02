"use client";

import { useState } from "react";
import { Button } from "antd";
import { userAuth } from "@/lib/auth";
import { FacebookIcon, GoogleIcon } from "./ProviderIcons";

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
