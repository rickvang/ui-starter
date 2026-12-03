import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@ui-starter/ui";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { asyncRouteComboboxSnippet, docsFromSnippet, comboboxSnippet } from "../../../.storybook/story-snippets";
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

function AsyncRouteExample() {
    const [query, setQuery] = useState("");
    const [value, setValue] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const routes: ComboboxOption[] = [
        { value: "sea-den", label: "Seattle → Denver", description: "2 shipments · west region" },
        { value: "por-boi", label: "Portland → Boise", description: "2 shipments · inland region" },
    ];
    return (
        <div className="grid max-w-md gap-spacing-03">
            <Combobox label="Route" placeholder="Search routes" options={routes.filter((route) => !query || route.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()))}
                value={value} onValueChange={setValue} query={query}
                onQueryChange={(next) => { setQuery(next); setLoading(Boolean(next)); setError(""); window.setTimeout(() => setLoading(false), 220); }}
                loading={loading} suggestionError={error} />
            <Button variant="secondary" onClick={() => { setError("Route suggestions are unavailable."); setLoading(false); }}>Simulate suggestion error</Button>
            <Button variant="ghost" onClick={() => { setError(""); setQuery(""); setValue(null); }}>Reset example</Button>
            {error ? <p role="status" className="text-sm text-muted">The application can retry its own request.</p> : null}
        </div>
    );
}

export const CallerSuppliedSuggestions: Story = {
    name: "Caller-supplied suggestions",
    render: () => <AsyncRouteExample />,
    ...docsFromSnippet(asyncRouteComboboxSnippet),
};
