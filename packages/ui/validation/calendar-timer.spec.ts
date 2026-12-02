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

test("fa-IR keeps localized labels on the Gregorian date-only calendar", async ({ page }) => {
    await openStory(page, "modules-calendar--persian-locale-gregorian-dates");
    const expected = await page.evaluate(() => {
        const date = new Date(Date.UTC(2024, 2, 1));
        return {
            month: new Intl.DateTimeFormat("fa-IR", { month: "long", year: "numeric", calendar: "gregory", timeZone: "UTC" }).format(date),
            date: new Intl.DateTimeFormat("fa-IR", { dateStyle: "full", calendar: "gregory", timeZone: "UTC" }).format(date),
            nonGregorianMonth: new Intl.DateTimeFormat("fa-IR", { month: "long", year: "numeric", timeZone: "UTC" }).format(date),
        };
    });
    const calendar = page.getByRole("region", { name: "Persian locale Gregorian dates" });
    await expect(calendar.getByRole("heading")).toHaveText(expected.month);
    await expect(calendar.getByRole("grid")).toHaveAttribute("aria-label", expected.month);
    await expect(calendar.locator('[data-calendar-date="2024-03-01"]')).toHaveAttribute("aria-label", expected.date);
    expect(expected.month).not.toBe(expected.nonGregorianMonth);
});

test("Home and End move inward when locale week edges cross min/max bounds", async ({ page }) => {
    await openStory(page, "modules-calendar--bounded-week-home-end");
    const tuesday = page.locator('[data-calendar-date="2024-02-14"]');
    await tuesday.focus();
    await tuesday.press("Home");
    await expect(page.locator('[data-calendar-date="2024-02-13"]')).toBeFocused();
    await page.locator('[data-calendar-date="2024-02-13"]').press("End");
    await expect(page.locator('[data-calendar-date="2024-02-15"]')).toBeFocused();
});

test("calendar keeps an enabled RTL tab stop and browses beyond unavailable months", async ({ page }) => {
    await openStory(page, "modules-calendar--rtl-and-unavailable-month");
    const calendar = page.getByRole("region", { name: "RTL availability" });
    const grid = calendar.getByRole("grid");
    await expect(calendar).toHaveAttribute("dir", "rtl");
    const february = await grid.getAttribute("aria-label");
    await expect(grid.locator('[data-calendar-date="2024-02-15"]')).toBeDisabled();

    let tabStop = calendar.locator('button[data-calendar-date][tabindex="0"]');
    await expect(tabStop).toHaveCount(1);
    await expect(tabStop).toBeEnabled();

    await page.getByRole("button", { name: "Next month" }).click();
    await expect(grid).not.toHaveAttribute("aria-label", february ?? "");
    const marchFirst = calendar.locator('[data-calendar-date="2024-03-01"]');
    await expect(marchFirst).toBeFocused();
    await marchFirst.press("ArrowRight");
    await expect(calendar.locator('[data-calendar-date="2024-01-31"]')).toBeFocused();

    await page.getByRole("button", { name: "Next month" }).click();
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(calendar.locator('[data-calendar-date="2024-03-01"]')).toBeFocused();
    await page.getByRole("button", { name: "Make March unavailable" }).click();
    tabStop = calendar.locator('button[data-calendar-date][tabindex="0"]');
    await expect(tabStop).toHaveCount(1);
    await expect(tabStop).toBeEnabled();

    const march = await grid.getAttribute("aria-label");
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(grid).not.toHaveAttribute("aria-label", march ?? "");
});

test("calendar moves an initial date outside min/max to one valid visible tab stop", async ({ page }) => {
    await openStory(page, "modules-calendar--out-of-range-initial-date");
    const calendar = page.getByRole("region", { name: "Bounded review date" });
    await expect(calendar.getByRole("heading", { name: "January 2024" })).toBeVisible();
    const tabStop = calendar.locator('button[data-calendar-date][tabindex="0"]');
    await expect(tabStop).toHaveCount(1);
    await expect(tabStop).toBeEnabled();
    await expect(calendar.getByRole("button", { name: "Previous month" })).toBeDisabled();
    await expect(calendar.getByRole("button", { name: "Next month" })).toBeEnabled();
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

test("timer status animation respects reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openStory(page, "modules-timer--elapsed");
    const elapsed = page.getByRole("timer", { name: "Preparation time" });
    await expect(elapsed).toHaveAttribute("aria-live", "off");
    const statusBadge = page.getByRole("status").getByText("More than one minute has elapsed.");
    await expect(statusBadge).toBeVisible();
    await expect.poll(() => statusBadge.evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
});

test("appointment window accepts a cross-midnight local date-time range and starts an app-owned timer", async ({ page }) => {
    await openStory(page, "patterns-appointment-window--appointment-window");
    await expect(page.getByLabel("Starts at")).toHaveValue("23:30");
    await expect(page.getByLabel("Ends at")).toHaveValue("00:30");
    await page.getByRole("button", { name: "Confirm appointment window" }).click();
    const confirmed = page.getByRole("status").filter({ hasText: "Confirmed appointment window" });
    await expect(confirmed).toContainText("2026-03-08 23:30 to 2026-03-09 00:30");
    await page.getByLabel("End date").fill("2026-03-10");
    await page.getByLabel("Ends at").fill("01:30");
    await expect(confirmed).toContainText("2026-03-08 23:30 to 2026-03-09 00:30");
    await expect(page.getByText("The draft has changed. Confirm it to update this window.", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Confirm appointment window" }).click();
    await expect(confirmed).toContainText("2026-03-08 23:30 to 2026-03-10 01:30");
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
