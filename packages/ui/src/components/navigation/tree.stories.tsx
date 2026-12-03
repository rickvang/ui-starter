import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { treeSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";
import { Button } from "../base/button";
import { Tree, type TreeNode } from "./tree";

function TreeExample() {
    const [selected, setSelected] = useState<string | null>("roadmap");
    const [message, setMessage] = useState("Choose a file or folder.");
    const [showRoadmap, setShowRoadmap] = useState(true);
    const nodes: readonly TreeNode[] = [
        { id: "planning", label: "Planning", children: [
            ...(showRoadmap ? [{ id: "roadmap", label: "Roadmap.docx" }] : []),
            { id: "budget", label: "Budget.xlsx" },
            { id: "notes", label: "Notes.docx", disabled: true },
        ] },
        { id: "operations", label: "Operations", children: [
            { id: "runbook", label: "Runbook.docx" },
        ] },
    ];
    return (
        <div className="flex max-w-sm flex-col gap-spacing-03">
            <Tree
                label="Workspace documents"
                nodes={nodes}
                defaultExpandedIds={["planning"]}
                value={selected}
                onValueChange={(next, node) => {
                    setSelected(next);
                    setMessage(node ? `Selected ${node.label}.` : "Selection cleared.");
                }}
            />
            <p role="status" aria-live="polite" className="text-sm text-muted">{message}</p>
            <Button variant="secondary" size="dense" onClick={() => {
                if (showRoadmap && selected === "roadmap") {
                    setSelected(null);
                    setMessage("The removed file is no longer selected.");
                }
                setShowRoadmap((current) => !current);
            }}>
                {showRoadmap ? "Hide Roadmap file" : "Restore Roadmap file"}
            </Button>
            <Button variant="secondary" size="dense" onClick={() => { setSelected(null); setMessage("Selection cleared."); }}>Clear selection</Button>
        </div>
    );
}

const meta = {
    title: "Components/Tree",
    component: Tree,
    parameters: { docs: { description: { component: "A labelled document tree with arrow-key movement, branch expansion, typeahead, selection, and a single roving tab stop." } } },
} satisfies Meta<typeof Tree>;

export default meta;
type Story = Omit<StoryObj<typeof meta>, "args">;

export const Default: Story = {
    name: "Navigate and select documents",
    render: () => <TreeExample />,
    ...docsFromSnippet(treeSnippet),
};
