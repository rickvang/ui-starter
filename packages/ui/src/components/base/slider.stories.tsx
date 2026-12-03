import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, sliderSnippet, frequencySliderSnippet } from "../../../.storybook/story-snippets";
import { Slider } from "./slider";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Slider",
    component: Slider,
    args: { label: "Volume", min: 0, max: 100, defaultValue: 65 },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {
    ...docsFromSnippet(sliderSnippet),
};

export const WithHint: Story = {
    ...docsFromSnippet(frequencySliderSnippet),
    args: { label: "Notification frequency", min: 1, max: 10, defaultValue: 4, hint: "Choose a value from 1 to 10." },
};
