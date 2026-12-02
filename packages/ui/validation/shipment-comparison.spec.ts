import { test, expect } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("compare the exact signed values by keyboard and preserve zero and missing data", async ({ page }) => {
    await openStory(page, "patterns-compare-shipment-backlog--reporting-windows");
    const summary = page.getByText("View data table", { exact: true });
    await summary.focus();
    await summary.press("Enter");
    const table = page.getByRole("table", { name: "Change in open shipments data" });
    const delayed = table.getByRole("row", { name: /Delayed/ });
    await expect(delayed.getByRole("cell")).toHaveText(["-3", "2"]);
    await expect(table.getByRole("row", { name: /Waiting for collection/ }).getByRole("cell")).toHaveText(["0", "Unavailable"]);
    const week = page.getByRole("radio", { name: "This week" });
    await week.focus(); await week.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "This month" })).toBeFocused();
    await expect(delayed.getByRole("cell")).toHaveText(["1", "-4"]);
    const bounds = await table.boundingBox();
    expect(bounds!.width + bounds!.x).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("both chart series resolve to distinct roles in each color mode", async ({ page }) => {
    const all: string[][] = [];
    for (const theme of ["light", "dark"] as const) {
        await openStory(page, "modules-comparison-bars--signed-counts", theme);
        await expect(page.getByRole("figure", { name: "Change in open shipments" })).toBeVisible({ timeout: 15_000 });
        const colors = await page.locator(".bg-series-first, .bg-series-second").evaluateAll(nodes => [...new Set(nodes.map(n => getComputedStyle(n).backgroundColor))]);
        expect(colors).toHaveLength(2);
        expect(colors).not.toContain("rgba(0, 0, 0, 0)");
        all.push(colors);
    }
    expect(all[0]).not.toEqual(all[1]);
});
