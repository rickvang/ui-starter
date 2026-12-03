import type { Meta, StoryObj } from "@storybook/react-vite";
import { DestinationNav } from "@ui-starter/ui";
import { destinationNavSnippet, docsFromSnippet, groupedDestinationNavSnippet } from "../../../.storybook/story-snippets";

const meta = {
    title: "Components/Destination navigation",
    component: DestinationNav,
    args: {
        label: "Workspace destinations",
        currentHref: "#review",
        destinations: [
            { href: "#inbox", label: "Inbox" },
            { href: "#review", label: "Review" },
            { href: "#archive", label: "Archive" },
        ],
    },
} satisfies Meta<typeof DestinationNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WorkspaceDestinations: Story = {
    ...docsFromSnippet(destinationNavSnippet),
};

export const GroupedSidebar: Story = {
    name: "Grouped sidebar",
    render: () => (
        <DestinationNav
            label="Workspace settings"
            layout="sidebar"
            currentHref="#members"
            groups={[
                { id: "workspace", label: "Workspace", destinations: [
                    { href: "#general", label: "General" },
                    { href: "#members", label: "Members" },
                ] },
                { id: "security", label: "Security", destinations: [
                    { href: "#login", label: "Login and security" },
                ] },
            ]}
        />
    ),
    ...docsFromSnippet(groupedDestinationNavSnippet),
};
