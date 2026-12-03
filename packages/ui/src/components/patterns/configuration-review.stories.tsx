import type { Meta, StoryObj } from "@storybook/react-vite";
import { configurationReviewSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { useState } from "react";
import { Splitter, Tree, type TreeNode } from "@ui-starter/ui";
import { MarkdownNote } from "@ui-starter/ui/rich-content";

const files = [
    { id: "labels", name: "labels.json", code: '{"dock": "B", "aisle": 4}', lines: 1 },
    { id: "theme", name: "theme.json", code: '{"surface": "canvas", "ready": true}', lines: 1 },
];
const folders: TreeNode[] = [{ id: "config", label: "config", children: files.map(file => ({ id: file.id, label: file.name })) }];

function ConfigurationReview() {
    const [file, setFile] = useState(files[0]);
    const navigator = <Tree label="Configuration files" nodes={folders} defaultExpandedIds={["config"]} value={file.id}
        onValueChange={id => { const match = files.find(item => item.id === id); if (match) setFile(match); }} />;
    const source = <MarkdownNote label={"Source of " + file.name} source={["~~~json", file.code, "~~~"].join("\n")} />;
    return <main className="mx-auto max-w-4xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Review configuration</h1>
        <div className="hidden sm:block"><Splitter resize={{ label: "File navigator width", defaultValue: 33 }} start={navigator} end={source} /></div>
        <div className="grid gap-spacing-03 sm:hidden">{navigator}{source}</div>
        <details><summary className="w-fit cursor-pointer focus-visible:focus-ring">File inspector</summary>
            <p>{file.name} · {file.lines} line · JSON</p></details>
        <details><summary className="w-fit cursor-pointer focus-visible:focus-ring">Review log</summary>
            <p>The local fixture is read-only. Both configuration files are available for inspection.</p></details>
    </main>;
}
const meta = { title: "Patterns/Editing/Configuration review", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const InspectSource: StoryObj<typeof meta> = { parameters: { docs: copyableDocs(configurationReviewSnippet, compositionNote) }, render: () => <ConfigurationReview /> };
