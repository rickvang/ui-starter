import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("remote route suggestions replace stale queries and report loading or request errors", async ({ page }) => {
    await openStory(page, "patterns-operations-shipment-investigation--structured-search");
    const route = page.getByRole("combobox", { name: "Route" });

    await route.fill("Seattle");
    await expect(page.getByRole("status").filter({ hasText: "Loading suggestions" })).toBeVisible();
    await route.fill("Portland");
    const listbox = page.getByRole("listbox", { name: "Route options" });
    await expect(listbox.getByRole("option")).toHaveCount(1);
    await expect(listbox.getByRole("option", { name: /Portland → Boise/ })).toBeVisible();
    await expect(listbox.getByRole("option", { name: /Seattle → Denver/ })).toHaveCount(0);
    await route.fill("offline");
    await expect(page.getByRole("alert")).toHaveText("Route suggestions are unavailable.");
});

test("shipment search, independent filter chips, native selection and summary stay aligned", async ({ page }) => {
    await openStory(page, "patterns-operations-shipment-investigation--structured-search");
    const grid = page.getByRole("grid", { name: "Shipment report" });
    const route = page.getByRole("combobox", { name: "Route" });

    await route.fill("Seattle");
    await expect(page.getByRole("listbox", { name: "Route options" }).getByRole("option", { name: /Seattle → Denver/ })).toBeVisible();
    await route.press("ArrowDown");
    await route.press("Enter");
    await expect(route).toHaveValue("Seattle → Denver");
    await expect(grid.getByRole("row").filter({ hasText: "SH-1042" })).toBeVisible();
    await expect(grid.getByRole("gridcell").filter({ hasText: "Weather hold" })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1060" })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1051" })).toHaveCount(0);
    const fullSummary = grid.getByRole("row", { name: "Shipment report summary" });
    await expect(fullSummary).toBeVisible();
    await expect(fullSummary.getByRole("gridcell").nth(0)).toHaveText("2 shipments");
    await expect(fullSummary.getByRole("gridcell").nth(2)).toHaveText("Σ $50,150");

    await page.getByRole("button", { name: "Delayed" }).click();
    await expect(page.getByText("1 of 4 shipments", { exact: true })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1042" })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1060" })).toHaveCount(0);
    const filteredSummary = grid.getByRole("row", { name: "Shipment report summary" });
    await expect(filteredSummary.getByRole("gridcell").nth(0)).toHaveText("1 shipment");
    await expect(filteredSummary.getByRole("gridcell").nth(2)).toHaveText("Σ $18,400");

    await page.getByRole("checkbox", { name: "Select SH-1042 · Northstar tools" }).focus();
    await page.keyboard.press("Space");
    await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Mark for review" }).click();
    await expect(page.getByRole("status").filter({ hasText: "1 shipment marked for local review." })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1042" })).toContainText("Flagged for review");
    await page.getByRole("button", { name: "Delivered" }).click();
    await expect(page.getByText("2 of 4 shipments", { exact: true })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "SH-1060" })).not.toContainText("Flagged for review");
    await page.getByRole("button", { name: "Clear route filter" }).click();
    await expect(route).toHaveValue("");
    await expect(page.getByText("3 of 4 shipments", { exact: true })).toBeVisible();
});

test("shipment report error retries successfully without clearing the search query", async ({ page }) => {
    await openStory(page, "patterns-operations-shipment-investigation--structured-search");
    const search = page.getByRole("searchbox", { name: "Search shipment or note" });
    await page.getByRole("button", { name: "Refresh report" }).click();
    await expect(page.getByRole("status", { name: "Loading records" }).first()).toBeVisible();
    await expect(page.getByRole("grid", { name: "Shipment report" }).getByRole("row").filter({ hasText: "SH-1042" })).toBeVisible();
    await search.fill("Northstar");
    await page.getByRole("button", { name: "Show report error" }).click();
    await expect(page.getByRole("alert")).toHaveText("Shipment report could not load. Retry to try again.");
    await page.getByRole("button", { name: "Retry report" }).click();
    await expect(page.getByRole("grid", { name: "Shipment report" }).getByRole("row").filter({ hasText: "SH-1042" })).toBeVisible();
    await expect(search).toHaveValue("Northstar");
    await expect(page.getByRole("status").filter({ hasText: "1 of 4 shipments" })).toBeVisible();
});

test("shipment search announces a zero-result state", async ({ page }) => {
    await openStory(page, "patterns-operations-shipment-investigation--structured-search");
    await page.getByRole("searchbox", { name: "Search shipment or note" }).fill("no matching shipment");
    await expect(page.getByRole("status").filter({ hasText: "0 of 4 shipments" })).toBeVisible();
    await expect(page.getByText("No shipments match this investigation.", { exact: true })).toBeVisible();
});

test("grouped command palette names its groups and invokes the active command", async ({ page }) => {
    await openStory(page, "modules-command-palette--grouped-shipment-actions");
    await page.getByRole("button", { name: "Commands" }).click();
    const dialog = page.getByRole("dialog", { name: "Shipment commands" });
    const input = dialog.getByRole("combobox", { name: "Search commands" });
    await expect(dialog.getByRole("group", { name: "Shipment" })).toBeVisible();
    await expect(dialog.getByRole("group", { name: "Report" })).toBeVisible();
    await expect(dialog.getByText("Type to search · ↑↓ move · Enter run · Esc close")).toBeVisible();
    await input.press("ArrowDown");
    await expect(dialog.getByRole("option", { name: "Show exceptions" })).toHaveAttribute("aria-selected", "true");
    await input.fill("exceptions");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "Shipment exceptions shown" })).toBeVisible();
});

test("grouped command palette Escape closes and restores trigger focus", async ({ page }) => {
    await openStory(page, "modules-command-palette--grouped-shipment-actions");
    const trigger = page.getByRole("button", { name: "Commands" });
    await trigger.click();
    await page.getByRole("combobox", { name: "Search commands" }).press("Escape");
    await expect(page.getByRole("dialog", { name: "Shipment commands" })).toHaveCount(0);
    await expect(trigger).toBeFocused();
});
