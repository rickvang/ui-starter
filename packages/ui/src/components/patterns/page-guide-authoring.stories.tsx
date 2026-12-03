import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, TextArea } from "@ui-starter/ui";
import { MarkdownNote, MarkdownNoteEditor } from "@ui-starter/ui/rich-content";
import { compositionNote, copyableDocs, pageGuideSnippet } from "../../../.storybook/story-snippets";

type GuideBlock = { id: string; kind: "heading" | "note" | "callout"; value: string };
const starter: GuideBlock[] = [
    { id: "welcome", kind: "heading", value: "Welcome to the support guide" },
    { id: "steps", kind: "note", value: "## Before you begin\n\nCheck the account and confirm which workspace is affected." },
    { id: "tip", kind: "callout", value: "Keep the original request open while you investigate." },
];

function PageGuideAuthoring() {
    const [blocks, setBlocks] = useState(starter);
    const [selectedId, setSelectedId] = useState("welcome");
    const selected = blocks.find((block) => block.id === selectedId) ?? blocks[0];
    function update(value: string) {
        setBlocks((current) => current.map((block) => block.id === selected.id ? { ...block, value } : block));
    }
    function move(offset: number) {
        setBlocks((current) => {
            const from = current.findIndex((block) => block.id === selected.id);
            const to = from + offset;
            if (to < 0 || to >= current.length) return current;
            const next = [...current];
            [next[from], next[to]] = [next[to], next[from]];
            return next;
        });
    }
    function add(kind: GuideBlock["kind"]) {
        const block: GuideBlock = { id: crypto.randomUUID(), kind, value: kind === "heading" ? "New section" : "Write useful guidance here." };
        setBlocks((current) => [...current, block]);
        setSelectedId(block.id);
    }

    return (
        <div className="grid min-h-[34rem] gap-spacing-04 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
            <section aria-label="Guide blocks" className="min-w-0 rounded-md border border-line bg-surface p-spacing-04">
                <h2 className="mb-spacing-03 text-sm font-semibold text-ink">Blocks</h2>
                <ol className="mb-spacing-04 grid gap-spacing-02">
                    {blocks.map((block, index) => (
                        <li key={block.id}>
                            <button type="button" aria-pressed={block.id === selectedId} onClick={() => setSelectedId(block.id)} className="w-full rounded-md border border-line p-spacing-03 text-left text-sm text-ink aria-pressed:border-accent aria-pressed:bg-accent-subtle">
                                {index + 1}. {block.value.split("\n")[0]}
                            </button>
                        </li>
                    ))}
                </ol>
                <div className="flex flex-wrap gap-spacing-02">
                    {(["heading", "note", "callout"] as const).map((kind) => <Button key={kind} variant="secondary" size="dense" onClick={() => add(kind)}>Add {kind}</Button>)}
                </div>
            </section>
            <div className="grid min-w-0 gap-spacing-04">
                <section aria-label="Block properties" className="rounded-md border border-line bg-surface p-spacing-04">
                    <div className="mb-spacing-03 flex flex-wrap items-center justify-between gap-spacing-03">
                        <h2 className="text-sm font-semibold text-ink">Properties · {selected.kind}</h2>
                        <div className="flex gap-spacing-02">
                            <Button variant="secondary" size="dense" disabled={blocks[0].id === selected.id} onClick={() => move(-1)}>Move up</Button>
                            <Button variant="secondary" size="dense" disabled={blocks.at(-1)?.id === selected.id} onClick={() => move(1)}>Move down</Button>
                        </div>
                    </div>
                    {selected.kind === "note"
                        ? <MarkdownNoteEditor label="Guide text" value={selected.value} onChange={update} />
                        : <TextArea label="Block text" value={selected.value} onChange={(event) => update(event.currentTarget.value)} rows={3} />}
                </section>
                <article aria-label="Live page preview" className="min-h-56 rounded-md border border-line bg-canvas p-spacing-05">
                    <p className="mb-spacing-04 text-xs font-medium uppercase tracking-wide text-muted">Live preview</p>
                    {blocks.map((block) => block.kind === "heading"
                        ? <h2 key={block.id} className="mb-spacing-03 text-xl font-semibold text-ink">{block.value}</h2>
                        : block.kind === "note"
                            ? <MarkdownNote key={block.id} source={block.value} label="Guide section" />
                            : <aside key={block.id} className="my-spacing-03 border-s-2 border-accent ps-spacing-04 text-sm text-ink">{block.value}</aside>)}
                </article>
            </div>
        </div>
    );
}

const meta = {
    title: "Patterns/Page guide authoring",
    parameters: { layout: "fullscreen", docs: { description: { component: "A copy-and-adapt page editor with add/select/edit/reorder controls, Markdown note editing, and an immediately updated preview. State is local to this example." } } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const OrderedPageGuide: Story = {
    name: "Author an ordered support guide",
    render: () => <PageGuideAuthoring />,
    parameters: { docs: copyableDocs(pageGuideSnippet, `${compositionNote} MarkdownNote and MarkdownNoteEditor come from the optional @ui-starter/ui/rich-content entry.`) },
};
