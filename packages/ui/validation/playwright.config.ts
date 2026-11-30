import { defineConfig, devices } from "@playwright/test";
import { fileURLToPath } from "node:url";

const storybookUrl = "http://127.0.0.1:6127";

export default defineConfig({
    testDir: ".",
    testMatch: "*.spec.ts",
    timeout: 60_000,
    fullyParallel: true,
    workers: 2,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? "github" : "list",
    use: {
        baseURL: storybookUrl,
        browserName: "chromium",
        trace: "retain-on-failure",
    },
    projects: [
        {
            name: "mobile-375",
            use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 } },
        },
        {
            name: "desktop-1440",
            use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
        },
    ],
    webServer: {
        command: "bunx --no-install storybook dev --host 127.0.0.1 --port 6127 --ci --no-open --exact-port",
        cwd: fileURLToPath(new URL("../", import.meta.url)),
        url: storybookUrl,
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
