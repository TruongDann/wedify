import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Không để `next dev` / `next build` tự chèn hướng dẫn cho AI agent vào AGENTS.md (file này do dự án tự viết)
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  // Self-hosted Docker build (deploy/web.Dockerfile) needs a standalone server; Vercel builds are unaffected.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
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
