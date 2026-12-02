import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { DestinationNav, Tabs } from "@ui-starter/ui";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { workspaceNavSnippet } from "../../../.storybook/story-snippets";

const destinations = [
    { href: "#inbox", label: "Inbox" },
    { href: "#review", label: "Review" },
    { href: "#archive", label: "Archive" },
] as const;

function currentRoute() {
    return destinations.find((destination) => destination.href === window.location.hash) ?? destinations[0];
}

function WorkspaceReview() {
    const [route, setRoute] = useState(currentRoute);
    useEffect(() => {
        const readRoute = () => setRoute(currentRoute());
        window.addEventListener("hashchange", readRoute);
        return () => window.removeEventListener("hashchange", readRoute);
    }, []);
    return (
        <div className="mx-auto grid max-w-4xl gap-spacing-06 px-spacing-05 pt-spacing-06 pb-24 text-ink sm:grid-cols-[10rem_minmax(0,1fr)] sm:pb-spacing-06">
            <DestinationNav label="Workspace destinations" destinations={destinations} currentHref={route.href} />
            <main id={route.href.slice(1)} className="min-w-0 space-y-spacing-05">
                <h1 className="text-display-xs font-semibold">{route.label}</h1>
                {route.href === "#review" ? (
                    <Tabs label="Review queue" items={[
                        { value: "assigned", label: "Assigned to me", content: "Review the December purchasing policy." },
                        { value: "team", label: "Team queue", content: "Three requests are awaiting a team reviewer." },
                    ]} />
                ) : <p className="text-sm">{route.href === "#archive" ? "The November purchasing policy has been archived." : "The December purchasing policy is ready for review."}</p>}
            </main>
        </div>
    );
}

const meta = { title: "Patterns/Workspace navigation", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const ReviewQueue: Story = {
    parameters: { docs: copyableDocs(workspaceNavSnippet, compositionNote) },
    render: () => <WorkspaceReview />,
};
