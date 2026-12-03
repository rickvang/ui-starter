import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, RadioGroup } from "@ui-starter/ui";
import { buttonGroupSnippet } from "../../../.storybook/story-snippets";
import { compositionNote, copyableDocs } from "../../../.storybook/copyable-snippets";

function ControlComposition() {
    const [pinned, setPinned] = useState(false);
    const [layout, setLayout] = useState("list");
    return (
        <section className="flex max-w-xl flex-col gap-spacing-05 rounded-lg border border-line bg-surface p-spacing-05">
            <div>
                <h2 className="text-sm font-semibold text-ink">Task view</h2>
                <p className="mt-spacing-01 text-sm text-muted">Choose how the queue is displayed.</p>
            </div>
            <div className="flex flex-wrap items-center gap-spacing-03">
                <Button variant={pinned ? "primary" : "secondary"} aria-pressed={pinned} aria-label={pinned ? "Unpin queue" : "Pin queue"} onClick={() => setPinned((value) => !value)}>
                    <span aria-hidden="true">{pinned ? "★" : "☆"}</span>
                </Button>
                <span className="text-sm text-muted">{pinned ? "Queue pinned" : "Queue not pinned"}</span>
            </div>
            <RadioGroup
                label="Layout"
                options={[
                    { value: "list", label: "List" },
                    { value: "board", label: "Board" },
                    { value: "calendar", label: "Calendar" },
                ]}
                value={layout}
                onValueChange={setLayout}
                appearance="segmented"
                layout="horizontal"
            />
            <p role="status" className="text-sm text-muted">Current layout: {layout}. {pinned ? "Pinned for quick access." : "Not pinned."}</p>
        </section>
    );
}

const meta = { title: "Patterns/Control composition" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const PinnedAndExclusiveView: Story = {
    parameters: { docs: copyableDocs(buttonGroupSnippet, compositionNote) },
    render: () => <ControlComposition />,
};
