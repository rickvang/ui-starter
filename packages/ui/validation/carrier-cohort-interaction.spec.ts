import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("carrier comparison adds and swaps candidates with keyboard-operable controls", async ({ page }) => {
    await openStory(page, "patterns-operations-carrier-offer-comparison--carrier-offers");
    const comparison = page.getByRole("region", { name: "Carrier offer comparison" });
    const carrierSelect = comparison.getByLabel("Add carrier");
    await carrierSelect.focus();
    await carrierSelect.selectOption("cedar");
    await carrierSelect.press("Tab");
    const add = comparison.getByRole("button", { name: "Add carrier" });
    await expect(add).toBeFocused();
    await add.press("Enter");

    const table = comparison.getByRole("table");
    await expect(table.locator("thead [data-carrier]")).toHaveText(["Northstar ParcelSeattle · regional", "Beacon FreightDenver · national", "Cedar RelayPortland · regional"]);
    await expect(add).toBeDisabled();
    await expect(table.locator('[data-criterion="price"]').nth(0)).toContainText("Best · tie");
    await expect(table.locator('[data-criterion="price"]').nth(1)).toContainText("Best · tie");
    await expect(table.locator('[data-criterion="price"]').nth(2)).toHaveText("Not quoted");

    const swap = comparison.getByRole("button", { name: "Swap carrier order" });
    await swap.focus();
    await swap.press("Enter");
    await expect(swap).toBeFocused();
    await expect.poll(() => table.locator("thead [data-carrier]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-carrier"))))
        .toEqual(["cedar", "beacon", "northstar"]);

    const bestToggle = comparison.getByRole("checkbox", { name: "Mark best in each row" });
    await bestToggle.focus();
    await bestToggle.press("Space");
    await expect(table.locator('[data-criterion="price"]').filter({ hasText: "Best" })).toHaveCount(0);

    const scrollFrame = comparison.getByRole("region", { name: "Scrollable carrier comparison" });
    const dimensions = await scrollFrame.evaluate((element) => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth }));
    if (page.viewportSize()!.width < 700) expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);
    else expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    await expect(table.locator("tbody th[scope=row]").first()).toHaveCSS("position", "sticky");
});

test("dispatch age-by-cohort matrix shows denominators and follows the selected hub", async ({ page }) => {
    await openStory(page, "patterns-dispatch-health--cohort-review");
    const matrix = page.getByRole("table", { name: "Shipment age bands by booking cohort, showing count out of each filtered cohort total." });
    await expect(matrix.getByRole("row", { name: /0–1 days/ }).getByRole("cell")).toHaveText(["1 of 2 (50%)", "1 of 3 (33%)"]);
    await expect(matrix.locator('[data-cohort="2024-02-03"]')).toContainText("2 booked");
    await expect(matrix.locator('[data-cohort-cell="2024-02-10:4+"]')).toHaveText("1 of 3 (33%)");

    const hub = page.getByRole("combobox", { name: "Dispatch hub" });
    await hub.selectOption("North");
    await expect(matrix.locator('[data-cohort="2024-02-03"]')).toContainText("2 booked");
    await expect(matrix.locator('[data-cohort="2024-02-10"]')).toContainText("0 booked");
    await expect(matrix.locator('[data-cohort-cell="2024-02-10:0-1"]')).toHaveText("No bookings");

    const scrollFrame = page.getByRole("region", { name: "Scrollable age and cohort matrix" });
    const dimensions = await scrollFrame.evaluate((element) => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth }));
    if (page.viewportSize()!.width < 700) expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);
    else expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    await expect(matrix.locator("tbody th[scope=row]").first()).toHaveCSS("position", "sticky");
});
