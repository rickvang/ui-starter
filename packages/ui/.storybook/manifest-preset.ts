import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { getComponentIdFromEntry, getStoryImportPathFromEntry } from "storybook/internal/common";
import type { ComponentManifest, ComponentsManifest, IndexEntry, StoryDocsPayload } from "storybook/internal/types";
import ts from "typescript";

type StoryDocsProvider = (input: { entry: IndexEntry }) => Promise<StoryDocsPayload | undefined>;

type PresetOptions = {
    manifestEntries: IndexEntry[];
    presets: {
        apply: (extension: string, input?: unknown) => Promise<unknown>;
    };
};

type ManifestCollection = Record<string, unknown> & { components?: ComponentsManifest };

const supplementaryExports = {
    "modules-forms": [
        {
            name: "DensityProvider",
            path: "./src/components/base/density.tsx",
            description: "Provides a density context to descendants. Form uses it to pass its resolved density to child controls.",
        },
        {
            name: "useDensity",
            path: "./src/components/base/density.tsx",
            description: "Returns an explicit density override or the current DensityProvider value.",
        },
        {
            name: "useFormPending",
            path: "./src/components/base/form.tsx",
            description: "Returns the pending state provided by Form; FormSubmit uses it to disable submission.",
        },
    ],
    "layout-overlays": [
        {
            name: "Dialog",
            path: "./src/components/layout/dialog.tsx",
            description: "Controlled confirmation dialog with confirm and cancel actions.",
        },
        {
            name: "Drawer",
            path: "./src/components/layout/drawer.tsx",
            description: "Drawer overlay exported by the UI package.",
        },
        {
            name: "SlideIn",
            path: "./src/components/layout/slide-in.tsx",
            description: "Slide-in overlay exported by the UI package.",
        },
        {
            name: "BottomSheet",
            path: "./src/components/layout/bottom-sheet.tsx",
            description: "Bottom sheet overlay exported by the UI package.",
        },
        {
            name: "Popover",
            path: "./src/components/layout/popover.tsx",
            description: "Popover overlay exported by the UI package.",
        },
        {
            name: "Expandable",
            path: "./src/components/layout/expandable.tsx",
            description: "Expandable disclosure control exported by the UI package.",
        },
    ],
    "modules-shell": [
        {
            name: "shellDomainHelp",
            path: "./src/components/modules/shell-actions.tsx",
            description: "Returns the help title and body for the projects, members, or billing shell domain.",
        },
    ],
} as const;

type PublicExport = { exportedName: string; sourceName: string; isTypeOnly: boolean };
type ConsumerImports = Map<string, { values: string[]; types: string[] }>;

function findSourceFile(modulePath: string, fromFile: string): string | undefined {
    const base = resolve(dirname(fromFile), modulePath);
    const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.jsx`, resolve(base, "index.ts"), resolve(base, "index.tsx")];
    return candidates.find((candidate) => existsSync(candidate));
}

function publicExports(indexSource: string, indexPath: string): { byFile: Map<string, PublicExport[]>; all: Map<string, PublicExport> } {
    const sourceFile = ts.createSourceFile(indexPath, indexSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const byFile = new Map<string, PublicExport[]>();
    const all = new Map<string, PublicExport>();
    for (const statement of sourceFile.statements) {
        if (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
        if (!statement.exportClause || !ts.isNamedExports(statement.exportClause)) continue;
        const target = findSourceFile(statement.moduleSpecifier.text, indexPath);
        if (!target) continue;
        for (const element of statement.exportClause.elements) {
            const item = {
                exportedName: element.name.text,
                sourceName: element.propertyName?.text ?? element.name.text,
                isTypeOnly: statement.isTypeOnly || element.isTypeOnly,
            };
            const entries = byFile.get(target) ?? [];
            entries.push(item);
            byFile.set(target, entries);
            all.set(item.exportedName, item);
        }
    }
    return { byFile, all };
}

function collectConsumerImports(source: string, storyPath: string, exportsByFile: Map<string, PublicExport[]>, allExports: Map<string, PublicExport>): ConsumerImports {
    const sourceFile = ts.createSourceFile(storyPath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const imports: ConsumerImports = new Map();
    const add = (moduleName: string, category: "values" | "types", specifier: string) => {
        const bucket = imports.get(moduleName) ?? { values: [], types: [] };
        bucket[category].push(specifier);
        imports.set(moduleName, bucket);
    };

    for (const statement of sourceFile.statements) {
        if (!ts.isImportDeclaration(statement) || !statement.importClause || !statement.moduleSpecifier || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
        const moduleName = statement.moduleSpecifier.text;
        const bindings = statement.importClause.namedBindings;
        if (!bindings || !ts.isNamedImports(bindings)) continue;
        const sourceModule = moduleName === "@ui-starter/ui" ? allExports : undefined;
        const localExports = moduleName !== "@ui-starter/ui" && moduleName !== "react"
            ? exportsByFile.get(findSourceFile(moduleName, storyPath) ?? "")
            : undefined;
        if (moduleName !== "@ui-starter/ui" && moduleName !== "react" && !localExports) continue;
        for (const element of bindings.elements) {
            const localName = element.propertyName?.text ?? element.name.text;
            if (moduleName === "react") {
                add(moduleName, statement.importClause.isTypeOnly || element.isTypeOnly ? "types" : "values", element.propertyName ? `${localName} as ${element.name.text}` : element.name.text);
                continue;
            }
            const exported = sourceModule?.get(localName) ?? localExports?.find((item) => item.sourceName === localName);
            if (!exported) continue;
            add("@ui-starter/ui", statement.importClause.isTypeOnly || element.isTypeOnly || exported.isTypeOnly ? "types" : "values", element.propertyName ? `${exported.exportedName} as ${element.name.text}` : exported.exportedName);
        }
    }
    return imports;
}

function importStatements(imports: ConsumerImports): string | undefined {
    const lines: string[] = [];
    for (const [moduleName, names] of imports) {
        const values = [...new Set(names.values)];
        const types = [...new Set(names.types)];
        if (values.length) lines.push(`import { ${values.join(", ")} } from '${moduleName}';`);
        if (types.length) lines.push(`import type { ${types.join(", ")} } from '${moduleName}';`);
    }
    return lines.length ? lines.join("\n") : undefined;
}

function appendDescription(current: string | undefined, addition: string): string {
    if (current?.includes(addition)) return current;
    return current ? `${current}\n\n${addition}` : addition;
}

function kindForPath(path: string): string | undefined {
    if (path.includes("/patterns/")) return "Workflow pattern: copy the composition from this story and import its controls from the public UI package.";
    if (path.includes("/foundations/")) return "Design foundation: this story documents design tokens or visual roles, not a ready-made UI component.";
    if (path.includes("/templates/")) return "Catalog guidance: this story explains the library and is not a product component.";
    return undefined;
}

function relatedExport(name: string, path: string, description: string): NonNullable<ComponentManifest["subcomponents"]>[string] {
    return {
        name,
        path,
        description,
        import: `import { ${name} } from '@ui-starter/ui';`,
        jsDocTags: {},
    };
}

export async function experimental_manifests(
    existing: ManifestCollection = {},
    options: PresetOptions,
): Promise<ManifestCollection> {
    const components = existing.components?.components ?? {};
    const indexPath = resolve(process.cwd(), "src/index.ts");
    const indexTs = await readFile(indexPath, "utf8");
    const { byFile: exportsByFile, all: allExports } = publicExports(indexTs, indexPath);
    const provider = (await options.presets.apply("experimental_storyDocsProvider", async () => undefined)) as StoryDocsProvider;
    const groupedEntries = new Map<string, IndexEntry[]>();

    for (const entry of options.manifestEntries) {
        if (entry.type !== "story") continue;
        const componentId = getComponentIdFromEntry(entry);
        if (!componentId) continue;
        const entries = groupedEntries.get(componentId) ?? [];
        entries.push(entry);
        groupedEntries.set(componentId, entries);
    }

    for (const [componentId, entries] of groupedEntries) {
        let component = components[componentId];
        const firstPath = getStoryImportPathFromEntry(entries[0]);
        if (!component && firstPath) {
            component = {
                id: componentId,
                name: entries[0].title,
                path: firstPath,
                stories: [],
                jsDocTags: {},
            };
            components[componentId] = component;
        }
        if (!component) continue;

        const storyById = new Map(component.stories.map((story) => [story.id, story]));
        const files = new Map<string, IndexEntry>();
        for (const entry of entries) {
            const importPath = getStoryImportPathFromEntry(entry);
            if (importPath && !files.has(importPath)) files.set(importPath, entry);
            if (!storyById.has(entry.id)) storyById.set(entry.id, { id: entry.id, name: entry.name });
        }

        const consumerImports: ConsumerImports = new Map();
        for (const [importPath, entry] of files) {
            try {
                const source = await readFile(resolve(process.cwd(), importPath), "utf8");
                const fileImports = collectConsumerImports(source, resolve(process.cwd(), importPath), exportsByFile, allExports);
                for (const [moduleName, names] of fileImports) {
                    const bucket = consumerImports.get(moduleName) ?? { values: [], types: [] };
                    bucket.values.push(...names.values);
                    bucket.types.push(...names.types);
                    consumerImports.set(moduleName, bucket);
                }
            } catch {
                // The Storybook index remains authoritative for story discovery if a file is unreadable.
            }
            try {
                const docs = await provider({ entry });
                for (const story of Object.values(docs?.stories ?? {})) {
                    const existingStory = storyById.get(story.id);
                    storyById.set(story.id, { ...existingStory, ...story });
                }
            } catch {
                // Keep the indexed story ID even if static snippet extraction fails.
            }
        }

        component.stories = [...storyById.values()];
        const componentImports = importStatements(consumerImports);
        if (componentImports) component.import = componentImports;
        else delete component.import;

        const kind = kindForPath(component.path);
        if (kind) component.description = appendDescription(component.description, kind);

        const related = supplementaryExports[componentId as keyof typeof supplementaryExports];
        if (related) {
            component.subcomponents = { ...component.subcomponents };
            for (const item of related) {
                if (!allExports.has(item.name)) continue;
                component.subcomponents[item.name] = relatedExport(item.name, item.path, item.description);
            }
        }
    }

    return {
        ...existing,
        components: {
            ...(existing.components ?? { v: 0, components: {} }),
            components,
        },
    };
}
