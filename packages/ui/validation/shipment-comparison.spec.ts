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
        const tracks = await page.locator('figure span[dir="ltr"]').evaluateAll(nodes => nodes.map(node => [node.getBoundingClientRect().left, node.getBoundingClientRect().width]));
        expect(tracks.length).toBeGreaterThan(1);
        expect(tracks.every(([left, width]) => left === tracks[0][0] && width === tracks[0][1])).toBe(true);
        const colors = await page.locator(".bg-series-first, .bg-series-second").evaluateAll(nodes => [...new Set(nodes.map(n => getComputedStyle(n).backgroundColor))]);
        expect(colors).toHaveLength(2);
        expect(colors).not.toContain("rgba(0, 0, 0, 0)");
        all.push(colors);
    }
    expect(all[0]).not.toEqual(all[1]);
});

test("dispatch counts, cohort progress and held shipments follow the selected hub", async ({ page }) => {
    await openStory(page, "patterns-dispatch-health--cohort-review");
    const hub = page.getByRole("combobox", { name: "Dispatch hub" });
    await expect(hub).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("2 of 5 booked shipments delivered.")).toBeVisible();
    await hub.selectOption("North");
    await expect(page.getByRole("progressbar", { name: "Delivered shipments" })).toHaveAttribute("max", "2");
    await expect(page.getByText("1 of 2 booked shipments delivered.")).toBeVisible();
    const link = page.getByRole("link", { name: "Review 1 held shipment" });
    await link.focus(); await link.press("Enter");
    await expect(page.getByRole("heading", { name: "Held shipments", exact: true })).toBeFocused();
    const grid = page.getByRole("grid", { name: "Held shipments by hub" });
    await expect(grid.getByText("N-42")).toBeVisible();
    await expect(grid.getByText("S-83")).toHaveCount(0);
});
