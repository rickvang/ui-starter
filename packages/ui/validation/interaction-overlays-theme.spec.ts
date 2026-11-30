import { expect, test } from "@playwright/test";
import { expectWithinViewport, openStory } from "./interaction-helpers";

test("Dialog closes on Escape, returns focus, and fits the viewport", async ({ page }) => {
    await openStory(page, "layout-overlays--dialog");
    const opener = page.getByRole("button", { name: "Remove" });
    await opener.click();

    const dialog = page.getByRole("dialog", { name: "Remove North" });
    await expect(dialog).toBeVisible();
    const box = await expectWithinViewport(page, '[role="dialog"]');
    expect(box.width).toBeLessThanOrEqual(384);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
});

test("Drawer closes on Escape, returns focus, and fits the viewport", async ({ page }) => {
    await openStory(page, "layout-overlays--drawer");
    const opener = page.getByRole("button", { name: "Open" });
    await opener.click();

    const drawer = page.getByRole("dialog", { name: "Alex Kim" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveCSS("translate", "0px");
    const box = await expectWithinViewport(page, '[role="dialog"]');
    expect(box.width).toBeLessThanOrEqual(384);
    await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();
});

test("Select consumes distinct light and dark semantic surface and ink tokens", async ({ page }) => {
    await openStory(page, "components-select--stacked", "light");
    const light = await page.getByLabel("Role").evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, ink: style.color, line: style.borderColor };
    });
    await expect(page.locator("html")).not.toHaveClass(/dark/);

    await openStory(page, "components-select--stacked", "dark");
    const dark = await page.getByLabel("Role").evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, ink: style.color, line: style.borderColor };
    });
    await expect(page.locator("html")).toHaveClass(/dark/);

    expect(dark.background).not.toBe(light.background);
    expect(dark.ink).not.toBe(light.ink);
    expect(dark.line).not.toBe(light.line);
});
