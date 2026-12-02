import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@ui-starter/ui";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, comboboxSnippet } from "../../../.storybook/story-snippets";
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
    const [submitted, setSubmitted] = useState("");
    const selected = options.find((option) => option.value === value)?.label ?? "None";
    return (
        <form className="flex max-w-sm flex-col gap-spacing-03" onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(String(new FormData(event.currentTarget).get("role") ?? ""));
        }}>
            <Combobox label="Role" name="role" required options={options} value={value} onValueChange={setValue} placeholder="Search roles" />
            <p role="status" className="text-sm text-muted">Selected value: {selected}</p>
            <Button type="submit">Save role</Button>
            {submitted && <p role="status">Saved role ID: {submitted}</p>}
        </form>
    );
}

export const Controlled: Story = {
    ...docsFromSnippet(comboboxSnippet),
    render: () => <ControlledExample />,
};
