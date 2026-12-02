import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

test("settings links change sections while keeping the Storybook manager open", async ({ page }) => {
    const storyId = "patterns-workspace-administration--grouped-and-featured-settings";
    await page.goto("/?path=/story/" + storyId);
    const canvas = page.frameLocator("#storybook-preview-iframe");
    const navigation = canvas.getByRole("navigation", { name: "Workspace settings" });
    const securityGroup = navigation.locator("summary").filter({ hasText: "Security" });
    const security = navigation.getByRole("link", { name: "Login and security" });

    if (page.viewportSize()!.width === 375) {
        await securityGroup.tap();
        await security.tap();
    } else {
        await securityGroup.press("Enter");
        await security.press("Enter");
    }
    const section = canvas.getByRole("region", { name: "Login and security" });
    await expect(section.getByRole("heading", { name: "Login and security" })).toBeVisible();
    await expect(security).toHaveAttribute("aria-current", "page");

    await canvas.locator("header summary").press("Enter");
    await canvas.getByRole("navigation", { name: "Featured settings" }).getByRole("link", { name: "Plan and billing" }).press("Enter");
    await expect(canvas.getByRole("region", { name: "Plan and billing" })).toBeVisible();
    expect(new URL(page.url()).searchParams.get("path")).toBe("/story/" + storyId);
});
