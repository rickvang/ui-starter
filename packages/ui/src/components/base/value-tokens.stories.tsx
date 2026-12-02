import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet } from "../../../.storybook/story-snippets";
import { valueTokensSnippet } from "../../../.storybook/selection-examples";
import { ValueTokens } from "./value-tokens";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Value tokens",
    component: ValueTokens,
    args: { label: "Selected people", items: [], onRemove: () => undefined },
} satisfies Meta<typeof ValueTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

function RemovablePeople() {
    const [items, setItems] = useState([{ value: "alex", label: "Alex Kim" }, { value: "jordan", label: "Jordan Lee" }]);
    return <ValueTokens label="Selected people" items={items} onRemove={(value) => setItems((current) => current.filter((item) => item.value !== value))} />;
}

export const Removable: Story = {
    ...docsFromSnippet(valueTokensSnippet),
    render: () => <RemovablePeople />,
};
