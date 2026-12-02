import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SplitButton } from "@ui-starter/ui";
import { docsFromSnippet, splitActionSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Components/Split button", component: SplitButton } satisfies Meta;
export default meta;
type Story = Omit<StoryObj<typeof meta>, "args">;

export const ExportReport: Story = {
    ...docsFromSnippet(splitActionSnippet),
    render: function ExportReport() {
        const [format, setFormat] = useState("");
        return (
            <div className="space-y-spacing-04 p-spacing-04 text-ink">
                <SplitButton label="Export CSV" onAction={() => setFormat("CSV")} menuLabel="Other formats" items={[
                    { id: "json", kind: "action", label: "Export JSON", onSelect: () => setFormat("JSON") },
                ]} />
                <p role="status">{format && `Selected format: ${format}`}</p>
            </div>
        );
    },
};
