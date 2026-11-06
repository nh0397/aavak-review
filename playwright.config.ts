import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3028",
    url: "http://127.0.0.1:3028/login",
    reuseExistingServer: true,
  },
  timeout: 60000,
  use: { channel: "chrome", headless: true },
});
