import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, progressBarSnippet } from "../../../.storybook/story-snippets";
import { ProgressBar } from "./progress-bar";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Progress bar",
    component: ProgressBar,
    args: { label: "Importing records" },
} satisfies Meta<typeof ProgressBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Indeterminate: Story = {
    ...docsFromSnippet(progressBarSnippet),
    name: "Indeterminate",
};

export const Measured: Story = {
    ...docsFromSnippet(progressBarSnippet),
    args: { label: "Processing records", value: 42 },
};
