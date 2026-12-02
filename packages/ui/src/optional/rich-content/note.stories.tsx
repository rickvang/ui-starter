import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MarkdownNote, MarkdownNoteEditor } from "@ui-starter/ui/rich-content";
import { docsFromSnippet, noteEditingSnippet, noteReadingSnippet } from "../../../.storybook/story-snippets";

const source = [
    "## Shipment handoff", "", "The **dispatch team** confirmed delivery. See https://example.org/runbook.",
    "", "```json", '{ "attempts": 2, "resolved": true }', "```",
].join("\n");

const meta = { title: "Modules/Markdown note", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Reading: Story = {
    ...docsFromSnippet(noteReadingSnippet),
    render: () => <div className="max-w-2xl"><MarkdownNote source={source} label="Shipment handoff" /></div>,
};

function EditingExample() {
    const [value, setValue] = useState(source);
    return <div className="max-w-2xl"><MarkdownNoteEditor label="Handoff note" value={value} onChange={setValue} /></div>;
}
export const Editing: Story = { ...docsFromSnippet(noteEditingSnippet), render: () => <EditingExample /> };
