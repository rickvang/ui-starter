import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { commandPaletteSnippet, docsFromSnippet, groupedShipmentCommandsSnippet } from "../../../.storybook/story-snippets";
import { CommandPalette } from "./command-palette";

function CommandPaletteExample() {
    const [result, setResult] = useState("No command has run.");
    const commands = [
        { id: "create-project", label: "Create project", description: "Start a new project.", keywords: ["new"], onSelect: () => setResult("Create project") },
        { id: "open-project-settings", label: "Open project settings", description: "Change project details and access.", keywords: ["edit"], onSelect: () => setResult("Project settings") },
        { id: "invite-member", label: "Invite member", description: "Add someone to the workspace.", keywords: ["people"], onSelect: () => setResult("Invite member") },
        { id: "sync", label: "Sync workspace", description: "Unavailable while offline.", disabled: true, onSelect: () => setResult("Sync workspace") },
        ...Array.from({ length: 18 }, (_, index) => ({
            id: `export-audit-${index + 1}`,
            label: `Export audit log ${index + 1}`,
            description: "Download workspace activity history.",
            keywords: ["audit", "download"],
            onSelect: () => setResult(`Export audit log ${index + 1}`),
        })),
    ];

    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <CommandPalette commands={commands} />
            <p role="status" className="text-sm text-muted">{result}</p>
        </div>
    );
}

const meta = {
    title: "Modules/Command Palette",
    component: CommandPalette,
    parameters: {
        docs: {
            description: {
                component: "A caller-triggered searchable command dialog. It has no built-in keyboard shortcut; the app owns how it opens.",
            },
        },
    },
} satisfies Meta<typeof CommandPalette>;

export default meta;

type Story = Omit<StoryObj<typeof meta>, "args">;

export const Default: Story = {
    name: "Search and run commands",
    render: () => <CommandPaletteExample />,
    ...docsFromSnippet(commandPaletteSnippet),
};

function GroupedShipmentCommands() {
    const [result, setResult] = useState("Choose a shipment action.");
    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <CommandPalette
                dialogLabel="Shipment commands"
                commands={[
                    { id: "open-review", group: "Shipment", label: "Review selected shipments", description: "Open the selected records for review.", onSelect: () => setResult("Shipment review opened") },
                    { id: "open-exceptions", group: "Shipment", label: "Show exceptions", keywords: ["delayed", "hold"], onSelect: () => setResult("Shipment exceptions shown") },
                    { id: "export-report", group: "Report", label: "Export report", description: "Prepare a local report export.", onSelect: () => setResult("Report prepared") },
                ]}
                footer="Type to search · ↑↓ move · Enter run · Esc close"
            />
            <p role="status" className="text-sm text-muted">{result}</p>
        </div>
    );
}

export const GroupedShipmentActions: Story = {
    name: "Grouped actions and footer",
    render: () => <GroupedShipmentCommands />,
    ...docsFromSnippet(groupedShipmentCommandsSnippet),
};
