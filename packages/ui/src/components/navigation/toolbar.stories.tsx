import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { toolbarSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";
import { Toolbar } from "./toolbar";

function ToolbarExample() {
    const [folder, setFolder] = useState<"Drafts" | "Published" | "Archive">("Drafts");
    const [reviewed, setReviewed] = useState(false);
    const [pinned, setPinned] = useState(false);
    const [priority, setPriority] = useState(false);
    const [copyReady, setCopyReady] = useState(false);
    const [moveDisabled, setMoveDisabled] = useState(false);
    const [copyActionAvailable, setCopyActionAvailable] = useState(true);
    return (
        <div className="flex w-screen max-w-none flex-col gap-spacing-03 px-spacing-04">
            <Toolbar
                label="Document actions"
                actions={[
                    { id: "move", label: `Move to ${folder === "Drafts" ? "Published" : "Drafts"}`, disabled: moveDisabled, onSelect: () => setFolder((current) => current === "Drafts" ? "Published" : "Drafts") },
                    { id: "review", label: reviewed ? "Mark unreviewed" : "Mark reviewed", onSelect: () => setReviewed((current) => !current) },
                    { id: "pin", label: pinned ? "Unpin document" : "Pin document", onSelect: () => setPinned((current) => !current) },
                    { id: "archive", label: "Move to Archive", onSelect: () => setFolder("Archive") },
                    { id: "priority", label: priority ? "Clear follow-up flag" : "Flag for follow-up", onSelect: () => setPriority((current) => !current) },
                    ...(copyActionAvailable ? [{ id: "copy", label: copyReady ? "Reset local copy" : "Mark local copy ready", onSelect: () => setCopyReady((current) => !current) }] : []),
                    { id: "delete", label: "Delete document", disabled: true, onSelect: () => undefined },
                ]}
            />
            <p role="status" aria-live="polite" className="text-sm text-muted">
                Folder: {folder} · {reviewed ? "Reviewed" : "Needs review"} · {pinned ? "Pinned" : "Not pinned"} · {priority ? "Flagged for follow-up" : "No follow-up flag"} · Local copy: {copyReady ? "Ready" : "Not ready"}
            </p>
            <div className="flex flex-wrap gap-spacing-02">
                <button type="button" className="text-xs text-muted underline" onClick={() => setMoveDisabled((current) => !current)}>
                    Toggle move availability
                </button>
                <button type="button" className="text-xs text-muted underline" onClick={() => setCopyActionAvailable((current) => !current)}>
                    Toggle local-copy action
                </button>
            </div>
        </div>
    );
}

const meta = {
    title: "Components/Toolbar",
    component: Toolbar,
    parameters: { docs: { description: { component: "A labelled toolbar with one roving tab stop. Actions that do not fit move into a measured More actions menu." } } },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = Omit<StoryObj<typeof meta>, "args">;

export const Default: Story = {
    name: "Actions with measured overflow",
    render: () => <ToolbarExample />,
    ...docsFromSnippet(toolbarSnippet),
};
