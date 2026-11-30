import type { Locator, Page } from "@playwright/test";

export async function openStory(page: Page, storyId: string, theme?: "light" | "dark") {
    const query = new URLSearchParams({ viewMode: "story", id: storyId });
    if (theme) {
        query.set("globals", `theme:${theme}`);
    }
    await page.goto(`/iframe.html?${query.toString()}`);
}

export async function expectWithinViewport(page: Page, selector: string) {
    const box = await page.locator(selector).boundingBox();
    if (!box) {
        throw new Error(`Expected ${selector} to have a rendered box`);
    }
    const viewport = page.viewportSize();
    if (!viewport) {
        throw new Error("Expected a configured browser viewport");
    }
    if (box.x < 0 || box.y < 0 || box.x + box.width > viewport.width || box.y + box.height > viewport.height) {
        throw new Error(`${selector} exceeds the ${viewport.width}×${viewport.height} viewport: ${JSON.stringify(box)}`);
    }
    return box;
}

export async function visibleHeightWithinClips(locator: Locator) {
    return locator.evaluate((element) => {
        const content = element.getBoundingClientRect();
        let top = content.top;
        let bottom = content.bottom;

        for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
            const style = getComputedStyle(ancestor);
            if (style.overflowY === "visible") {
                continue;
            }
            const clip = ancestor.getBoundingClientRect();
            top = Math.max(top, clip.top);
            bottom = Math.min(bottom, clip.bottom);
        }

        return Math.max(0, bottom - top);
    });
}
