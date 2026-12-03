import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("empty and single-item galleries provide clear and bounded states", async ({ page }) => {
    await openStory(page, "modules-media-gallery--empty");
    await expect(page.getByRole("status")).toHaveText("No attachments to review.");
    await expect(page.getByRole("button", { name: "Expand viewer" })).toHaveCount(0);

    await openStory(page, "modules-media-gallery--single");
    await expect(page.getByRole("status")).toContainText("1 of 1: Packing slip");
    await expect(page.getByRole("button", { name: "Previous attachment" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Next attachment" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "View attachment: Packing slip" })).toHaveAttribute("aria-pressed", "true");
});

test("review attachment thumbnails and controls navigate without passing the edges", async ({ page }) => {
    await openStory(page, "patterns-review-attachments--review-attachments");
    await expect(page.getByRole("status")).toContainText("1 of 2: Shipping label");

    const previous = page.getByRole("button", { name: "Previous attachment" });
    const next = page.getByRole("button", { name: "Next attachment" });
    await expect(previous).toBeDisabled();
    await next.click();
    await expect(page.getByRole("status")).toContainText("2 of 2: Signed receipt");
    await expect(next).toBeDisabled();
    await page.getByRole("button", { name: "View attachment: Shipping label" }).click();
    await expect(page.getByRole("status")).toContainText("1 of 2: Shipping label");
    await expect(page.getByRole("button", { name: "View attachment: Shipping label" })).toHaveAttribute("aria-pressed", "true");
});

test("expanded viewer navigates with arrow keys, closes with Escape, and restores opener focus", async ({ page }) => {
    await openStory(page, "patterns-review-attachments--review-attachments");
    const opener = page.getByRole("button", { name: "Expand viewer for Shipping label" });
    await opener.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const close = dialog.getByRole("button", { name: "Close expanded viewer" });
    await close.press("ArrowLeft");
    await expect(dialog.getByRole("status")).toContainText("1 of 2: Shipping label");
    await close.press("ArrowRight");
    await expect(dialog.getByRole("heading", { name: "Signed receipt" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Next attachment" })).toBeDisabled();
    await close.press("ArrowRight");
    await expect(dialog.getByRole("status")).toContainText("2 of 2: Signed receipt");
    await close.press("ArrowLeft");
    await expect(dialog.getByRole("heading", { name: "Shipping label" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(page.getByRole("status")).toContainText("1 of 2: Shipping label");
});
