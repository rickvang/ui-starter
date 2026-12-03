import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("ui-078 repository report sorts siblings, prunes branches, and opens a selected file", async ({ page }) => {
    await openStory(page, "patterns-repository-review--inspect-changes");
    const tree = page.getByRole("tree", { name: "Repository hierarchy" });
    const browser = page.locator('section[aria-label="Repository browser"]:visible');
    const packages = tree.locator('[role="treeitem"][data-node-id="northstar/packages"]');
    await expect(packages).toContainText("4 files · latest 2026-12-01");

    const root = tree.locator('[role="treeitem"][data-node-id="northstar"]');
    const children = root.locator(':scope > [role="group"] > [role="treeitem"]');
    await expect(children.nth(0)).toHaveAttribute("data-node-id", "northstar/apps");
    await browser.getByLabel("Sort siblings").selectOption("recent");
    await expect(children.nth(0)).toHaveAttribute("data-node-id", "northstar/docs");

    await browser.getByLabel("Search repository").fill("toolbar.tsx");
    await expect(tree.locator('[role="treeitem"][data-node-id="northstar/packages/ui/src/components/navigation/toolbar.tsx"]')).toBeVisible();
    await expect(tree.locator('[role="treeitem"][data-node-id="northstar/apps"]')).toHaveCount(0);
    await expect(tree.locator('[role="treeitem"][data-node-id="northstar/docs"]')).toHaveCount(0);

    await browser.getByLabel("Search repository").fill("");
    const treeFile = tree.locator('[role="treeitem"][data-node-id="northstar/packages/ui/src/components/navigation/tree.tsx"]');
    await treeFile.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(tree.locator('[role="treeitem"][data-node-id="northstar/packages/ui/src/components/navigation"]')).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await expect(treeFile).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.getByRole("article", { name: "Selected file inspector" }).getByRole("heading", { name: "tree.tsx" })).toBeVisible();
    await expect(page.getByRole("article", { name: "Selected file inspector" }).getByText("d11b0a2", { exact: false })).toBeVisible();

    const report = page.getByRole("grid", { name: /Revision report for navigation/ });
    await expect(report).toContainText("toolbar.tsx");
    await expect(report).toContainText("tree.tsx");
});

test("repository inspector adapts to mobile and has an adjustable desktop split", async ({ page }) => {
    await openStory(page, "patterns-repository-review--inspect-changes");
    const inspector = page.getByRole("article", { name: "Selected file inspector" });

    if (page.viewportSize()!.width < 1024) {
        await expect(page.getByRole("separator", { name: "Repository and inspector panes" })).toHaveCount(0);
        await expect(inspector).toBeVisible();
        const bounds = await inspector.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    } else {
        const separator = page.getByRole("separator", { name: "Repository and inspector panes" });
        await expect(separator).toHaveAttribute("aria-valuenow", "58");
        await separator.focus();
        await page.keyboard.press("ArrowRight");
        await expect(separator).toHaveAttribute("aria-valuenow", "63");
        await expect(inspector).toBeVisible();
    }
});
