import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionMenu } from "@ui-starter/ui";
import { actionMenuSnippet, docsFromSnippet, nestedActionMenuSnippet } from "../../../.storybook/story-snippets";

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

function NestedContextExample() {
    const [showCompleted, setShowCompleted] = useState(false);
    const [delivery, setDelivery] = useState("email");
    const [result, setResult] = useState("Right-click the invoice or use the visible Actions button.");

    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <ActionMenu
                label="Invoice actions"
                align="end"
                contextMenuEnabled
                contextLabel="Invoice context actions"
                items={[
                    { kind: "action", id: "open", label: "Open invoice", onSelect: () => setResult("Invoice 1042 opened.") },
                    { kind: "separator", id: "separator-1" },
                    { kind: "submenu", id: "delivery", label: "Delivery method", items: [
                        { kind: "group", id: "delivery-group", label: "Send updates by", items: [
                            { kind: "radio", id: "email", label: "Email", checked: delivery === "email", onSelect: () => setDelivery("email") },
                            { kind: "radio", id: "in-app", label: "In app", checked: delivery === "in-app", onSelect: () => setDelivery("in-app") },
                        ] },
                    ] },
                    { kind: "checkable", id: "completed", label: "Show completed", checked: showCompleted, onCheckedChange: setShowCompleted },
                    { kind: "action", id: "delete", label: "Delete invoice", disabled: true, onSelect: () => setResult("Delete invoice") },
                    { kind: "group", id: "invoice-sharing", label: "Share and export", items: [
                        { kind: "submenu", id: "share-options", label: "Share options", items: [
                            { kind: "group", id: "share-targets", label: "Available recipients", items: [
                                { kind: "action", id: "copy-link", label: "Copy secure link", onSelect: () => setResult("Secure invoice link copied.") },
                                { kind: "action", id: "email-link", label: "Email a link", onSelect: () => setResult("Invoice link ready to email.") },
                            ] },
                        { kind: "group", id: "share-more", label: "More options", items: [
                            { kind: "submenu", id: "download-options", label: "Download options", items: [
                                { kind: "group", id: "download-formats", label: "File format", items: [
                                    { kind: "action", id: "download-pdf", label: "Download PDF", onSelect: () => setResult("Invoice PDF ready to download.") },
                                    { kind: "action", id: "download-csv", label: "Download CSV", onSelect: () => setResult("Invoice CSV ready to download.") },
                                ] },
                            ] },
                        ] },
                        ] },
                    ] },
                ]}
            >
                <article className="w-full max-w-md rounded-lg border border-line bg-surface p-spacing-05">
                    <h2 className="text-sm font-semibold text-ink">Invoice 1042</h2>
                    <p className="mt-spacing-02 text-sm text-muted">North workspace · Due December 12 · Draft</p>
                    <p className="mt-spacing-03 text-xs text-muted">Use right-click, Shift+F10, or the Actions button.</p>
                </article>
            </ActionMenu>
            <p role="status" className="text-sm text-muted">{result} Delivery: {delivery}. {showCompleted ? "Completed items are shown." : "Completed items are hidden."}</p>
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

export const NestedContextActions: Story = {
    name: "Nested and contextual actions",
    render: () => <NestedContextExample />,
    ...docsFromSnippet(nestedActionMenuSnippet),
};
