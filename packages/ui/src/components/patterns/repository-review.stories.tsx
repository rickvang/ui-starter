import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { compositionNote, copyableDocs, repositoryReviewSnippet } from "../../../.storybook/story-snippets";
import { Select } from "../base/select";
import { TextField } from "../base/text-field";
import { Table, type TableColumn, type TableItem } from "../modules/table";
import { Splitter } from "../layout/splitter";
import { Tree, type TreeNode } from "../navigation/tree";

type RepositoryEntry = {
    id: string;
    name: string;
    kind: "folder" | "file";
    updated: string;
    owner?: string;
    revision?: string;
    lines?: number;
    children?: RepositoryEntry[];
};

const repository: RepositoryEntry[] = [
    { id: "northstar", name: "northstar", kind: "folder", updated: "", children: [
        { id: "northstar/apps", name: "apps", kind: "folder", updated: "", children: [
            { id: "northstar/apps/web", name: "web", kind: "folder", updated: "", children: [
                { id: "northstar/apps/web/routes", name: "routes", kind: "folder", updated: "", children: [
                    { id: "activity", name: "activity.tsx", kind: "file", updated: "2026-11-27", owner: "A. Kim", revision: "8f21c4a", lines: 38 },
                    { id: "dashboard", name: "dashboard.tsx", kind: "file", updated: "2026-11-21", owner: "J. Lee", revision: "43ad098", lines: 54 },
                ] },
            ] },
        ] },
        { id: "northstar/docs", name: "docs", kind: "folder", updated: "", children: [
            { id: "northstar/docs/decisions", name: "decisions", kind: "folder", updated: "", children: [
                { id: "tree-report", name: "tree-report.md", kind: "file", updated: "2026-12-02", owner: "R. Chen", revision: "c53b912", lines: 21 },
            ] },
        ] },
        { id: "northstar/packages", name: "packages", kind: "folder", updated: "", children: [
            { id: "northstar/packages/ui", name: "ui", kind: "folder", updated: "", children: [
                { id: "northstar/packages/ui/src", name: "src", kind: "folder", updated: "", children: [
                    { id: "northstar/packages/ui/src/components", name: "components", kind: "folder", updated: "", children: [
                        { id: "northstar/packages/ui/src/components/navigation", name: "navigation", kind: "folder", updated: "", children: [
                            { id: "northstar/packages/ui/src/components/navigation/toolbar.tsx", name: "toolbar.tsx", kind: "file", updated: "2026-12-01", owner: "M. Park", revision: "be7206d", lines: 126 },
                            { id: "northstar/packages/ui/src/components/navigation/tree.tsx", name: "tree.tsx", kind: "file", updated: "2026-11-30", owner: "M. Park", revision: "d11b0a2", lines: 144 },
                        ] },
                    ] },
                    { id: "northstar/packages/ui/src/report-table.tsx", name: "report-table.tsx", kind: "file", updated: "2026-11-28", owner: "A. Kim", revision: "24ca702", lines: 92 },
                ] },
                { id: "northstar/packages/ui/README.md", name: "README.md", kind: "file", updated: "2026-11-16", owner: "J. Lee", revision: "6e131cf", lines: 34 },
            ] },
        ] },
    ] },
];

const columns: readonly TableColumn[] = [
    { id: "name", header: "Path", kind: "name" },
    { id: "revision", header: "Latest revision", kind: "date" },
    { id: "owner", header: "Owner", kind: "text" },
];

function filesBelow(entry: RepositoryEntry): RepositoryEntry[] {
    return entry.kind === "file" ? [entry] : (entry.children ?? []).flatMap(filesBelow);
}

function latest(entry: RepositoryEntry): string {
    return entry.kind === "file" ? entry.updated : filesBelow(entry).map((file) => file.updated).sort().at(-1) ?? "";
}

function allFolders(entries: RepositoryEntry[]): string[] {
    return entries.flatMap((entry) => entry.kind === "folder" ? [entry.id, ...allFolders(entry.children ?? [])] : []);
}

function findEntry(entries: RepositoryEntry[], id: string | null): RepositoryEntry | undefined {
    for (const entry of entries) {
        if (entry.id === id) return entry;
        const child = entry.children && findEntry(entry.children, id);
        if (child) return child;
    }
}

function parentOf(entries: RepositoryEntry[], id: string): RepositoryEntry | undefined {
    for (const entry of entries) {
        if (entry.children?.some((child) => child.id === id)) return entry;
        const parent = entry.children && parentOf(entry.children, id);
        if (parent) return parent;
    }
}

function sortedAndPruned(entries: RepositoryEntry[], query: string, order: "name" | "recent"): RepositoryEntry[] {
    const needle = query.trim().toLowerCase();
    const siblings = [...entries].sort((a, b) => order === "name"
        ? a.name.localeCompare(b.name)
        : latest(b).localeCompare(latest(a)) || a.name.localeCompare(b.name));
    return siblings.flatMap((entry) => {
        const children = entry.children ? sortedAndPruned(entry.children, query, order) : undefined;
        const matches = !needle || [entry.name, entry.id, entry.owner ?? "", entry.revision ?? ""].some((value) => value.toLowerCase().includes(needle));
        if (matches) return [{ ...entry, children: entry.children && needle ? sortedAndPruned(entry.children, "", order) : children }];
        return children?.length ? [{ ...entry, children }] : [];
    });
}

function toTreeNodes(entries: RepositoryEntry[]): TreeNode[] {
    return entries.map((entry) => ({
        id: entry.id,
        label: entry.kind === "folder"
            ? `${entry.name} · ${filesBelow(entry).length} files · latest ${latest(entry) || "—"}`
            : `${entry.name} · ${entry.updated}`,
        children: entry.children ? toTreeNodes(entry.children) : undefined,
    }));
}

function toReportItem(entry: RepositoryEntry): TableItem {
    const fileCount = filesBelow(entry);
    return {
        id: entry.id,
        name: entry.name,
        status: entry.kind === "folder" ? "Folder" : "File",
        statusVariant: "neutral",
        values: {
            revision: latest(entry) || "—",
            owner: entry.owner ?? "—",
            lines: String(entry.lines ?? fileCount.reduce((sum, file) => sum + (file.lines ?? 0), 0)),
        },
        children: entry.children?.map(toReportItem),
    };
}

function RepositoryReviewExample() {
    const [query, setQuery] = useState("");
    const [order, setOrder] = useState<"name" | "recent">("name");
    const [activeId, setActiveId] = useState("northstar/packages/ui/src/components/navigation/toolbar.tsx");
    const [fileId, setFileId] = useState("northstar/packages/ui/src/components/navigation/toolbar.tsx");
    const orderedEntries = useMemo(() => sortedAndPruned(repository, query, order), [query, order]);
    const active = findEntry(repository, activeId) ?? repository[0]!;
    const folder = active.kind === "folder" ? active : parentOf(repository, active.id) ?? repository[0]!;
    const visibleFiles = filesBelow({ ...folder, children: sortedAndPruned(folder.children ?? [], query, order) });
    const selectedFile = findEntry(repository, fileId);
    const visibleChildren = sortedAndPruned(folder.children ?? [], query, order);
    const reportItems = visibleChildren.filter((entry) => !query || findEntry(visibleFiles, entry.id) || filesBelow(entry).some((file) => visibleFiles.some((visible) => visible.id === file.id))).map(toReportItem);
    const reportSelection = selectedFile && visibleFiles.some((file) => file.id === selectedFile.id) ? selectedFile.id : undefined;
    const treeNodes = toTreeNodes(orderedEntries);

    const browser = (
        <section className="min-w-0 space-y-spacing-03" aria-label="Repository browser">
            <h2 className="text-base font-semibold">northstar repository</h2>
            <div className="grid gap-spacing-03 sm:grid-cols-[minmax(12rem,1fr)_12rem]">
                <TextField label="Search repository" value={query} onChange={(event) => {
                    const next = event.target.value;
                    const visible = sortedAndPruned(repository, next, order);
                    setQuery(next);
                    if (activeId && !findEntry(visible, activeId)) setActiveId(repository[0]!.id);
                    if (fileId && !findEntry(visible, fileId)) setFileId("");
                }} />
                <Select label="Sort siblings" value={order} onChange={(event) => setOrder(event.target.value as "name" | "recent")} options={[
                    { value: "name", label: "Name" },
                    { value: "recent", label: "Latest revision" },
                ]} />
            </div>
            <div className="max-h-56 overflow-auto rounded-md border border-line p-spacing-02">
                <Tree
                    label="Repository hierarchy"
                    nodes={treeNodes}
                    defaultExpandedIds={allFolders(repository)}
                    value={activeId}
                    onValueChange={(id) => {
                        setActiveId(id ?? "");
                        const entry = findEntry(repository, id);
                        if (entry?.kind === "file") setFileId(entry.id);
                        else if (entry) setFileId(filesBelow(entry)[0]?.id ?? "");
                    }}
                />
            </div>
            <div className="min-w-0 overflow-x-auto">
                <Table
                    label={`Revision report for ${folder.name}`}
                    items={reportItems}
                    columns={columns}
                    value={reportSelection}
                    selectable="single"
                    expandable
                    onValueChange={(id) => {
                        const entry = findEntry(repository, id);
                        if (!entry) return;
                        setActiveId(entry.id);
                        setFileId(entry.kind === "file" ? entry.id : filesBelow(entry)[0]?.id ?? "");
                    }}
                />
            </div>
        </section>
    );
    const inspector = (
        <article aria-label="Selected file inspector" className="min-w-0 space-y-spacing-03">
            <h2 className="text-base font-semibold">File inspector</h2>
            {selectedFile?.kind === "file" ? <>
                <h3 className="break-all text-lg font-semibold">{selectedFile.name}</h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-spacing-03 gap-y-spacing-02 text-sm">
                    <dt className="text-muted">Path</dt><dd className="break-all">{selectedFile.id}</dd>
                    <dt className="text-muted">Latest revision</dt><dd>{selectedFile.updated} · {selectedFile.revision}</dd>
                    <dt className="text-muted">Owner</dt><dd>{selectedFile.owner}</dd>
                    <dt className="text-muted">Changed lines</dt><dd>{selectedFile.lines}</dd>
                </dl>
            </> : <p className="text-sm text-muted">Choose a visible file to inspect its revision.</p>}
        </article>
    );

    return (
        <main className="mx-auto w-full max-w-7xl space-y-spacing-04 p-spacing-04 text-ink">
            <header>
                <h1 className="text-display-xs font-semibold">Repository review</h1>
                <p className="text-sm text-muted">Browse a hierarchy, compare latest revisions, and inspect a file.</p>
            </header>
            <div className="space-y-spacing-04 lg:hidden">
                {browser}
                <div className="rounded-md border border-line bg-surface p-spacing-04">{inspector}</div>
            </div>
            <Splitter className="hidden lg:grid" start={browser} end={inspector} resize={{
                label: "Repository and inspector panes",
                defaultValue: 58,
                min: 40,
                max: 75,
            }} />
        </main>
    );
}

const meta = {
    title: "Patterns/Repository Review",
    parameters: {
        layout: "fullscreen",
        docs: { description: { component: "A copy-and-adapt hierarchy report. Tree keeps the deep repository keyboard-accessible; Table presents a caller-prepared, one-level report for the selected folder. The app owns recursive sibling ordering and search pruning, latest-descendant rollups, and file details. Splitter resizes the inspector on desktop; the layout stacks on mobile." } },
    },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const InspectChanges: Story = {
    name: "Browse repository revisions",
    render: () => <RepositoryReviewExample />,
    parameters: { docs: copyableDocs(repositoryReviewSnippet, compositionNote) },
};
