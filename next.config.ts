import path from "node:path";
import type { NextConfig } from "next";

// Popup của antd vẽ lại không dứt khi kéo thanh trượt, giữ phím: lý do ở src/vendor/rc-portal.tsx
const PORTAL_FIX = "./src/vendor/rc-portal.tsx";

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  // Không để `next dev` / `next build` tự chèn hướng dẫn cho AI agent vào AGENTS.md (file này do dự án tự viết)
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  // Thẻ tiêu đề và ảnh chia sẻ luôn nằm sẵn trong <head>. Mặc định Next chỉ làm vậy với vài robot nó biết tên,
  // robot xem trước link của Zalo không có trong danh sách đó.
  htmlLimitedBots: /.*/,
  turbopack: { resolveAlias: { "@rc-component/portal": PORTAL_FIX } },
  // Bản Docker build bằng webpack
  webpack: (config) => {
    config.resolve.alias["@rc-component/portal$"] = path.resolve(process.cwd(), PORTAL_FIX);
    return config;
  },
  // Self-hosted Docker build (deploy/web.Dockerfile) needs a standalone server; Vercel builds are unaffected.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  async headers() {
    // Trang chỉ dành cho người đã đăng nhập, công cụ hoặc bản xem trước: không đưa lên kết quả tìm kiếm.
    // Trang thiệp cũng vậy, thẻ noindex nằm ở metadata (src/features/invitation/shareMetadata.ts).
    const noindex = [
      "/admin/:path*",
      "/dashboard/:path*",
      "/editor",
      "/preview",
      "/login",
      "/register",
      "/reset-password",
      "/verify-email",
      "/led/:path*",
      "/blog/preview/:id",
      "/templates/:id/preview",
    ].map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex" }] }));

    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Khung xem trước trong editor nhúng trang cùng tên miền nên vẫn cho "self"
          {
            key: "Content-Security-Policy",
            value: [
              "frame-ancestors 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://accounts.google.com https://www.facebook.com",
            ].join("; "),
          },
          // Cửa sổ đăng nhập Google / Facebook vẫn liên lạc được với trang
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
      // Ảnh trong public không có mã băm ở tên file: giữ 1 ngày, sau đó vừa dùng bản cũ vừa tải bản mới
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/assets/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      ...noindex,
    ];
  },
  async rewrites() {
    const imageDirectories = [
      "blocks",
      "crop-shapes",
      "decor",
      "effects",
      "graphics",
      "stock",
      "widgets",
    ];

    return [
      ...imageDirectories.flatMap((directory) => [
        {
          source: `/${directory}/:path*`,
          destination: `/assets/images/${directory}/:path*`,
        },
        {
          source: `/assets/${directory}/:path*`,
          destination: `/assets/images/${directory}/:path*`,
        },
      ]),
      {
        source: "/fonts/:path*",
        destination: "/assets/fonts/:path*",
      },
      {
        source: "/logo-web.png",
        destination: "/assets/images/brand/logo-web.png",
      },
      {
        source: "/avatar.jpg",
        destination: "/assets/images/brand/avatar.jpg",
      },
      {
        source: "/logo.png",
        destination: "/assets/images/brand/logo.png",
      },
      ...["file", "globe", "next", "vercel", "window"].map((name) => ({
        source: `/${name}.svg`,
        destination: `/assets/images/misc/${name}.svg`,
      })),
      // Nhạc thư viện: đọc qua cùng tên miền để ghép được vào file MP4 (src/features/led/videoMusic.ts)
      {
        source: "/media/library/:file(SoundHelix-Song-\\d+\\.mp3)",
        destination: "https://www.soundhelix.com/examples/mp3/:file",
      },
    ];
  },
};

export default nextConfig;
