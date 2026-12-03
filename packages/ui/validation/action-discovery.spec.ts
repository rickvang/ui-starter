import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("ui-002 action menu invokes an item with arrow keys and returns focus", async ({ page }) => {
    await openStory(page, "components-action-menu--default");
    const trigger = page.getByRole("button", { name: "Project actions" });

    await trigger.click();
    const menu = page.getByRole("menu", { name: "Project actions" });
    const rename = menu.getByRole("menuitem", { name: "Rename" });
    await expect(rename).toBeFocused();

    await page.keyboard.press("ArrowDown");
    const duplicate = menu.getByRole("menuitem", { name: "Duplicate" });
    await expect(duplicate).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page.getByRole("status")).toHaveText("Duplicate project");
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test("ui-048 checkable menu actions update their state and Escape restores focus", async ({ page }) => {
    await openStory(page, "components-action-menu--default");
    const trigger = page.getByRole("button", { name: "Project actions" });

    await trigger.click();
    const menu = page.getByRole("menu", { name: "Project actions" });
    const showLabels = menu.getByRole("menuitemcheckbox", { name: "Show labels" });
    await expect(showLabels).toHaveAttribute("aria-checked", "false");
    await showLabels.click();
    await expect(showLabels).toHaveAttribute("aria-checked", "true");
    await expect(showLabels).toBeFocused();
    await expect(page.getByRole("status")).toHaveText("Labels are visible.");

    const archive = menu.getByRole("menuitem", { name: "Archive" });
    await expect(archive).toBeDisabled();
    await page.keyboard.press("ArrowDown");
    await expect(menu.getByRole("menuitem", { name: "Rename" })).toBeFocused();
    await page.keyboard.press("Escape");

    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test("ui-003 command palette filters commands and runs the active match", async ({ page }) => {
    await openStory(page, "modules-command-palette--default");
    const trigger = page.getByRole("button", { name: "Commands" });
    const dialog = page.getByRole("dialog", { name: "Command palette" });

    await page.keyboard.press("Control+k");
    await expect(dialog).toHaveCount(0);
    await trigger.click();
    const search = dialog.getByRole("combobox", { name: "Search commands" });
    await expect(search).toBeFocused();
    await search.fill("project");

    const options = dialog.getByRole("listbox", { name: "Commands" }).getByRole("option");
    await expect(options).toHaveCount(2);
    await page.keyboard.press("ArrowDown");
    await expect(search).toHaveAttribute("aria-activedescendant", /open-project-settings$/);
    await page.keyboard.press("Enter");

    await expect(page.getByRole("status")).toHaveText("Project settings");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test("command palette announces empty results, skips disabled commands, and closes safely", async ({ page }) => {
    await openStory(page, "modules-command-palette--default");
    const trigger = page.getByRole("button", { name: "Commands" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Command palette" });
    const search = dialog.getByRole("combobox", { name: "Search commands" });
    const options = dialog.getByRole("listbox", { name: "Commands" }).getByRole("option");
    await search.fill("sync");
    await expect(options).toHaveCount(1);
    await expect(options.first()).toHaveAttribute("aria-disabled", "true");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("status")).toHaveText("1 command");

    await search.fill("no matching command");
    await expect(options).toHaveCount(0);
    await expect(dialog.getByRole("status")).toHaveText("No commands found.");
    await page.keyboard.press("Escape");

    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test("command palette ignores composing Enter and Escape, and closes on immediate Escape", async ({ page }) => {
    await openStory(page, "modules-command-palette--default");
    const trigger = page.getByRole("button", { name: "Commands" });
    const dialog = page.getByRole("dialog", { name: "Command palette" });
    const search = dialog.getByRole("combobox", { name: "Search commands" });

    await trigger.click();
    await expect(search).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(search).toBeFocused();
    await search.dispatchEvent("compositionstart");
    await search.dispatchEvent("keydown", { key: "Enter", code: "Enter", keyCode: 229, isComposing: true });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("status").first()).toHaveText("No command has run.");
    await search.dispatchEvent("keydown", { key: "Escape", code: "Escape", keyCode: 229, isComposing: true });
    await expect(dialog).toBeVisible();
    await search.dispatchEvent("compositionend");
    await expect(search).toBeFocused();
});

test("command palette scrolls keyboard-active results into the listbox", async ({ page }) => {
    await openStory(page, "modules-command-palette--default");
    await page.getByRole("button", { name: "Commands" }).click();

    const dialog = page.getByRole("dialog", { name: "Command palette" });
    const search = dialog.getByRole("combobox", { name: "Search commands" });
    const listbox = dialog.getByRole("listbox", { name: "Commands" });
    await search.fill("audit");
    await expect(listbox.getByRole("option")).toHaveCount(18);

    for (let index = 0; index < 17; index += 1) {
        await page.keyboard.press("ArrowDown");
    }

    await expect(search).toHaveAttribute("aria-activedescendant", /export-audit-18$/);
    await expect.poll(() => listbox.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    const activeOptionIsVisible = await listbox.evaluate((element) => {
        const activeOption = element.querySelector('[aria-selected="true"]');
        if (!activeOption) return false;
        const listBounds = element.getBoundingClientRect();
        const optionBounds = activeOption.getBoundingClientRect();
        return optionBounds.top >= listBounds.top && optionBounds.bottom <= listBounds.bottom;
    });
    expect(activeOptionIsVisible).toBe(true);
});

test("command palette leaves Home and End available for search text editing", async ({ page }) => {
    await openStory(page, "modules-command-palette--default");
    await page.getByRole("button", { name: "Commands" }).click();

    const search = page.getByRole("dialog", { name: "Command palette" }).getByRole("combobox", { name: "Search commands" });
    await search.fill("project");
    await page.keyboard.press("Home");
    await page.keyboard.type("x");
    await expect(search).toHaveValue("xproject");
    await page.keyboard.press("End");
    await page.keyboard.type("y");
    await expect(search).toHaveValue("xprojecty");
});
