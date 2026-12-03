import { catalogSetupSnippet } from "./copyable-snippets";

export const nestedActionMenuSnippet = `${catalogSetupSnippet}\nimport { useState } from "react";
import { ActionMenu } from "@ui-starter/ui";

export function RecordActions() {
  const [showCompleted, setShowCompleted] = useState(false);
  const [delivery, setDelivery] = useState("email");
  return <ActionMenu label="Record actions" contextMenuEnabled contextLabel="Invoice context actions"
    items={[
      { kind: "action", id: "open", label: "Open invoice", onSelect: () => {} },
      { kind: "separator", id: "line" },
      { kind: "submenu", id: "delivery", label: "Delivery method", items: [
        { kind: "group", id: "delivery-options", label: "Send updates by", items: [
          { kind: "radio", id: "email", label: "Email", checked: delivery === "email", onSelect: () => setDelivery("email") },
          { kind: "radio", id: "in-app", label: "In app", checked: delivery === "in-app", onSelect: () => setDelivery("in-app") },
        ] },
      ] },
      { kind: "checkable", id: "completed", label: "Show completed", checked: showCompleted, onCheckedChange: setShowCompleted },
    ]}>
      <article><h2>Invoice 1042</h2><p>North workspace · Due December 12</p></article>
    </ActionMenu>;
}`;

export const hoverCardSnippet = `${catalogSetupSnippet}\nimport { Button, HoverCard } from "@ui-starter/ui";

export function RequestPreview() {
  return <HoverCard label="Review request" title="Request details">
    <p>This request changes access for the North workspace.</p>
    <Button variant="secondary">Open review</Button>
  </HoverCard>;
}`;

export const buttonGroupSnippet = `${catalogSetupSnippet}\nimport { useState } from "react";
import { Button, RadioGroup } from "@ui-starter/ui";

export function QueueControls() {
  const [pinned, setPinned] = useState(false);
  const [layout, setLayout] = useState("list");
  return <section className="flex flex-col gap-spacing-04">
    <Button variant={pinned ? "primary" : "secondary"} aria-pressed={pinned}
      aria-label={pinned ? "Unpin queue" : "Pin queue"} onClick={() => setPinned(!pinned)}>
      <span aria-hidden="true">{pinned ? "★" : "☆"}</span>
    </Button>
    <RadioGroup label="Layout" appearance="segmented" value={layout} onValueChange={setLayout}
      options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />
    <p role="status">Current layout: {layout}</p>
  </section>;
}`;

export const groupedDestinationNavSnippet = `${catalogSetupSnippet}\nimport { DestinationNav } from "@ui-starter/ui";

export function WorkspaceSettingsNav({ currentHref }: { currentHref: string }) {
  return <DestinationNav label="Workspace settings" layout="sidebar" currentHref={currentHref} groups={[
    { id: "workspace", label: "Workspace", destinations: [
      { href: "/settings/general", label: "General" },
      { href: "/settings/members", label: "Members" },
    ] },
    { id: "security", label: "Security", destinations: [
      { href: "/settings/login", label: "Login and security" },
    ] },
  ]} />;
}`;

export const workspaceAdminSnippet = `${catalogSetupSnippet}\nimport { DestinationNav } from "@ui-starter/ui";

// Keep route state and page content in the consuming application.
export function WorkspaceAdministration({ currentHref }: { currentHref: string }) {
  return <div className="grid gap-spacing-05 sm:grid-cols-[13rem_minmax(0,1fr)]">
    <DestinationNav label="Workspace settings" layout="sidebar" currentHref={currentHref} groups={[
      { id: "workspace", label: "Workspace", destinations: [
        { href: "/settings/general", label: "General" },
        { href: "/settings/members", label: "Members" },
        { href: "/settings/roles", label: "Roles and permissions" },
      ] },
      { id: "security", label: "Security", destinations: [
        { href: "/settings/login", label: "Login and security" },
      ] },
    ]} />
    <main><details>
      <summary>Featured settings</summary>
      <nav aria-label="Featured settings"><a href="/settings/members">Members</a>
        <a href="/settings/roles">Roles and permissions</a></nav>
    </details><h1>Workspace settings</h1></main>
  </div>;
}`;
