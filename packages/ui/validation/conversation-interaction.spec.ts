import { expect, test } from "@playwright/test";
import { openStory } from "./interaction-helpers";

const storyId = "patterns-support-conversation--local-support-demo-story";

test("conversation reads history and sends with Enter while Shift+Enter and IME Enter stay in the draft", async ({ page }) => {
    await openStory(page, storyId);
    const reply = page.getByRole("textbox", { name: "Reply" });
    const messages = page.getByRole("log", { name: "Support conversation messages" });

    await expect(messages.getByText("I can sign in, but the activity report is missing.")).toBeVisible();
    await reply.fill("I found the missing report setting.");
    await reply.press("Shift+Enter");
    await reply.pressSequentially("I will check one more detail.");
    await expect(reply).toHaveValue("I found the missing report setting.\nI will check one more detail.");

    await reply.evaluate((node) => node.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true })));
    const prevented = await reply.evaluate((node) => {
        const event = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true });
        node.dispatchEvent(event);
        return event.defaultPrevented;
    });
    expect(prevented).toBe(false);
    await expect(reply).toHaveValue("I found the missing report setting.\nI will check one more detail.");
    await reply.evaluate((node) => node.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true })));

    await reply.press("Enter");
    await expect(messages.getByText("I found the missing report setting.\nI will check one more detail.")).toBeVisible();
    await expect(reply).toHaveValue("");
    await expect(page.getByRole("status")).toHaveText("A simulated response is in progress.");
    await expect(reply).toBeFocused();
});

test("stopping a pending response is distinct and keeps the next draft", async ({ page }) => {
    await openStory(page, storyId);
    const reply = page.getByRole("textbox", { name: "Reply" });

    await reply.fill("Please check the North team report.");
    await reply.press("Enter");
    await expect(page.getByRole("button", { name: "Stop response" })).toBeVisible();
    await reply.fill("Keep this draft after stopping.");
    const stop = page.getByRole("button", { name: "Stop response" });
    await stop.focus();
    await stop.press("Enter");

    await expect(page.getByRole("status")).toHaveText("Response stopped. Your draft was kept.");
    await expect(page.getByRole("button", { name: "Retry response" })).toHaveCount(0);
    await expect(reply).toHaveValue("Keep this draft after stopping.");
});

test("simulated failure retries to a visible reply without changing the current draft", async ({ page }) => {
    await openStory(page, storyId);
    const reply = page.getByRole("textbox", { name: "Reply" });
    const messages = page.getByRole("log", { name: "Support conversation messages" });

    await reply.fill("Could you check the report again?");
    await reply.press("Enter");
    await reply.fill("Keep this draft while retrying.");
    await page.getByRole("button", { name: "Simulate delivery failure" }).click();
    await expect(page.getByRole("status")).toHaveText("The simulated delivery failed. Retry when ready.");
    await expect(reply).toHaveValue("Keep this draft while retrying.");

    const retry = page.getByRole("button", { name: "Retry response" });
    await retry.focus();
    await retry.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Retry is running locally. Your draft is unchanged.");
    await expect(reply).toHaveValue("Keep this draft while retrying.");
    await page.getByRole("button", { name: "Complete simulated response" }).click();
    await expect(messages.getByText("I refreshed the North team report filters. The March 4 activity report is available now.")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Local response completed successfully.");
    await expect(reply).toHaveValue("Keep this draft while retrying.");
});

test("new messages do not scroll a reader away from earlier messages", async ({ page }) => {
    await openStory(page, storyId);
    const reply = page.getByRole("textbox", { name: "Reply" });
    const transcript = page.getByRole("log", { name: "Support conversation messages" });

    await transcript.evaluate((node) => { node.scrollTop = 0; node.dispatchEvent(new Event("scroll", { bubbles: true })); });
    await expect.poll(() => transcript.evaluate((node) => node.scrollTop)).toBe(0);
    await reply.fill("I am still reviewing the earlier notes.");
    await reply.press("Enter");

    await expect(transcript.getByText("I am still reviewing the earlier notes.")).toBeVisible();
    await expect.poll(() => transcript.evaluate((node) => node.scrollTop)).toBe(0);
    const latest = page.getByRole("button", { name: "1 new message · Show latest" });
    await expect(latest).toBeVisible();
    await expect(reply).toBeFocused();

    await latest.click();
    await expect.poll(() => transcript.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight)).toBeLessThanOrEqual(32);
    await expect(page.getByRole("button", { name: /new messages/i })).toHaveCount(0);
});
