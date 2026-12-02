import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet } from "../../../.storybook/story-snippets";
import { filterChipSnippet } from "../../../.storybook/selection-examples";
import { FilterChip } from "./filter-chip";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Filter chip",
    component: FilterChip,
    args: { label: "Active", selected: true, onSelectedChange: () => undefined },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

function IndependentFilters() {
    const filters = ["Active", "Invited", "Owner"];
    const [selected, setSelected] = useState<string[]>(["Active"]);
    return (
        <div className="flex flex-col gap-spacing-03">
            <div role="group" aria-label="Member filters" className="flex flex-wrap gap-spacing-02">
                {filters.map((label) => (
                    <FilterChip
                        key={label}
                        label={label}
                        selected={selected.includes(label)}
                        onSelectedChange={(pressed) => setSelected((current) => pressed ? [...current, label] : current.filter((item) => item !== label))}
                    />
                ))}
            </div>
            <p role="status" className="text-sm text-muted">{selected.length ? `Applied: ${selected.join(", ")}` : "No filters applied."}</p>
        </div>
    );
}

export const Independent: Story = {
    ...docsFromSnippet(filterChipSnippet),
    render: () => <IndependentFilters />,
};
