import { test, expect } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("report export exposes separate keyboard actions and returns focus to the alternatives trigger", async ({ page }) => {
    await openStory(page, "components-split-button--export-report");
    const primary = page.getByRole("button", { name: "Export CSV" });
    const more = page.getByRole("button", { name: "Other formats" });
    await primary.focus();
    await primary.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Selected format: CSV");
    await primary.press("Tab");
    await expect(more).toBeFocused();
    await more.press("ArrowDown");
    await page.getByRole("menuitem", { name: "Export JSON" }).press("Enter");
    await expect(page.getByRole("status")).toHaveText("Selected format: JSON");
    await expect(more).toBeFocused();
});
