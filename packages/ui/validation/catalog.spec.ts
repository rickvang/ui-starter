import { expect, test } from "@playwright/test";

interface StoryEntry {
    type: string;
    id: string;
    title: string;
    name: string;
}

function preference({ name }: StoryEntry): number {
    if (name === "Default") return 0;
    if (name === "Overview") return 1;
    return 2;
}

test("a published example renders for every Storybook title", async ({ page, request }, testInfo) => {
    test.setTimeout(240_000);
    const response = await request.get("/index.json");
    expect(response.ok()).toBe(true);
    const index: { entries: Record<string, StoryEntry> } = await response.json();
    const stories = Object.values(index.entries)
        .filter((entry) => entry.type === "story")
        .sort((a, b) => preference(a) - preference(b) || a.id.localeCompare(b.id));
    const examples = new Map<string, StoryEntry>();
    for (const story of stories) {
        if (!examples.has(story.title)) examples.set(story.title, story);
    }
    const sections = new Set([...examples.keys()].map((title) => title.split("/")[0]));
    for (const section of ["Foundations", "Components", "Layout", "Modules", "Patterns"]) {
        expect(sections, `Missing catalog section: ${section}`).toContain(section);
    }
    for (const [title, story] of examples) {
        await test.step(title, async () => {
            await page.goto("/iframe.html?viewMode=story&id=" + encodeURIComponent(story.id), { waitUntil: "domcontentloaded" });
            // Vite may still be compiling a new story when the preview document is ready.
            const rendered = page.locator("body.sb-show-main, body.sb-show-errordisplay, body.sb-show-nopreview");
            await expect(rendered, `Storybook did not finish preparing ${story.id}`).toBeAttached({ timeout: 30_000 });
            expect(await rendered.getAttribute("class"), `Unable to render ${story.id}`).toMatch(/\bsb-show-main\b/);
            await expect(page.locator("#storybook-root")).not.toBeEmpty();
        });
    }
    console.log(`Rendered ${examples.size} Storybook titles at ${testInfo.project.name}.`);
});
