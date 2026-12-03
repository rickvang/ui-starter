import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("ui-081 guide blocks can be added, selected, edited and reordered with a live preview", async ({ page }) => {
    await openStory(page, "patterns-page-guide-authoring--ordered-page-guide");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    const blocks = page.getByRole("region", { name: "Guide blocks" });
    const preview = page.getByRole("article", { name: "Live page preview" });
    await expect(blocks.getByRole("listitem")).toHaveCount(3);
    const noteBlock = blocks.getByRole("button", { name: /Before you begin/ });
    await noteBlock.focus();
    await page.keyboard.press("Enter");
    await expect(noteBlock).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Move up" }).focus();
    await page.keyboard.press("Enter");
    await expect(blocks.getByRole("listitem").nth(0)).toContainText("Before you begin");
    const editor = page.getByRole("textbox", { name: "Guide text" });
    await editor.fill("## Verify the account\n\nConfirm the affected workspace before changing access.");
    await expect(preview).toContainText("Verify the account");
    await expect(preview).toContainText("Confirm the affected workspace");
    await page.getByRole("button", { name: "Add callout" }).click();
    await expect(blocks.getByRole("listitem")).toHaveCount(4);
    await expect(preview).toContainText("Write useful guidance here.");
});

test("ui-082 inbox suggests a first reply, sends it, and keeps drafts per conversation", async ({ page }) => {
    await openStory(page, "patterns-message-inbox--triage-and-reply");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    const inbox = page.getByRole("navigation", { name: "Inbox conversations" });
    const newThread = inbox.getByRole("button", { name: /First message/ });
    await newThread.focus();
    await page.keyboard.press("Enter");
    if (page.viewportSize()?.width && page.viewportSize()!.width < 640) {
        await expect(page.getByRole("button", { name: "Back to inbox" })).toBeFocused();
    }
    await expect(page.getByRole("region", { name: "First message" }).getByText("No messages yet.")).toBeVisible();
    await page.getByRole("button", { name: "Use suggested reply" }).focus();
    await page.keyboard.press("Enter");
    const reply = page.getByRole("textbox", { name: "Reply" });
    await expect(reply).toHaveValue("Thanks for reaching out. What would you like help with today?");
    await page.getByRole("button", { name: "Send reply" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("log", { name: "First message messages" })).toContainText("Thanks for reaching out.");

    if (page.viewportSize()?.width && page.viewportSize()!.width < 640) {
        await page.getByRole("button", { name: "Back to inbox" }).click();
        await expect(inbox.getByRole("button", { name: /First message/ })).toBeFocused();
    }
    await inbox.getByRole("button", { name: /Delivery update/ }).click();
    if (page.viewportSize()?.width && page.viewportSize()!.width < 640) {
        await expect(page.getByRole("button", { name: "Back to inbox" })).toBeFocused();
    }
    await page.getByRole("textbox", { name: "Reply" }).fill("Draft for Mina that must remain here.");
    if (page.viewportSize()?.width && page.viewportSize()!.width < 640) {
        await page.getByRole("button", { name: "Back to inbox" }).click();
    }
    await inbox.getByRole("button", { name: /Workspace access/ }).click();
    await page.getByRole("textbox", { name: "Reply" }).fill("Separate draft for Owen.");
    if (page.viewportSize()?.width && page.viewportSize()!.width < 640) {
        await page.getByRole("button", { name: "Back to inbox" }).click();
    }
    await inbox.getByRole("button", { name: /Delivery update/ }).click();
    await expect(page.getByRole("textbox", { name: "Reply" })).toHaveValue("Draft for Mina that must remain here.");
    if (page.viewportSize()?.width && page.viewportSize()!.width >= 640) {
        await expect(inbox).toBeVisible();
    }
});
