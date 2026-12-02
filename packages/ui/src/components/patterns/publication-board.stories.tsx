import type { Meta, StoryObj } from "@storybook/react-vite";
import { compositionNote, copyableDocs, publicationBoardSnippet } from "../../../.storybook/story-snippets";
import { useLayoutEffect, useRef, useState } from "react";
import { Toolbar } from "@ui-starter/ui";

const stages = ["Draft", "In review", "Published"] as const;
type Stage = (typeof stages)[number];
type WorkItem = { id: string; title: string; stage: Stage };

function PublicationBoard() {
    const [items, setItems] = useState<WorkItem[]>([
        { id: "install", title: "Installation guide", stage: "Draft" },
        { id: "returns", title: "Returns policy", stage: "In review" },
    ]);
    const [message, setMessage] = useState("");
    const moved = useRef<string | null>(null);
    const headings = useRef(new Map<string, HTMLHeadingElement>());

    useLayoutEffect(() => {
        if (moved.current === null) return;
        headings.current.get(moved.current)?.focus();
        moved.current = null;
    }, [items]);

    function move(item: WorkItem, stage: Stage) {
        moved.current = item.id;
        setItems(previous => previous.map(entry => entry.id === item.id ? { ...entry, stage } : entry));
        setMessage(item.title + " moved to " + stage + ".");
    }

    return <main className="mx-auto max-w-5xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Publication board</h1>
        <div className="grid gap-spacing-04 md:grid-cols-3">
            {stages.map(stage => <section key={stage} aria-label={stage} className="min-w-0 rounded-md border border-line bg-canvas p-spacing-03">
                <h2 className="mb-spacing-03 font-semibold">{stage}</h2>
                <ul className="space-y-spacing-03">{items.filter(item => item.stage === stage).map(item => <li key={item.id} className="grid gap-spacing-03 rounded-md border border-line bg-surface p-spacing-03">
                    <h3 tabIndex={-1} className="w-fit font-medium focus-visible:focus-ring" ref={node => {
                        if (node) headings.current.set(item.id, node); else headings.current.delete(item.id);
                    }}>{item.title}</h3>
                    <Toolbar label={"Move " + item.title} actions={stages.filter(next => next !== stage).map(next => ({
                        id: next, label: "Move to " + next, onSelect: () => move(item, next),
                    }))} />
                </li>)}</ul>
                {!items.some(item => item.stage === stage) && <p className="text-sm text-muted">No items</p>}
            </section>)}
        </div>
        <p role="status" className="text-sm text-muted">{message}</p>
    </main>;
}
const meta = { title: "Patterns/Publication board", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const MoveWork: StoryObj<typeof meta> = {
    parameters: { docs: copyableDocs(publicationBoardSnippet, compositionNote) },
    render: () => <PublicationBoard />,
};
