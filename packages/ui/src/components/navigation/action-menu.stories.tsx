import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { actionMenuSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";
import { ActionMenu } from "./action-menu";

function ProjectActionsExample() {
    const [showLabels, setShowLabels] = useState(false);
    const [result, setResult] = useState("Choose an action.");

    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <ActionMenu
                label="Project actions"
                items={[
                    { kind: "action", id: "rename", label: "Rename", onSelect: () => setResult("Rename project") },
                    { kind: "action", id: "duplicate", label: "Duplicate", onSelect: () => setResult("Duplicate project") },
                    { kind: "checkable", id: "labels", label: "Show labels", checked: showLabels, onCheckedChange: setShowLabels },
                    { kind: "action", id: "archive", label: "Archive", disabled: true, onSelect: () => setResult("Archive project") },
                ]}
            />
            <p role="status" className="text-sm text-muted">{showLabels ? "Labels are visible." : result}</p>
        </div>
    );
}

const meta = {
    title: "Components/Action Menu",
    component: ActionMenu,
    parameters: {
        docs: {
            description: {
                component: "Invokes commands and toggles checkable actions. Use Menu for destinations and Dropdown for simple disclosure.",
            },
        },
    },
} satisfies Meta<typeof ActionMenu>;

export default meta;

type Story = Omit<StoryObj<typeof meta>, "args">;

export const Default: Story = {
    name: "Actions and view options",
    render: () => <ProjectActionsExample />,
    ...docsFromSnippet(actionMenuSnippet),
};
