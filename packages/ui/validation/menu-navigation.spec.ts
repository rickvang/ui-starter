import { expect, test } from "@playwright/test";
import { expectWithinViewport, openStory } from "./interaction-helpers";

test("nested contextual actions work by keyboard and keep the visible touch trigger", async ({ page }) => {
    await openStory(page, "components-action-menu--nested-context-actions");
    const trigger = page.getByRole("button", { name: "Invoice actions" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const menu = page.getByRole("menu", { name: "Invoice actions" });
    const openInvoice = menu.getByRole("menuitem", { name: "Open invoice" });
    const delivery = menu.getByRole("menuitem", { name: "Delivery method" });
    await expect(openInvoice).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(delivery).toBeFocused();
    await page.keyboard.press("ArrowRight");

    const submenu = page.getByRole("menu", { name: "Delivery method" });
    const email = submenu.getByRole("menuitemradio", { name: "Email" });
    const inApp = submenu.getByRole("menuitemradio", { name: "In app" });
    await expect(email).toHaveAttribute("aria-checked", "true");
    await inApp.focus();
    await page.keyboard.press("Enter");
    await expect(inApp).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("status")).toContainText("Delivery: in-app.");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(trigger).toBeFocused();

    const context = page.getByRole("group", { name: "Invoice context actions" });
    await context.focus();
    await context.press("Shift+F10");
    await expect(menu).toBeVisible();
    await expect(openInvoice).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();

    await page.getByText("Invoice 1042").click({ button: "right" });
    await expect(menu).toBeVisible();
    await expect(openInvoice).toBeFocused();
    await expectWithinViewport(page, "[role=menu]");
    await openInvoice.click();
    await expect(page.getByRole("status")).toContainText("Invoice 1042 opened.");
    await expect(trigger).toBeFocused();
});

test("interactive hover card preserves pointer travel and restores focus on Escape from its action", async ({ page }) => {
    await openStory(page, "layout-hover-card--interactive-details-story");
    const trigger = page.getByRole("button", { name: "Review request" });
    await trigger.hover();
    const dialog = page.getByRole("dialog", { name: "Request details" });
    await expect(dialog).toBeVisible();

    const openReview = dialog.getByRole("button", { name: "Open review" });
    await openReview.hover();
    await expect(openReview).toBeVisible();
    await openReview.click();
    await expect(page.getByRole("status")).toHaveText("Review opened in this local example.");

    await trigger.focus();
    await expect(dialog).toBeVisible();
    await openReview.focus();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(220);
    await expect(dialog).toBeVisible();
    await openReview.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(dialog).toHaveCount(0);
    await expectWithinViewport(page, "button[aria-haspopup=dialog]");
});

test.describe("Touch input", () => {
    test.use({ hasTouch: true });

    test("a real touch tap opens the hover card and its interactive action remains usable", async ({ page }) => {
        test.skip(page.viewportSize()?.width !== 375, "Touch emulation is enabled in the 375px project.");
        await openStory(page, "layout-hover-card--interactive-details-story");
        const trigger = page.getByRole("button", { name: "Review request" });
        await trigger.tap();

        const dialog = page.getByRole("dialog", { name: "Request details" });
        await expect(dialog).toBeVisible();
        await page.waitForTimeout(220);
        await expect(dialog).toBeVisible();

        await dialog.getByRole("button", { name: "Open review" }).tap();
        await expect(page.getByRole("status")).toHaveText("Review opened in this local example.");
    });
});

test("icon toggle and exclusive layout controls expose their state", async ({ page }) => {
    await openStory(page, "patterns-control-composition--pinned-and-exclusive-view");
    const pin = page.getByRole("button", { name: "Pin queue" });
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    await pin.click();
    const unpin = page.getByRole("button", { name: "Unpin queue" });
    await expect(unpin).toHaveAttribute("aria-pressed", "true");

    const list = page.getByRole("radio", { name: "List" });
    const board = page.getByRole("radio", { name: "Board" });
    await list.focus();
    await page.keyboard.press("ArrowRight");
    await expect(board).toBeFocused();
    await expect(board).toBeChecked();
    await expect(page.getByRole("status")).toContainText("Current layout: board.");
});

test("grouped workspace destinations and featured links reach local settings sections", async ({ page }) => {
    await openStory(page, "patterns-workspace-administration--grouped-and-featured-settings");
    const nav = page.getByRole("navigation", { name: "Workspace settings" });
    await expect(nav.getByRole("link", { name: "General" })).toHaveAttribute("aria-current", "page");

    await nav.locator("details").nth(1).locator("summary").click();
    await nav.getByRole("link", { name: "Login and security" }).click();
    await expect(page.getByRole("region", { name: "Login and security" }).getByRole("heading", { name: "Login and security" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Login and security" })).toHaveAttribute("aria-current", "page");
    await expect(page).toHaveURL(/#login$/);

    await page.locator("header details > summary").click();
    await page.getByRole("navigation", { name: "Featured settings" }).getByRole("link", { name: "Plan and billing" }).click();
    await expect(page.getByRole("region", { name: "Plan and billing" }).getByRole("heading", { name: "Plan and billing" })).toBeVisible();
    await expect(page).toHaveURL(/#billing$/);
    const navBox = await nav.boundingBox();
    expect(navBox!.x + navBox!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("DestinationNav grouped story exposes real anchors and a collapsible group", async ({ page }) => {
    await openStory(page, "components-destination-navigation--grouped-sidebar");
    const nav = page.getByRole("navigation", { name: "Workspace settings" });
    await nav.locator("details").nth(1).locator("summary").click();
    const link = nav.getByRole("link", { name: "Login and security" });
    await expect(link).toHaveAttribute("href", "#login");
    await expect(link).toBeVisible();
});
