import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("ui-058 tree navigates, expands, selects, typeaheads, and clears", async ({ page }) => {
    await openStory(page, "components-tree--default");
    const tree = page.getByRole("tree", { name: "Workspace documents" });
    const planning = tree.locator('[role="treeitem"][data-node-id="planning"]');
    const roadmap = tree.locator('[role="treeitem"][data-node-id="roadmap"]');
    const budget = tree.locator('[role="treeitem"][data-node-id="budget"]');
    const operations = tree.locator('[role="treeitem"][data-node-id="operations"]');

    await roadmap.focus();
    await expect(roadmap).toHaveAttribute("tabindex", "0");
    await expect(tree.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press("ArrowUp");
    await expect(planning).toBeFocused();
    await expect(planning).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(planning).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ArrowRight");
    await expect(planning).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    await expect(roadmap).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(budget).toBeFocused();
    await page.keyboard.press("Home");
    await expect(planning).toBeFocused();
    await page.keyboard.press("r");
    await expect(roadmap).toBeFocused();
    await page.keyboard.press("Home");
    await page.keyboard.press("End");
    await expect(operations).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(operations).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowRight");
    const runbook = tree.locator('[role="treeitem"][data-node-id="runbook"]');
    await expect(runbook).toBeFocused();
    await page.keyboard.press(" ");
    await expect(runbook).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("status")).toHaveText("Selected Runbook.docx.");

    await planning.locator(":scope > div").first().click();
    await expect(planning).toHaveAttribute("aria-selected", "true");
    await planning.getByRole("button", { name: /^Collapse Planning$/ }).click();
    await expect(planning).toHaveAttribute("aria-expanded", "false");
    await expect(tree.locator('[role="treeitem"][data-node-id="roadmap"]')).toHaveCount(0);
    await expect(planning).toHaveAttribute("aria-selected", "true");
    await planning.getByRole("button", { name: /^Expand Planning$/ }).click();
    await expect(planning).toHaveAttribute("aria-expanded", "true");
    await expect(roadmap).toBeVisible();
    await expect(planning).toHaveAttribute("aria-selected", "true");

    await page.getByRole("button", { name: "Clear selection" }).click();
    await expect(tree.locator('[role="treeitem"][aria-selected="true"]')).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveText("Selection cleared.");

    await roadmap.focus();
    const hideRoadmap = page.getByRole("button", { name: "Hide Roadmap file" });
    await hideRoadmap.evaluate((button) => (button as HTMLButtonElement).click());
    await expect(tree.locator('[role="treeitem"][data-node-id="roadmap"]')).toHaveCount(0);
    await expect(planning).toBeFocused();

    await page.getByRole("button", { name: "Restore Roadmap file" }).click();
    await roadmap.focus();
    await page.getByRole("button", { name: "Hide Roadmap file" }).click();
    await expect(page.getByRole("button", { name: "Restore Roadmap file" })).toBeFocused();
});

test("ui-059 and ui-060 toolbar roves focus and keeps measured actions reachable through resize", async ({ page }) => {
    await openStory(page, "components-toolbar--default");
    const toolbar = page.getByRole("toolbar", { name: "Document actions" });
    const more = toolbar.getByRole("button", { name: "More actions" });
    const move = toolbar.locator('button[data-toolbar-action="move"]');

    await page.setViewportSize({ width: 375, height: 812 });
    await expect(more).toBeVisible();
    await move.focus();
    await page.keyboard.press("End");
    await expect(more).toBeFocused();
    await page.keyboard.press("ArrowDown");
    const menu = toolbar.getByRole("menu", { name: "More actions" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitem", { name: "Delete document" })).toBeDisabled();
    await menu.getByRole("menuitem", { name: "Move to Archive" }).click();
    await expect(page.getByRole("status")).toContainText("Folder: Archive");
    await expect(menu).toHaveCount(0);
    await expect(more).toBeFocused();

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(more).toHaveCount(0);
    await expect(move).toBeFocused();
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(more).toBeVisible();
    await expect(move).toBeFocused();

    await toolbar.evaluate((element) => { element.setAttribute("dir", "rtl"); });
    await page.keyboard.press("ArrowLeft");
    await expect(toolbar.getByRole("button", { name: "Mark reviewed" })).toBeFocused();
    await toolbar.evaluate((element) => { element.removeAttribute("dir"); });

    await page.setViewportSize({ width: 1440, height: 900 });
    await move.focus();
    await page.getByRole("button", { name: "Toggle move availability" }).evaluate((button) => (button as HTMLButtonElement).click());
    await expect(move).toBeDisabled();
    const review = toolbar.getByRole("button", { name: "Mark reviewed" });
    await expect(review).toBeFocused();

    const copyAction = toolbar.getByRole("button", { name: "Mark local copy ready" });
    await copyAction.focus();
    const toggleCopy = page.getByRole("button", { name: "Toggle local-copy action" });
    await toggleCopy.evaluate((button) => (button as HTMLButtonElement).click());
    await expect(copyAction).toHaveCount(0);
    await expect(review).toBeFocused();

    await toggleCopy.focus();
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(toggleCopy).toBeFocused();
});

test("ui-061 overflow Tabs keeps the selected section visible and updates its panel", async ({ page }) => {
    await openStory(page, "components-tabs--overflow");
    await page.setViewportSize({ width: 375, height: 812 });

    const tabs = page.getByRole("tablist", { name: "Document details" });
    const more = page.getByRole("button", { name: "More sections" });
    await expect(more).toBeVisible();
    const overview = page.getByRole("tabpanel", { name: "Overview" });
    await more.focus();
    await overview.focus();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(more).toHaveCount(0);
    await expect(overview).toBeFocused();
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(more).toBeVisible();
    await expect(overview).toBeFocused();
    await more.click();
    const menu = page.getByRole("menu", { name: "More sections" });
    await expect(menu.getByRole("menuitem", { name: "Related files" })).toBeVisible();
    await menu.getByRole("menuitem", { name: "Related files" }).click();

    const selectedTab = tabs.getByRole("tab", { name: "Related files" });
    await expect(selectedTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", { name: "Related files" })).toBeVisible();
    await expect(more).toBeFocused();
});

test("document library moves a selected document between named folders", async ({ page }) => {
    await openStory(page, "patterns-document-library--default");
    const tree = page.getByRole("tree", { name: "Document folders" });
    const timeline = tree.locator('[role="treeitem"][data-node-id="timeline"]');
    await timeline.click();

    await expect(page.getByRole("heading", { name: "Delivery timeline.xlsx" })).toBeVisible();
    await expect(page.getByText("Folder: Published · Reviewed")).toBeVisible();
    await page.getByRole("button", { name: "Move to Drafts" }).click();
    await expect(page.getByText("Folder: Drafts · Reviewed")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Delivery timeline.xlsx moved to Drafts.");
    await expect(tree.locator('[role="treeitem"][data-node-id="timeline"]')).toHaveAttribute("aria-selected", "true");
});
