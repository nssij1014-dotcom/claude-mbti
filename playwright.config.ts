import { defineConfig, devices } from "@playwright/test";

// E2E는 별도 PGlite 폴더를 쓰는 프로덕션 서버(포트 3200)에서 실행한다. 사전에 npm run build 필요.
const PORT = 3200;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: process.env.PW_CHANNEL ?? "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], channel: process.env.PW_CHANNEL ?? "chrome" } },
    { name: "desktop", use: { viewport: { width: 1280, height: 900 } }, testMatch: /a11y|desktop/ },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { PGLITE_DIR: ".data/e2e" },
    timeout: 60_000,
  },
});
