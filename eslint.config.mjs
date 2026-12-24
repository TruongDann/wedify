import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Bản build của API (nest build) - mã JS sinh ra, không lint
    "api/dist/**",
    // Bản build và báo cáo của test tự động (e2e/)
    ".next-e2e/**",
    "api/dist-e2e/**",
    "playwright-report/**",
    "test-results/**",
    // WordPress chạy trên máy (wordpress/local/setup.php)
    "wordpress/local/site/**",
    // worktree của các phiên Claude Code chạy song song
    ".claude/**",
  ]),
]);

export default eslintConfig;
