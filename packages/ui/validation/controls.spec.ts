import { expect, test } from "@playwright/test";

const storyFrame = (path: string) => `/iframe.html?viewMode=story&id=${path}&globals=theme:light`;

test("Select changes its value from the keyboard", async ({ page }) => {
    await page.goto(storyFrame("components-select--stacked"));
    const role = page.getByLabel("Role");

    await expect(role).toHaveValue("editor");
    await role.focus();
    await role.press("ArrowDown");
    await expect(role).toHaveValue("viewer");

    if (process.env.UI_VALIDATION_NEGATIVE_CONTROL === "1") {
        await expect(role).toHaveValue("owner");
    }
});

test("Dropdown opens and closes from the keyboard with visible state", async ({ page }) => {
    await page.goto(storyFrame("components-dropdown--default"));
    const trigger = page.getByRole("button", { name: "Actions" });
    const duplicate = page.getByText("Duplicate", { exact: true });

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(duplicate).toBeHidden();
    await trigger.focus();
    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(duplicate).toBeVisible();

    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(duplicate).toBeHidden();
});
