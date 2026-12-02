import { test, expect } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("the report applies inclusive date-only bounds after validation", async ({ page }) => {
    await openStory(page, "patterns-reporting-period--deliveries");
    const start = page.getByLabel("Start date");
    const end = page.getByLabel("End date");
    await expect(page.getByRole("status")).toHaveText("3 deliveries");
    await start.fill("2026-12-05");
    await end.fill("2026-12-01");
    await expect(end).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("alert")).toHaveText("Choose an end date on or after the start date.");
    await page.getByRole("button", { name: "Apply dates" }).click();
    await expect(page.getByRole("status")).toHaveText("3 deliveries");
    await end.fill("2026-12-05");
    await page.getByRole("button", { name: "Apply dates" }).click();
    await expect(page.getByRole("status")).toHaveText("1 delivery");
    await expect(page.getByText(/Oak Street delivery/)).toBeVisible();
    await end.fill("");
    await page.getByRole("button", { name: "Apply dates" }).click();
    await expect(page.getByRole("status")).toHaveText("1 delivery");
});
