import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("position one artboard layer by keyboard without moving another layer", async ({ page }) => {
    await openStory(page, "patterns-editing-dock-label-layout--position-layers");
    const x = page.getByRole("slider", { name: "Horizontal position" });
    await expect(x).toBeVisible({ timeout: 15_000 });
    await x.focus(); await x.press("ArrowRight");
    await expect(page.locator("output")).toHaveText("25 px from left, 18 px from top");
    await page.getByRole("combobox", { name: "Selected layer" }).selectOption("dock");
    await expect(x).toHaveValue("108");
    await page.getByRole("combobox", { name: "Artboard zoom" }).selectOption("1.5");
    const art = page.getByRole("region", { name: "Dock label artboard" });
    const dock = art.getByRole("button", { name: "Dock B" });
    await expect(dock).toHaveCSS("left", "108px");
    await art.getByRole("button", { name: "Aisle 4" }).click();
    await expect(x).toHaveValue("25");
    const box = await art.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("a reviewer navigates source files and checks their inspector by keyboard", async ({ page }) => {
    await openStory(page, "patterns-editing-configuration-review--inspect-source");
    const tree = page.getByRole("tree", { name: "Configuration files" });
    const active = tree.getByRole("treeitem", { name: "labels.json", exact: true });
    await active.focus(); await active.press("ArrowDown"); await page.keyboard.press("Enter");
    await expect(page.getByRole("article", { name: "Source of theme.json" })).toContainText('"ready": true');
    const inspector = page.getByText("File inspector", { exact: true });
    await inspector.focus(); await inspector.press("Enter");
    await expect(page.getByText("theme.json · 1 line · JSON")).toBeVisible();
    if (page.viewportSize()!.width > 639) {
        const split = page.getByRole("separator", { name: "File navigator width" });
        await split.focus(); await split.press("ArrowRight");
        await expect(split).toHaveAttribute("aria-valuenow", "38");
    }
});

test("inspect a filtered incident from the queue and return on a phone", async ({ page }) => {
    await openStory(page, "patterns-operations-incident-triage--inspect-queue");
    const input = page.getByRole("searchbox", { name: "Find incident" });
    await input.fill("cold");
    const open = page.getByRole("button", { name: "Inspect Cold chain delay" });
    await open.focus(); await open.press("Enter");
    const detail = page.getByRole("article", { name: "Incident details" });
    await expect(detail).toContainText("Owner: North dispatch");
    if (page.viewportSize()!.width <= 639) {
        const sheet = page.getByRole("dialog", { name: "Inspect incident" });
        await expect(sheet).toBeVisible();
        await page.keyboard.press("Escape"); await expect(open).toBeFocused();
    } else {
        const split = page.getByRole("separator", { name: "Incident queue width" });
        await split.focus(); await split.press("ArrowLeft"); await expect(split).toHaveAttribute("aria-valuenow", "59");
    }
    await expect(input).toHaveValue("cold");
});
