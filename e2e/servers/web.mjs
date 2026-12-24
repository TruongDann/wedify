/**
 * Build và chạy website cho test vào `.next-e2e`, không đụng tới `.next` của bản đang chạy.
 * E2E_SKIP_BUILD=1: dùng lại bản build trước (khi chỉ sửa file test).
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { API_URL, WEB_PORT, WEB_URL } from "../env.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const next = path.join(root, "node_modules/next/dist/bin/next");
const DIST = ".next-e2e";

const env = {
  ...process.env,
  NEXT_DIST_DIR: DIST,
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_API_URL: API_URL,
  NEXT_PUBLIC_SITE_URL: WEB_URL,
  // Không phụ thuộc WordPress và đăng nhập mạng xã hội
  NEXT_PUBLIC_BLOG_ENABLED: "false",
  WORDPRESS_URL: "",
  WORDPRESS_SECRET: "",
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: "",
  NEXT_PUBLIC_FACEBOOK_APP_ID: "",
};

if (!(process.env.E2E_SKIP_BUILD && existsSync(path.join(root, DIST, "BUILD_ID")))) {
  const { status } = spawnSync(process.execPath, [next, "build"], { cwd: root, env, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}

const server = spawn(process.execPath, [next, "start", "-p", String(WEB_PORT)], { cwd: root, env, stdio: "inherit" });
server.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill());
