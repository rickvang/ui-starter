import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("an editor can move a work item and continue from it in the destination column", async ({ page }) => {
    await openStory(page, "patterns-publication-board--move-work");
    const draft = page.getByRole("region", { name: "Draft", exact: true });
    const toolbar = draft.getByRole("toolbar", { name: "Move Installation guide" });
    const move = toolbar.getByRole("button", { name: "Move to In review", exact: true });
    await expect(move).toBeVisible({ timeout: 15_000 });
    await move.focus(); await move.press("Enter");
    const queue = page.getByRole("region", { name: "In review", exact: true });
    const moved = queue.getByRole("heading", { name: "Installation guide" });
    await expect(moved).toBeFocused();
    await expect(draft.getByRole("heading", { name: "Installation guide" })).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveText("Installation guide moved to In review.");
    await moved.press("Tab");
    await expect(queue.getByRole("toolbar", { name: "Move Installation guide" }).getByRole("button", { name: "Move to Draft" })).toBeFocused();
    const published = await page.getByRole("region", { name: "Published" }).boundingBox();
    expect(published!.x + published!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
