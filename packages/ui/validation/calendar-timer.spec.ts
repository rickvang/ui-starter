import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("calendar pages from the last day of a month to leap day and across a year", async ({ page }) => {
    await openStory(page, "modules-calendar--single-selection");
    const january31 = page.locator('[data-calendar-date="2024-01-31"]');
    await january31.focus();
    await january31.press("PageDown");
    await expect(page.getByRole("heading", { name: "February 2024" })).toBeVisible();
    const leapDay = page.locator('[data-calendar-date="2024-02-29"]');
    await expect(leapDay).toBeFocused();
    await leapDay.press("ArrowRight");
    await expect(page.getByRole("heading", { name: "March 2024" })).toBeVisible();
    await expect(page.locator('[data-calendar-date="2024-03-01"]')).toBeFocused();
    await page.locator('[data-calendar-date="2024-03-01"]').press("Shift+PageDown");
    await expect(page.getByRole("heading", { name: "March 2025" })).toBeVisible();
    await expect(page.locator('[data-calendar-date="2025-03-01"]')).toBeFocused();
});

test("calendar selects inclusive ranges, toggles multiple dates, and blocks disabled days", async ({ page }) => {
    await openStory(page, "modules-calendar--range-selection");
    await page.locator('[data-calendar-date="2024-02-29"]').click();
    await expect(page.getByRole("status")).toContainText("Selected Wednesday, February 28, 2024 through Thursday, February 29, 2024.");

    await page.locator('[data-calendar-date="2024-02-27"]').click();
    await expect(page.getByRole("status")).toContainText("Start date: Tuesday, February 27, 2024. Choose an end date.");

    await openStory(page, "modules-calendar--multiple-selection");
    const disabled = page.locator('[data-calendar-date="2024-02-14"]');
    await expect(disabled).toBeDisabled();
    await expect(page.locator('[data-calendar-date="2024-02-29"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator('[data-calendar-date="2024-02-28"]').click();
    await expect(page.getByRole("status")).toHaveText("2 dates selected.");
    await page.locator('[data-calendar-date="2024-02-29"]').click();
    await expect(page.getByRole("status")).toHaveText("1 date selected.");
});

test("calendar week headers follow the requested locale", async ({ page }) => {
    await openStory(page, "modules-calendar--locale-week-start");
    await expect(page.getByRole("columnheader").first()).toHaveAttribute("aria-label", "lundi");
    await expect(page.getByRole("heading", { name: "mars 2024" })).toBeVisible();
});

test("timer announces thresholds and expiration without live updates each second", async ({ page }) => {
    await openStory(page, "modules-timer--elapsed");
    const elapsed = page.getByRole("timer", { name: "Preparation time" });
    await expect(elapsed).toHaveAttribute("aria-live", "off");
    await expect(page.getByRole("status")).toContainText("More than one minute has elapsed.");

    await openStory(page, "modules-timer--expired");
    await expect(page.getByRole("timer", { name: "Appointment countdown" })).toHaveText("00:00");
    await expect(page.getByRole("status")).toHaveText("The appointment window has passed.");
});

test("appointment window accepts a cross-midnight local date-time range and starts an app-owned timer", async ({ page }) => {
    await openStory(page, "patterns-appointment-window--appointment-window");
    await expect(page.getByLabel("Starts at")).toHaveValue("23:30");
    await expect(page.getByLabel("Ends at")).toHaveValue("00:30");
    await page.getByRole("button", { name: "Confirm appointment window" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Appointment window is ready locally" })).toContainText("2026-03-08 23:30 to 2026-03-09 00:30");
    await page.getByRole("button", { name: "Start preparation timer" }).click();
    await expect(page.getByRole("timer", { name: "Preparation time" })).toBeVisible();
    await expect(page.getByRole("timer", { name: "Preparation time" })).toHaveAttribute("aria-live", "off");
});

test("appointment range reports invalid reversed typed dates", async ({ page }) => {
    await openStory(page, "patterns-appointment-window--appointment-window");
    const endDate = page.getByLabel("End date");
    await endDate.fill("2026-03-07");
    await expect(page.getByText("Choose an end date on or after the start date.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Confirm appointment window" })).toBeDisabled();
});
