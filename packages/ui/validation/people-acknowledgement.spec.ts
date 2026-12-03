import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("people disclosed by keyboard retain their names and presence", async ({ page }) => {
    await openStory(page, "components-avatar--review-coverage");
    const group = page.getByRole("group", { name: "Review coverage" });
    await expect(group.getByRole("img", { name: "Ari Lane, available" })).toBeVisible();
    const more = group.locator("summary");
    await more.focus();
    await more.press("Enter");
    const rest = group.getByRole("list", { name: "Additional people" });
    await expect(rest.getByRole("listitem")).toContainText(["Lee Tran, offline", "Jo Ellis, available"]);
    const box = await group.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    await more.press("Space");
    await expect(rest).toBeHidden();
    await expect(more).toBeFocused();
});

test("urgent release keeps focus on safe actions and announces the explicit result", async ({ page }) => {
    await openStory(page, "layout-overlays--confirm-release");
    const trigger = page.getByRole("button", { name: "Release reservation" });
    await trigger.focus();
    await trigger.press("Enter");
    const alert = page.getByRole("alertdialog", { name: "Release this reservation?" });
    await expect(alert).toHaveAccessibleDescription("Another dispatcher can claim the reserved appointment.");
    const cancel = alert.getByRole("button", { name: "Cancel" });
    const release = alert.getByRole("button", { name: "Release", exact: true });
    await expect(cancel).toBeFocused();
    await cancel.press("Shift+Tab");
    await expect(release).toBeFocused();
    await release.press("Tab");
    await expect(cancel).toBeFocused();
    await cancel.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(page.getByRole("status")).toHaveText("Reservation held.");
    await trigger.click(); await release.click();
    await expect(trigger).toBeFocused();
    await expect(page.getByRole("status")).toHaveText("Reservation released.");
});
