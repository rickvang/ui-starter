import { readFileSync } from "node:fs";
import * as ts from "typescript";
import { expect, test } from "@playwright/test";
import { publicExports } from "./selection";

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

interface ToolResult {
    isError?: boolean;
    content?: Array<{ type?: string; text?: string }>;
}

interface ComponentManifest {
    components?: Record<string, {
        import?: string;
        subcomponents?: Record<string, { import?: string }>;
        stories: Array<{ id: string; snippet?: string; description?: string }>;
    }>;
}

interface ImportClaims {
    runtime: string[];
    types: string[];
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

function textFromToolResult(result: unknown, name: string): string {
    const toolResult = result as ToolResult;
    expect(toolResult?.isError, `${name} MCP tool result`).not.toBe(true);
    const content = toolResult?.content ?? [];
    return content.filter((item) => item.type === "text").map((item) => item.text ?? "").join("\n");
}

function storyIdsIn(text: string): string[] {
    return [...new Set(text.match(/\b[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*\b/g) ?? [])];
}

function typeExports(): Set<string> {
    const source = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
    const file = ts.createSourceFile("src/index.ts", source, ts.ScriptTarget.Latest, true);
    const names = new Set<string>();
    for (const statement of file.statements) {
        if (!ts.isExportDeclaration(statement) || !statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue;
        for (const element of statement.exportClause.elements) {
            if (statement.isTypeOnly || element.isTypeOnly) names.add(element.name.text);
        }
    }
    return names;
}

function publicImportClaims(text: string): ImportClaims {
    const claims: ImportClaims = { runtime: [], types: [] };
    for (const match of text.matchAll(/\bimport\s+(type\s+)?\{([^{}]*?)\}\s*from\s*["']@ui-starter\/ui["']/g)) {
        const importIsTypeOnly = Boolean(match[1]);
        for (const claim of match[2].split(",")) {
            const typeOnly = importIsTypeOnly || /^\s*type\s+/.test(claim);
            const name = claim.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
            if (name) claims[typeOnly ? "types" : "runtime"].push(name);
        }
    }
    return {
        runtime: [...new Set(claims.runtime)],
        types: [...new Set(claims.types)],
    };
}

function expectPublicImports(text: string, label: string, exportedTypes: ReadonlySet<string>) {
    const claims = publicImportClaims(text);
    for (const name of claims.runtime) expect(publicExports, `${label} claims runtime export ${name}`).toContain(name);
    for (const name of claims.types) expect(exportedTypes, `${label} claims type export ${name}`).toContain(name);
    return claims.runtime;
}

function validateManifestImports(manifest: ComponentManifest, exportedTypes: ReadonlySet<string>) {
    const discovered = new Set<string>();
    for (const [id, component] of Object.entries(manifest.components ?? {})) {
        const entries = [component.import, ...Object.values(component.subcomponents ?? {}).map((item) => item.import)];
        for (const story of component.stories) entries.push(story.snippet, story.description);
        for (const source of entries) {
            if (!source) continue;
            for (const name of expectPublicImports(source, id, exportedTypes)) discovered.add(name);
        }
    }
    expect([...discovered].sort(), "Every public control, hook and utility should have a real catalog import").toEqual([...publicExports].sort());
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
    for (const name of ["docs-list", "docs-show", "docs-show-story", "stories-find-by-component", "stories-preview"]) expect(toolNames, `MCP tool ${name}`).toContain(name);

    const [indexResponse, manifestResponse, listResult] = await Promise.all([
        request.get("/index.json"),
        request.get("/manifests/components.json"),
        rpc("tools/call", { name: "docs-list", arguments: { withStoryIds: true } }),
    ]);
    expect(indexResponse.ok()).toBe(true);
    expect(manifestResponse.ok()).toBe(true);
    const manifest = (await manifestResponse.json()) as ComponentManifest;
    const exportedTypes = typeExports();
    const index = (await indexResponse.json()) as { entries: Record<string, StoryEntry> };
    const indexedStories = Object.values(index.entries).filter((entry) => entry.type === "story");
    const indexedIds = indexedStories.map((entry) => entry.id).sort();
    const discoverableIds = storyIdsIn(textFromToolResult(listResult, "docs-list")).sort();
    const componentStory = indexedStories.find((entry) => entry.title === "Components/Text field");
    const compositionStory = indexedStories.find((entry) => entry.title === "Patterns/Wizard");
    expect(componentStory, "Find the representative component by its current Storybook metadata").toBeDefined();
    expect(compositionStory, "Find the representative composition by its current Storybook metadata").toBeDefined();

    // docs-show is the catalog lookup by component/group; story lookups use IDs from the live index.
    const groupResult = await rpc("tools/call", { name: "docs-show", arguments: { id: "components-text-field" } });
    const componentResult = await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: componentStory!.id } });
    const compositionResult = await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: compositionStory!.id } });
    const groupText = textFromToolResult(groupResult, "docs-show");
    const componentText = textFromToolResult(componentResult, "docs-show-story component");
    const compositionText = textFromToolResult(compositionResult, "docs-show-story composition");
    expect(groupText.trim().length, "Group lookup should return catalog documentation").toBeGreaterThan(0);
    expect(componentText).toContain("TextField");
    expect(compositionText).toContain("Wizard");

    validateManifestImports(manifest, exportedTypes);
    expect(expectPublicImports(componentText, "Component story docs", exportedTypes)).toContain("TextField");
    expect(expectPublicImports(compositionText, "Composition story docs", exportedTypes)).toEqual(expect.arrayContaining(["Steps", "Button", "TextField", "Select"]));
    expect(compositionText, "The lookup should return the consumer example displayed in the story").toContain("export function");

    for (const [title, example] of [
        ["Patterns/Account information integration", "AccountInformation"],
        ["Patterns/Product settings integration", "ProductSettings"],
    ]) {
        const story = indexedStories.find((entry) => entry.title === title);
        expect(story, title).toBeDefined();
        const result = await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: story!.id } });
        const docs = textFromToolResult(result, title);
        expect(docs).toContain("Consumer example");
        expect(docs).toContain(`export function ${example}(`);
    }

    const note = indexedStories.find(entry => entry.title === "Modules/Markdown note");
    expect(note).toBeDefined();
    const richGroup = textFromToolResult(await rpc("tools/call", { name: "docs-show", arguments: { id: note!.id.split("--")[0] } }), "Optional note group");
    expect(richGroup).toContain("@ui-starter/ui/rich-content");
    const richStory = textFromToolResult(await rpc("tools/call", { name: "docs-show-story", arguments: { storyId: note!.id } }), "Optional note story");
    expect(richStory).toContain("Consumer example");
    expect(richStory).toContain("@ui-starter/ui/rich-content");

    expect(discoverableIds, "docs-list should preserve every published story ID, including siblings that share a title").toEqual(indexedIds);
});
