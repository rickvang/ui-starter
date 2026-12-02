import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DestinationNav } from "@ui-starter/ui";
import { workspaceAdminSnippet } from "../../../.storybook/story-snippets";
import { compositionNote, copyableDocs } from "../../../.storybook/copyable-snippets";

const groups = [
    {
        id: "workspace",
        label: "Workspace",
        destinations: [
            { href: "#general", label: "General" },
            { href: "#members", label: "Members" },
            { href: "#roles", label: "Roles and permissions" },
        ],
    },
    {
        id: "security",
        label: "Security",
        destinations: [
            { href: "#login", label: "Login and security" },
            { href: "#sessions", label: "Active sessions" },
        ],
    },
] as const;

const pages = {
    "#general": { title: "General", detail: "North workspace · Created in 2022 · 14 active members" },
    "#members": { title: "Members", detail: "Invite people, change roles, and review pending invitations." },
    "#roles": { title: "Roles and permissions", detail: "Manage who can create projects and invite new members." },
    "#login": { title: "Login and security", detail: "Set sign-in methods and review recent security activity." },
    "#sessions": { title: "Active sessions", detail: "Four devices have an active session in this workspace." },
    "#notifications": { title: "Notifications", detail: "Choose which workspace updates are sent to members." },
    "#billing": { title: "Plan and billing", detail: "Review the current plan, invoices, and payment details." },
} as const;

type PageHref = keyof typeof pages;

function readCurrent(): PageHref {
    return window.location.hash in pages ? window.location.hash as PageHref : "#general";
}

function WorkspaceAdministration() {
    const [currentHref, setCurrentHref] = useState<PageHref>(readCurrent);
    useEffect(() => {
        const update = () => setCurrentHref(readCurrent());
        window.addEventListener("hashchange", update);
        return () => window.removeEventListener("hashchange", update);
    }, []);

    const featured: readonly PageHref[] = ["#members", "#roles", "#login", "#notifications", "#billing"];
    const current = pages[currentHref];

    return (
        <div className="mx-auto grid max-w-6xl gap-spacing-05 px-spacing-04 py-spacing-05 text-ink sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-spacing-07 sm:px-spacing-06 sm:py-spacing-07">
            <DestinationNav label="Workspace settings" groups={groups} currentHref={currentHref} layout="sidebar" />
            <main className="min-w-0 space-y-spacing-05">
                <header className="flex flex-wrap items-start justify-between gap-spacing-04 border-b border-line pb-spacing-04">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted">North workspace</p>
                        <h1 className="mt-spacing-01 text-display-xs font-semibold">{current.title}</h1>
                    </div>
                    <details className="relative">
                        <summary className="flex min-h-control-standard cursor-pointer list-none items-center gap-spacing-02 rounded-md border border-line bg-surface px-spacing-03 text-sm font-medium focus-visible:focus-ring [&::-webkit-details-marker]:hidden">
                            Featured settings <span aria-hidden="true">⌄</span>
                        </summary>
                        <div className="absolute right-0 z-20 mt-spacing-02 w-[min(42rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-spacing-04 shadow-lg">
                            <p className="mb-spacing-03 text-xs font-semibold uppercase tracking-wide text-muted">Quick access</p>
                            <nav aria-label="Featured settings">
                                <ul className="grid list-none gap-spacing-02 sm:grid-cols-2 lg:grid-cols-3">
                                    {featured.map((href) => (
                                        <li key={href}>
                                            <a href={href} target="_self" className="flex min-h-11 items-center rounded-md px-spacing-03 text-sm text-ink hover:bg-selected focus-visible:focus-ring">
                                                {pages[href].title}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </div>
                    </details>
                </header>
                <section id={currentHref.slice(1)} className="max-w-3xl rounded-lg border border-line bg-surface p-spacing-05" aria-labelledby="settings-title">
                    <h2 id="settings-title" className="text-lg font-semibold">{current.title}</h2>
                    <p className="mt-spacing-02 text-sm text-muted">{current.detail}</p>
                    <p role="status" className="mt-spacing-04 text-sm text-ink">Showing {current.title.toLowerCase()} settings.</p>
                </section>
                <div className="grid gap-spacing-03 sm:grid-cols-2">
                    <a href="#notifications" target="_self" className="rounded-lg border border-line p-spacing-04 text-sm text-ink hover:bg-selected focus-visible:focus-ring">
                        <strong className="block">Notifications</strong><span className="mt-spacing-01 block text-muted">{pages["#notifications"].detail}</span>
                    </a>
                    <a href="#billing" target="_self" className="rounded-lg border border-line p-spacing-04 text-sm text-ink hover:bg-selected focus-visible:focus-ring">
                        <strong className="block">Plan and billing</strong><span className="mt-spacing-01 block text-muted">{pages["#billing"].detail}</span>
                    </a>
                </div>
            </main>
        </div>
    );
}

const meta = { title: "Patterns/Workspace administration", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const GroupedAndFeaturedSettings: Story = {
    parameters: { docs: copyableDocs(workspaceAdminSnippet, compositionNote) },
    render: () => <WorkspaceAdministration />,
};
