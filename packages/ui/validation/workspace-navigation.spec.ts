import { expect, test } from "@playwright/test";
import { expectWithinViewport, openStory } from "./interaction-helpers";

test("workspace destinations preserve link behavior and the queue has one keyboard tab stop", async ({ page }, testInfo) => {
    await openStory(page, "patterns-workspace-navigation--review-queue");
    const nav = page.getByRole("navigation", { name: "Workspace destinations" });
    const review = nav.getByRole("link", { name: "Review" });
    await expect(review).toHaveAttribute("href", "#review");
    await expect(nav).toHaveCSS("position", testInfo.project.name === "mobile-375" ? "fixed" : "static");
    await expectWithinViewport(page, 'nav[aria-label="Workspace destinations"]');
    await review.click();
    await expect(review).toHaveAttribute("aria-current", "page");
    const tabs = page.getByRole("tablist", { name: "Review queue" });
    const assigned = tabs.getByRole("tab", { name: "Assigned to me" });
    const team = tabs.getByRole("tab", { name: "Team queue" });
    await expect(assigned).toHaveAttribute("tabindex", "0");
    await expect(team).toHaveAttribute("tabindex", "-1");
    await assigned.focus();
    await assigned.press("ArrowRight");
    await expect(team).toBeFocused();
    await expect(team).toHaveAttribute("aria-selected", "true");
    const panel = page.getByRole("tabpanel", { name: "Team queue" });
    await expect(panel).toHaveText("Three requests are awaiting a team reviewer.");
    await expect(team).toHaveAttribute("aria-controls", (await panel.getAttribute("id"))!);
    await team.press("ArrowRight");
    await expect(assigned).toBeFocused();
    await assigned.press("End");
    await expect(team).toBeFocused();
    await team.press("Home");
    await expect(assigned).toBeFocused();
    await nav.getByRole("link", { name: "Archive" }).click();
    await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
    await page.goBack();
    await expect(review).toHaveAttribute("aria-current", "page");
});

test("the shared keyboard focus outline resolves in both themes", async ({ page }) => {
    const colors: string[] = [];
    for (const theme of ["light", "dark"] as const) {
        await openStory(page, "foundations-keyboard-focus--focus-ring", theme);
        const button = page.getByRole("button", { name: "Review changes" });
        await expect(button).toBeVisible();
        await page.keyboard.press("Tab");
        await expect(button).toBeFocused();
        await expect(button).toHaveCSS("outline-style", "solid");
        await expect(button).toHaveCSS("outline-width", "2px");
        await expect(button).toHaveCSS("outline-offset", "2px");
        colors.push(await button.evaluate((element) => getComputedStyle(element).outlineColor));
    }
    expect(colors[0]).not.toBe(colors[1]);
});

test("document preview can resize by keyboard or drag within its limits", async ({ page }) => {
    await openStory(page, "layout-arrange-split-splitter--document-preview");
    const handle = page.getByRole("separator", { name: "Documents" });
    await expect(handle).toHaveAttribute("aria-valuenow", "35");
    await handle.focus();
    await handle.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "40");
    await handle.press("Home");
    await expect(handle).toHaveAttribute("aria-valuenow", "20");
    await handle.press("ArrowLeft");
    await expect(handle).toHaveAttribute("aria-valuenow", "20");
    await handle.press("End");
    await expect(handle).toHaveAttribute("aria-valuenow", "70");
    const box = await handle.boundingBox();
    if (!box) throw new Error("Resize handle has no visible target");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 50, y, { steps: 4 });
    await page.mouse.up();
    expect(Number(await handle.getAttribute("aria-valuenow"))).toBeLessThan(70);
    await expectWithinViewport(page, '[role="separator"]');
});

test("buttons, fields and selects use the documented control-height roles", async ({ page }) => {
    await openStory(page, "foundations-sizing--control-heights");
    for (const [name, height] of [["dense", "24px"], ["standard", "32px"], ["wide", "40px"]]) {
        const sample = page.getByRole("group", { name });
        for (const role of ["button", "textbox", "combobox"] as const) {
            await expect(sample.getByRole(role)).toHaveCSS("height", height);
        }
    }
});

test("an incident reader can follow cited evidence and reveal the log with the keyboard", async ({ page }) => {
    await openStory(page, "patterns-reading-content--incident-report");
    await page.getByRole("link", { name: "entry 04" }).click();
    await expect(page).toHaveURL(/#dispatch-note$/);
    const summary = page.locator("summary", { hasText: "View delivery log" });
    await summary.focus();
    await summary.press("Enter");
    const log = page.getByRole("article").locator("details pre code");
    await expect(log).toBeVisible();
    await expect(log).toContainText(/10:15\s+pending=0/);
    const article = await page.getByRole("article").boundingBox();
    expect(article!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});