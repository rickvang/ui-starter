import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

interface StoryEntry {
    type: string;
    id: string;
    title: string;
    name: string;
}

interface JsonRpcResponse {
    result?: unknown;
    error?: { code: number; message: string };
}

const mcpHeaders = {
    accept: "application/json, text/event-stream",
    "content-type": "application/json",
};

function parseRpcResponse(body: string): JsonRpcResponse {
    try {
        return JSON.parse(body) as JsonRpcResponse;
    } catch {
        const data = body
            .split(/\r?\n/)
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice("data:".length).trim())
            .find((line) => line.startsWith("{"));
        if (!data) throw new Error(`MCP returned neither JSON nor an SSE message: ${body.slice(0, 300)}`);
        return JSON.parse(data) as JsonRpcResponse;
    }
}

function textFromToolResult(result: unknown): string {
    const content = (result as { content?: Array<{ type?: string; text?: string }> })?.content ?? [];
    return content.filter((item) => item.type === "text").map((item) => item.text ?? "").join("\n");
}

function storyIdsIn(text: string): string[] {
    return [...new Set(text.match(/\b[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*\b/g) ?? [])];
}

function runtimeExports(): Set<string> {
    const source = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
    const names = new Set<string>();
    for (const match of source.matchAll(/\bexport\s*\{([^}]+)\}\s*from\s*["'][^"']+["']/gs)) {
        for (const name of match[1].split(",")) {
            const exported = name.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
            if (exported && !name.trim().startsWith("type ")) names.add(exported);
        }
    }
    return names;
}

function publicImportClaims(text: string): string[] {
    const claims: string[] = [];
    for (const match of text.matchAll(/import\s*\{([\s\S]*?)\}\s*from\s*["']@ui-starter\/ui["']/g)) {
        for (const claim of match[1].split(",")) {
            const name = claim.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
            if (name) claims.push(name);
        }
    }
    return [...new Set(claims)];
}

test("Storybook MCP initializes, looks up docs, and discovers every canonical story", async ({ request }, testInfo) => {
    // The MCP protocol check is independent of viewport. Browser behavior stays covered by both projects.
    test.skip(testInfo.project.name !== "mobile-375", "Run the protocol check once across viewport projects.");

    let nextId = 1;
    let sessionId: string | undefined;
    async function rpc(method: string, params?: Record<string, unknown>, notification = false) {
        const response = await request.post("/mcp", {
            headers: { ...mcpHeaders, ...(sessionId ? { "mcp-session-id": sessionId } : {}) },
            data: { jsonrpc: "2.0", ...(notification ? {} : { id: nextId++ }), method, ...(params ? { params } : {}) },
        });
        expect(response.ok(), `${method} should succeed`).toBe(true);
        sessionId ??= response.headers()["mcp-session-id"];
        if (notification || response.status() === 202 || response.status() === 204) return undefined;
        const message = parseRpcResponse(await response.text());
        expect(message.error, `${method} MCP error`).toBeUndefined();
        return message.result;
    }

    const initialized = await rpc("initialize", {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "ui-starter-validation", version: "1.0.0" },
    });
    expect(initialized).toBeTruthy();
    await rpc("notifications/initialized", undefined, true);

    const listing = (await rpc("tools/list")) as { tools?: Array<{ name: string }> };
    const toolNames = new Set((listing.tools ?? []).map((tool) => tool.name));
    for (const name of ["docs-list", "docs-show", "docs-show-story"]) expect(toolNames, `MCP tool ${name}`).toContain(name);

    const [indexResponse, listResult] = await Promise.all([
        request.get("/index.json"),
        rpc("tools/call", { name: "docs-list", arguments: { withStoryIds: true } }),
    ]);
    expect(indexResponse.ok()).toBe(true);
    const index = (await indexResponse.json()) as { entries: Record<string, StoryEntry> };
    const indexedStories = Object.values(index.entries).filter((entry) => entry.type === "story");
    const indexedIds = indexedStories.map((entry) => entry.id).sort();
    const discoverableIds = storyIdsIn(textFromToolResult(listResult)).sort();
    const componentStory = indexedStories.find((entry) => entry.title === "Components/Text field");
    const compositionStory = indexedStories.find((entry) => entry.title === "Patterns/Wizard");
    expect(componentStory, "Find the representative component by its current Storybook metadata").toBeDefined();
    expect(compositionStory, "Find the representative composition by its current Storybook metadata").toBeDefined();

    // docs-show is the catalog lookup by component/group; story lookups use IDs from the live index.
    const groupResult = await rpc("tools/call", { name: "docs-show", arguments: { id: "components-text-field" } });
    const componentResult = await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: componentStory!.id } });
    const compositionResult = await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: compositionStory!.id } });
    const groupText = textFromToolResult(groupResult);
    const componentText = textFromToolResult(componentResult);
    const compositionText = textFromToolResult(compositionResult);
    expect(groupText.trim().length, "Group lookup should return catalog documentation").toBeGreaterThan(0);
    expect(componentText).toContain("TextField");
    expect(compositionText).toContain("Wizard");

    const exports = runtimeExports();
    expect(exports.size, "src/index.ts should expose a runtime API").toBeGreaterThan(0);
    for (const [label, docs] of [["component", componentText], ["composition", compositionText]] as const) {
        const claims = publicImportClaims(docs);
        expect(claims.length, `${label} docs should include a package import example`).toBeGreaterThan(0);
        for (const claim of claims) expect(exports, `${label} docs claim ${claim} from @ui-starter/ui`).toContain(claim);
    }

    expect(discoverableIds, "docs-list should preserve every published story ID, including siblings that share a title").toEqual(indexedIds);
});
