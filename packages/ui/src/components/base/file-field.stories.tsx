import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, fileFieldSnippet, requiredFileFieldSnippet } from "../../../.storybook/story-snippets";
import { FileField } from "./file-field";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/File field",
    component: FileField,
    args: { label: "Choose a CSV file", accept: ".csv,text/csv", hint: "CSV files up to 10 MB." },
} satisfies Meta<typeof FileField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {
    ...docsFromSnippet(fileFieldSnippet),
};

export const Required: Story = {
    ...docsFromSnippet(requiredFileFieldSnippet),
    args: { label: "Choose a source file", required: true, error: "Select a file to continue." },
};
