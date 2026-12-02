import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet } from "../../../.storybook/story-snippets";
import { comboboxSnippet } from "../../../.storybook/selection-examples";
import { Combobox, type ComboboxOption } from "./combobox";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Combobox",
    component: Combobox,
    args: {
        label: "Role",
        value: null,
        options: [
            { value: "owner", label: "Owner" },
            { value: "editor", label: "Editor" },
            { value: "viewer", label: "Viewer" },
        ],
        onValueChange: () => undefined,
    },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledExample() {
    const options: ComboboxOption[] = [
        { value: "owner", label: "Owner" },
        { value: "editor", label: "Editor" },
        { value: "viewer", label: "Viewer" },
        { value: "guest", label: "Guest", disabled: true },
    ];
    const [value, setValue] = useState<string | null>(null);
    const selected = options.find((option) => option.value === value)?.label ?? "None";
    return (
        <div className="flex max-w-sm flex-col gap-spacing-03">
            <Combobox label="Role" options={options} value={value} onValueChange={setValue} placeholder="Search roles" />
            <p role="status" className="text-sm text-muted">Selected value: {selected}</p>
        </div>
    );
}

export const Controlled: Story = {
    ...docsFromSnippet(comboboxSnippet),
    render: () => <ControlledExample />,
};
