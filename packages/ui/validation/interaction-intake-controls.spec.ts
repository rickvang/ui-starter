import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("progress bar exposes native indeterminate and measured states", async ({ page }) => {
    await openStory(page, "components-progress-bar--indeterminate");
    const indeterminate = page.getByRole("progressbar", { name: "Importing records" });
    await expect(indeterminate).toBeVisible();
    await expect(indeterminate).not.toHaveAttribute("value");

    await openStory(page, "components-progress-bar--measured");
    const measured = page.getByRole("progressbar", { name: "Processing records" });
    await expect(measured).toBeVisible();
    await expect(measured).toHaveAttribute("value", "42");
});

test("file intake reviews a selected file, supports cancellation and retry, and completes locally", async ({ page }) => {
    await openStory(page, "patterns-file-intake--file-intake");
    const chooser = page.getByLabel("Choose a CSV file");
    const start = page.getByRole("button", { name: "Start import" });

    await expect(start).toBeDisabled();
    await chooser.setInputFiles({ name: "members.csv", mimeType: "text/csv", buffer: Buffer.from("name\nAlex") });
    await expect(page.getByText("Review file")).toBeVisible();
    await expect(page.getByText("members.csv", { exact: true })).toBeVisible();
    await expect(start).toBeEnabled();
    await start.click();

    const progress = page.getByRole("progressbar", { name: "Importing selected file" });
    await expect(progress).toBeVisible();
    await expect(progress).toHaveAttribute("value", "0");
    await page.getByRole("button", { name: "Cancel import" }).click();
    await expect(page.getByRole("status")).toContainText("Import cancelled");

    await page.getByRole("button", { name: "Retry import" }).click();
    await expect(progress).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Import complete" })).toBeVisible({ timeout: 5_000 });
    await expect(page.getByRole("button", { name: "Retry import" })).toBeEnabled();
});

test("native slider responds to the keyboard arrow keys", async ({ page }) => {
    await openStory(page, "components-slider--standard");
    const slider = page.getByRole("slider", { name: "Volume" });

    await expect(slider).toHaveValue("65");
    await slider.focus();
    await slider.press("ArrowRight");
    await expect(slider).toHaveValue("66");
});
