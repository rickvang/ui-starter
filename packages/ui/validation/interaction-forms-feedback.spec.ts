import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("project form exposes a required labeled field and separate submit/cancel actions", async ({ page }) => {
    await openStory(page, "modules-forms--form-ready");
    const form = page.getByRole("form", { name: "Project" });
    const name = form.getByLabel("Project name");

    await expect(name).toHaveAttribute("required", "");
    await name.fill("Northwind Studio");
    await expect(name).toHaveValue("Northwind Studio");
    await expect(form.getByRole("button", { name: "Save" })).toHaveAttribute("type", "submit");
    await expect(form.getByRole("button", { name: "Cancel" })).toHaveAttribute("type", "button");
});

test("page feedback can be dismissed from the keyboard", async ({ page }) => {
    await openStory(page, "components-banner--banner");
    const invite = page.getByRole("status").filter({ hasText: "Invite sent" });
    const close = invite.getByRole("button", { name: "Close" });

    await expect(invite).toBeVisible();
    await close.focus();
    await close.press("Enter");
    await expect(invite).toBeHidden();
});

test("toast appears after its action and can be dismissed", async ({ page }) => {
    await openStory(page, "components-toast--toast");
    const show = page.getByRole("button", { name: "Show at bottom" });
    await show.focus();
    await show.press("Enter");

    const toast = page.getByRole("status").filter({ hasText: "Product saved" });
    await expect(toast).toBeVisible();
    await toast.getByRole("button", { name: "Close" }).click();
    await expect(toast).toBeHidden();
});

test("expandable details follow the More and Less controls", async ({ page }) => {
    await openStory(page, "modules-detail--expandable");
    const more = page.getByRole("button", { name: "More" });
    const details = page.getByText("Last visit was today. Can invite members. North team.", { exact: true });
    const detailsShell = details.locator("xpath=../../..");

    await more.focus();
    await more.press("Enter");
    await expect(page.getByRole("button", { name: "Less" })).toBeVisible();
    expect((await detailsShell.boundingBox())?.height ?? 0).toBeGreaterThan(0);

    const less = page.getByRole("button", { name: "Less" });
    await less.focus();
    await less.press("Enter");
    await expect(page.getByRole("button", { name: "More" })).toBeVisible();
    await expect.poll(async () => (await detailsShell.boundingBox())?.height ?? -1).toBe(0);
});
