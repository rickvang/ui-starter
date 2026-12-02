import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

test("author formats a selection, inserts a link and saves the matching original note", async ({ page }) => {
    await openStory(page, "patterns-support-handoff--edit-handoff");
    const field = page.getByRole("textbox", { name: "Handoff note" });
    await field.fill("North dock");
    await field.evaluate((node: HTMLTextAreaElement) => node.setSelectionRange(0, 5));
    const formatting = page.getByRole("toolbar", { name: "Text formatting" });
    const bold = formatting.getByRole("button", { name: "Bold", exact: true });
    await bold.focus(); await bold.press("ArrowRight");
    await expect(formatting.getByRole("button", { name: "Inline code", exact: true })).toBeFocused();
    await page.keyboard.press("Home"); await page.keyboard.press("Enter");
    await expect(field).toBeFocused();
    await expect(field).toHaveValue("**North** dock");
    await field.evaluate((node: HTMLTextAreaElement) => node.setSelectionRange(10, 14));
    await page.getByRole("button", { name: "Insert link", exact: true }).click();
    const address = page.getByRole("textbox", { name: "Link address" });
    await expect(address).toBeFocused();
    await address.fill("a local label");
    await address.press("Enter");
    await expect(page.getByRole("alert")).toContainText("Enter an HTTPS URL");
    await address.fill("https://example.org/dock");
    await address.press("Enter");
    await expect(field).toBeFocused();
    await page.getByRole("button", { name: "Preview note" }).click();
    const view = page.getByRole("article", { name: "Handoff note preview" });
    await expect(view.locator("strong")).toHaveText("North");
    await expect(view.getByRole("link", { name: "dock" })).toHaveAttribute("href", "https://example.org/dock");
    await page.getByRole("button", { name: "Return to editing" }).click();
    await expect(field).toHaveValue("**North** [dock](<https://example.org/dock>)");
    await page.getByRole("button", { name: "Save handoff" }).click();
    await expect(page.getByRole("article", { name: "Saved handoff" }).getByRole("link", { name: "dock" })).toBeVisible();
});

test("paste keeps text and autolinks the allowed URL; JSON stays readable in either theme", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openStory(page, "patterns-support-handoff--edit-handoff");
    const field = page.getByRole("textbox", { name: "Handoff note" });
    await field.fill("");
    await page.evaluate(async () => {
        await navigator.clipboard.write([new ClipboardItem({
            "text/html": new Blob(["<b>Rich source</b>"], { type: "text/html" }),
            "text/plain": new Blob(["Dock note https://example.org/handoff"], { type: "text/plain" }),
        })]);
    });
    await field.press("Control+v");
    await expect(field).toHaveValue("Dock note https://example.org/handoff");
    await page.getByRole("button", { name: "Preview note" }).click();
    await expect(page.getByRole("link", { name: "https://example.org/handoff" })).toHaveAttribute("href", "https://example.org/handoff");
    const roles: string[][] = [];
    for (const theme of ["light", "dark"] as const) {
        await openStory(page, "modules-markdown-note--reading", theme);
        const preview = page.getByRole("article", { name: "Shipment handoff" });
        await expect(preview).toBeVisible();
        await expect(preview.getByRole("heading", { name: "Shipment handoff" })).toBeVisible();
        await expect(preview.locator("pre code")).toContainText('"attempts": 2');
        const parts = preview.locator("code span");
        await expect(parts.first()).toBeVisible();
        roles.push(await parts.evaluateAll(nodes => [...new Set(nodes.map(node => getComputedStyle(node).color))]));
    }
    expect(roles[0]).toHaveLength(2);
    expect(roles[1]).toHaveLength(2);
    expect(roles[0]).not.toEqual(roles[1]);
});

test("a local attachment and dictated draft survive dismissal, denial and explicit review", async ({ page }) => {
    await openStory(page, "patterns-support-handoff--review-thread");
    const reply = page.getByRole("textbox", { name: "Reply" });
    await reply.fill("Dispatch:");
    const disclosure = page.locator("summary", { hasText: "Tracking lookup completed" });
    await disclosure.focus();
    await disclosure.press("Enter");
    await expect(page.getByText("Carrier reported delivery at 10:42.")).toBeVisible();
    const opener = page.getByRole("button", { name: "Attachments", exact: true });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Reply attachments" });
    await dialog.getByLabel("Choose a local attachment").setInputFiles({ name: "receipt.txt", mimeType: "text/plain", buffer: Buffer.from("Delivery confirmed") });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(reply).toHaveValue("Dispatch:");
    await page.getByRole("button", { name: "Dictate reply" }).click();
    await expect(page.getByRole("status")).toContainText("permission denied");
    await expect(reply).toHaveValue("Dispatch:");
    await page.getByRole("checkbox", { name: "Allow simulated microphone" }).check();
    await page.getByRole("button", { name: "Dictate reply" }).click();
    await page.getByRole("button", { name: "Finish dictation" }).click();
    await expect(reply).toHaveValue("Dispatch: Delivery confirmed.");
    await page.getByRole("button", { name: "Send reply" }).click();
    const transcript = page.getByRole("log");
    await expect(transcript.getByText("Dispatch: Delivery confirmed.")).toBeVisible();
    await expect(transcript.getByText("Attachment: receipt.txt")).toBeVisible();
});
