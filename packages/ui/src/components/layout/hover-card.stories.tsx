import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, HoverCard } from "@ui-starter/ui";
import { hoverCardSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Layout/Hover Card", component: HoverCard } satisfies Meta<typeof HoverCard>;
export default meta;
type Story = Omit<StoryObj<typeof meta>, "args">;

function InteractiveDetails() {
    const [opened, setOpened] = useState(false);
    return (
        <div className="flex min-h-56 flex-col items-start justify-center gap-spacing-04 p-spacing-06">
            <HoverCard label="Review request" title="Request details">
                <p>This request changes access for the North workspace.</p>
                <Button variant="secondary" onClick={() => setOpened(true)}>Open review</Button>
            </HoverCard>
            {opened ? <p role="status">Review opened in this local example.</p> : null}
        </div>
    );
}

export const InteractiveDetailsStory: Story = {
    name: "Interactive details",
    ...docsFromSnippet(hoverCardSnippet),
    render: () => <InteractiveDetails />,
};
