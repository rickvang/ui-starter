import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { compositionNote, copyableDocs, documentLibrarySnippet } from "../../../.storybook/story-snippets";
import { Tabs } from "../navigation/tabs";
import { Toolbar } from "../navigation/toolbar";
import { Tree, type TreeNode } from "../navigation/tree";

type Folder = "Drafts" | "Published" | "Archived";
type DocumentRecord = { id: string; name: string; folder: Folder; reviewed: boolean };

const initialDocuments: readonly DocumentRecord[] = [
    { id: "proposal", name: "Platform proposal.docx", folder: "Drafts", reviewed: false },
    { id: "timeline", name: "Delivery timeline.xlsx", folder: "Published", reviewed: true },
    { id: "research", name: "Customer research.docx", folder: "Drafts", reviewed: false },
    { id: "brief", name: "Launch brief.docx", folder: "Published", reviewed: true },
    { id: "archive", name: "2025 release notes.docx", folder: "Archived", reviewed: true },
];

function DocumentLibraryExample() {
    const [documents, setDocuments] = useState(initialDocuments);
    const [selectedId, setSelectedId] = useState<string | null>("proposal");
    const [notice, setNotice] = useState("Select a document to inspect it.");
    const selected = documents.find((document) => document.id === selectedId);
    const folders: readonly Folder[] = ["Drafts", "Published", "Archived"];
    const nodes: readonly TreeNode[] = folders.map((folder) => ({
        id: folder,
        label: folder,
        children: documents.filter((document) => document.folder === folder).map((document) => ({ id: document.id, label: document.name })),
    }));
    const nextFolder: Folder = selected?.folder === "Drafts" ? "Published" : "Drafts";

    return (
        <div className="grid w-full gap-spacing-04 sm:grid-cols-[14rem_minmax(0,1fr)]">
            <aside className="min-w-0 rounded-md border border-line bg-surface p-spacing-03">
                <h2 className="mb-spacing-03 text-sm font-semibold text-ink">Workspace files</h2>
                <Tree
                    label="Document folders"
                    nodes={nodes}
                    defaultExpandedIds={[...folders]}
                    value={selectedId}
                    onValueChange={(next, node) => {
                        setSelectedId(next);
                        setNotice(node ? `Selected ${node.label}.` : "Selection cleared.");
                    }}
                />
            </aside>
            <main className="flex min-w-0 flex-col gap-spacing-04 rounded-md border border-line bg-surface p-spacing-04">
                {selected ? (
                    <>
                        <Toolbar
                            label="Document actions"
                            actions={[
                                { id: "move", label: `Move to ${nextFolder}`, onSelect: () => {
                                    setDocuments((current) => current.map((document) => document.id === selected.id ? { ...document, folder: nextFolder } : document));
                                    setNotice(`${selected.name} moved to ${nextFolder}.`);
                                } },
                                { id: "review", label: selected.reviewed ? "Mark unreviewed" : "Mark reviewed", onSelect: () => {
                                    setDocuments((current) => current.map((document) => document.id === selected.id ? { ...document, reviewed: !document.reviewed } : document));
                                    setNotice(`${selected.name} review status updated.`);
                                } },
                            ]}
                        />
                        <div className="flex flex-col gap-spacing-02">
                            <h2 className="text-lg font-semibold text-ink">{selected.name}</h2>
                            <p className="text-sm text-muted">Folder: {selected.folder} · {selected.reviewed ? "Reviewed" : "Needs review"}</p>
                        </div>
                        <Tabs
                            label="Document details"
                            overflow
                            items={[
                                { value: "overview", label: "Overview", content: "Current document details and summary." },
                                { value: "activity", label: "Activity", content: "Recent edits, reviews, and comments." },
                                { value: "versions", label: "Versions", content: "Three saved versions are available." },
                                { value: "access", label: "Access", content: "Shared with the planning team." },
                                { value: "related", label: "Related files", content: "Related documents in this library." },
                            ]}
                        />
                    </>
                ) : <p className="text-sm text-muted">No document selected.</p>}
                <p role="status" aria-live="polite" className="text-sm text-ink">{notice}</p>
            </main>
        </div>
    );
}

const meta = {
    title: "Patterns/Document Library",
    parameters: { docs: { description: { component: "A copy-and-adapt document workflow combining a selectable folder tree, roving action toolbar, measured tabs, and visible move/review results." } } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    name: "Browse and organize documents",
    render: () => <DocumentLibraryExample />,
    parameters: { docs: copyableDocs(documentLibrarySnippet, compositionNote) },
};
