import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("combobox filters options, selects with the keyboard, and cancels search with Escape", async ({ page }) => {
    await openStory(page, "components-combobox--controlled");
    const role = page.getByRole("combobox", { name: "Role" });

    await role.fill("edi");
    const listbox = page.getByRole("listbox", { name: "Role options" });
    await expect(listbox.getByRole("option")).toHaveCount(1);
    await expect(listbox.getByRole("option", { name: "Editor" })).toBeVisible();
    await role.press("ArrowDown");
    await role.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "Selected value: Editor" })).toBeVisible();
    await expect(role).toHaveValue("Editor");

    await role.fill("no matching role");
    await expect(page.getByRole("status").filter({ hasText: "No matching options." })).toBeVisible();
    await role.press("Escape");
    await expect(role).toHaveValue("Editor");
    await expect(role).toHaveAttribute("aria-expanded", "false");
});

test("combobox skips disabled options during keyboard selection", async ({ page }) => {
    await openStory(page, "components-combobox--controlled");
    const role = page.getByRole("combobox", { name: "Role" });
    await role.focus();
    await role.press("ArrowDown");
    await role.press("ArrowDown");
    await role.press("ArrowDown");
    await role.press("Enter");
    await expect(page.getByText("Selected value: Viewer", { exact: true })).toBeVisible();
});

test("recipient picker avoids duplicates, reports local changes, and restores input focus after removal", async ({ page }) => {
    await openStory(page, "patterns-recipient-selection--local-preview");
    const input = page.getByRole("combobox", { name: "Recipients" });

    await expect(page.getByText("Recipients: Alex Kim", { exact: true })).toBeVisible();
    await input.fill("Jordan");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(page.getByText("Recipients: Alex Kim, Jordan Lee", { exact: true })).toBeVisible();
    await input.press("ArrowDown");
    await expect(page.getByRole("listbox", { name: "Recipients options" }).getByRole("option", { name: "Alex Kim" })).toHaveCount(0);
    await input.press("Escape");

    await page.getByRole("button", { name: "Remove Alex Kim" }).click();
    await expect(page.getByText("Recipients: Jordan Lee", { exact: true })).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await page.getByRole("button", { name: "Remove Jordan Lee" }).click();
    await expect(page.getByText("No recipients selected.", { exact: true })).toBeVisible();
});

test("a segmented field commits one native value and arrow keys skip unavailable choices", async ({ page }) => {
    await openStory(page, "components-radio--segmented");
    const group = page.getByRole("group", { name: "Dispatch period" });
    const week = group.getByRole("radio", { name: "Week" });
    const month = group.getByRole("radio", { name: "Month" });
    await expect(week).toBeChecked();
    await expect(group.getByRole("radio", { name: "Closed" })).toBeDisabled();
    await week.focus();
    await week.press("ArrowRight");
    await expect(month).toBeFocused();
    await expect(month).toBeChecked();
    await expect(week).not.toBeChecked();
});

test("a required named combobox submits the committed identity through native FormData", async ({ page }) => {
    await openStory(page, "components-combobox--controlled");
    const field = page.getByRole("combobox", { name: "Role" });
    await field.fill("edi");
    expect(await field.evaluate((node: HTMLInputElement) => node.checkValidity())).toBe(false);
    await field.press("ArrowDown");
    await field.press("Enter");
    await expect(field).toHaveValue("Editor");
    await field.fill("another search");
    const ids = await field.evaluate((node: HTMLInputElement) => new FormData(node.form!).getAll("role"));
    expect(ids).toEqual(["editor"]);
    await field.press("Escape");
    await page.getByRole("button", { name: "Save role" }).click();
    await expect(page.getByText("Saved role ID: editor")).toBeVisible();
});
