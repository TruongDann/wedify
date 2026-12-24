/**
 * Chạy API cho test: DB riêng (tên phải kết thúc bằng `_e2e`), bản build riêng `api/dist-e2e`.
 * Lấy máy chủ MySQL từ E2E_DATABASE_URL, không có thì từ DATABASE_URL trong api/.env nhưng đổi tên DB.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ADMIN, API_PORT, API_URL, WEB_URL } from "../env.mjs";

const apiDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../api");

function databaseUrl() {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL;
  const file = path.join(apiDir, ".env");
  const line = existsSync(file) ? readFileSync(file, "utf8").match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m) : null;
  if (!line) throw new Error("Thiếu E2E_DATABASE_URL (hoặc DATABASE_URL trong api/.env)");
  const url = new URL(line[1]);
  url.pathname = `${url.pathname}_e2e`;
  return url.toString();
}

const DATABASE_URL = databaseUrl();
if (!new URL(DATABASE_URL).pathname.endsWith("_e2e")) {
  throw new Error("Tên DB test phải kết thúc bằng _e2e để không ghi nhầm vào DB thật");
}

// Ghi đè mọi biến trong api/.env có thể gọi ra dịch vụ thật
const env = {
  ...process.env,
  DATABASE_URL,
  NODE_ENV: "test",
  PORT: String(API_PORT),
  CORS_ORIGIN: WEB_URL,
  ADMIN_CORS_ORIGIN: WEB_URL,
  APP_BASE_URL: WEB_URL,
  PUBLIC_API_URL: API_URL,
  STORAGE_ROOT: "./dist-e2e/storage",
  JWT_ACCESS_SECRET: "e2e-access-secret",
  JWT_REFRESH_SECRET: "e2e-refresh-secret",
  JWT_ACCESS_EXPIRES_IN: "15m",
  JWT_REFRESH_EXPIRES_IN: "7d",
  SEED_ADMIN_EMAIL: ADMIN.email,
  SEED_ADMIN_PASSWORD: ADMIN.password,
  PAYMENT_SANDBOX: "true",
  EMAIL_PROVIDER_URL: "",
  GOOGLE_CLIENT_ID: "",
  FACEBOOK_APP_ID: "",
  FACEBOOK_APP_SECRET: "",
  SEPAY_WEBHOOK_API_KEY: "",
};

const run = (command) => {
  const { status } = spawnSync(command, { cwd: apiDir, env, stdio: "inherit", shell: true });
  if (status !== 0) process.exit(status ?? 1);
};

rmSync(path.join(apiDir, "dist-e2e"), { recursive: true, force: true });
run("npx prisma db push --skip-generate");
run("npx tsx prisma/ensure-db.ts");
run("npx tsc -p tsconfig.build.json --outDir dist-e2e --incremental false --declaration false");

const server = spawn(process.execPath, ["dist-e2e/src/main.js"], { cwd: apiDir, env, stdio: "inherit" });
server.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill());
