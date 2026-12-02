import { expect, test } from "@playwright/test";
import { expectWithinViewport, openStory } from "./interaction-helpers";

test("tabs switch the selected section with keyboard activation", async ({ page }) => {
    await openStory(page, "components-tabs--default");
    const settings = page.getByRole("tab", { name: "Settings" });

    await expect(page.getByRole("tab", { name: "Members" })).toHaveAttribute("aria-selected", "true");
    await settings.focus();
    await settings.press("Enter");
    await expect(settings).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Project name and access.", { exact: true })).toBeVisible();
});

test("project wizard retains the entered name and access through review and back", async ({ page }) => {
    await openStory(page, "patterns-wizard--wizard");
    const next = page.getByRole("button", { name: "Next", exact: true });
    const back = page.getByRole("button", { name: "Back", exact: true });
    const name = page.getByLabel("Project name", { exact: true });
    await name.fill("Release desk");
    await next.click();
    const access = page.getByLabel("Who can open it", { exact: true });
    await access.selectOption("members");
    await next.click();
    await expect(page.getByText("Release desk is visible to members.", { exact: true })).toBeVisible();
    await back.click();
    await expect(access).toHaveValue("members");
    await back.click();
    await expect(name).toHaveValue("Release desk");
});

test("pagination changes the current page and button availability", async ({ page }) => {
    await openStory(page, "components-pagination--default");
    const pagination = page.getByRole("navigation", { name: "Pagination" });

    await expect(pagination.getByRole("button", { name: "1" })).toHaveAttribute("aria-current", "page");
    const next = pagination.getByRole("button", { name: "Next" });
    await next.focus();
    await next.press("Enter");
    await expect(pagination.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    await expect(pagination.getByRole("button", { name: "Previous" })).toBeEnabled();
});

test("shipment review opens at the end, moves back, then advances to the last page", async ({ page }) => {
    await openStory(page, "components-pagination--shipment-review-final-page");
    const pagination = page.getByRole("navigation", { name: "Pagination" });

    await expect(page.getByText("Page 3 of 3", { exact: true })).toBeVisible();
    await expect(page.getByText("Last page", { exact: true })).toBeVisible();
    await expect(pagination.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");
    await expect(pagination.getByRole("button", { name: "Next" })).toBeDisabled();
    await expectWithinViewport(page, 'nav[aria-label="Pagination"]');

    await pagination.getByRole("button", { name: "Previous" }).click();
    await expect(page.getByText("Page 2 of 3", { exact: true })).toBeVisible();
    await expect(page.getByText("SH-1043", { exact: true })).toBeVisible();
    await expect(pagination.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    await expect(pagination.getByRole("button", { name: "Next" })).toBeEnabled();

    await pagination.getByRole("button", { name: "Next" }).click();
    await expect(page.getByText("Page 3 of 3", { exact: true })).toBeVisible();
    await expect(page.getByText("Last page", { exact: true })).toBeVisible();
    await expect(page.getByText("SH-1045", { exact: true })).toBeVisible();
    await expect(pagination.getByRole("button", { name: "3" })).toHaveAttribute("aria-current", "page");
    await expect(pagination.getByRole("button", { name: "Next" })).toBeDisabled();
});

test("table search narrows visible directory rows and count", async ({ page }) => {
    await openStory(page, "modules-table--find");
    const grid = page.getByRole("grid", { name: "Directory" });
    const search = page.getByRole("searchbox", { name: "Search" });

    await search.fill("Jordan");
    await expect(grid.getByRole("row").filter({ hasText: "Jordan Lee" })).toBeVisible();
    await expect(grid.getByRole("row").filter({ hasText: "Alex Kim" })).toHaveCount(0);
    await expect(page.getByText("1 of 4 records", { exact: true })).toBeVisible();
});

test("inventory columns keep names visible, discard on Escape, and apply on OK", async ({ page }) => {
    await openStory(page, "modules-table--inventory");
    const grid = page.getByRole("grid", { name: "Inventory" });
    const columnsButton = page.getByRole("button", { name: "Columns" });
    const itemName = grid.getByRole("gridcell", { name: "Kraft packing tape", exact: true });
    const supplier = grid.getByRole("gridcell", { name: "Northstar Packaging", exact: true });

    await expect(grid.getByRole("columnheader", { name: "Name" })).toBeVisible();
    await expect(grid.getByRole("columnheader", { name: "Supplier" })).toBeVisible();
    await expect(itemName).toBeVisible();
    await expect(supplier).toBeVisible();

    await columnsButton.click();
    const chooser = page.getByRole("dialog", { name: "Columns" });
    await chooser.getByRole("checkbox", { name: "Supplier" }).uncheck();
    await page.keyboard.press("Escape");

    await expect(chooser).toHaveCount(0);
    await expect(grid.getByRole("columnheader", { name: "Name" })).toBeVisible();
    await expect(grid.getByRole("columnheader", { name: "Supplier" })).toBeVisible();
    await expect(itemName).toBeVisible();
    await expect(supplier).toBeVisible();

    await columnsButton.click();
    const reopenedChooser = page.getByRole("dialog", { name: "Columns" });
    await expect(reopenedChooser.getByRole("checkbox", { name: "Supplier" })).toBeChecked();
    await reopenedChooser.getByRole("checkbox", { name: "Supplier" }).uncheck();
    await reopenedChooser.getByRole("button", { name: "OK" }).click();

    await expect(grid.getByRole("columnheader", { name: "Name" })).toBeVisible();
    await expect(grid.getByRole("columnheader", { name: "Supplier" })).toHaveCount(0);
    await expect(itemName).toBeVisible();
    await expect(supplier).toHaveCount(0);
});

test("table selection persists while paging through the directory", async ({ page }) => {
    await openStory(page, "modules-table--select-and-act");
    const grid = page.getByRole("grid", { name: "Directory selection" });
    const selectAlex = page.getByRole("checkbox", { name: "Select Alex Kim" });

    await selectAlex.focus();
    await selectAlex.press("Space");
    await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    await expect(grid.getByRole("row").filter({ hasText: "Sam Patel" })).toBeVisible();
    await expect(page.getByText("1 selected", { exact: true })).toBeVisible();
});
