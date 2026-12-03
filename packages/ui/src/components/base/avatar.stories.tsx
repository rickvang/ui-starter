import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, avatarCoverageSnippet, avatarSnippet } from "../../../.storybook/story-snippets";
import { Avatar, AvatarGroup } from "./avatar";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Avatar",
    component: Avatar,
    args: {
        name: "Alex Kim",
    },
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    ...docsFromSnippet(avatarSnippet),
};

export const ReviewCoverage: Story = {
    ...docsFromSnippet(avatarCoverageSnippet),
    render: () => <AvatarGroup label="Review coverage" maxVisible={2} members={[
        { id: "ari", name: "Ari Lane", presence: "available" },
        { id: "sam", name: "Sam Ortiz", presence: "away" },
        { id: "lee", name: "Lee Tran", presence: "offline" },
        { id: "jo", name: "Jo Ellis", presence: "available" },
    ]} />,
};
