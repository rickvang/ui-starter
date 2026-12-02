import { useLayoutEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Conversation, Splitter, type ConversationMessage } from "@ui-starter/ui";
import { compositionNote, copyableDocs, messageInboxSnippet } from "../../../.storybook/story-snippets";

type Thread = { id: string; subject: string; sender: string; messages: ConversationMessage[] };
const initial: Thread[] = [
    { id: "delivery", subject: "Delivery update", sender: "Mina Patel", messages: [
        { id: "d1", author: "Mina Patel", from: "user", body: "The package says delivered, but the front desk has not seen it." },
        { id: "d2", author: "You", from: "assistant", body: "I am checking with the carrier now." },
    ] },
    { id: "access", subject: "Workspace access", sender: "Owen Chen", messages: [
        { id: "a1", author: "Owen Chen", from: "user", body: "Could you add our new analyst to North?" },
    ] },
    { id: "welcome", subject: "First message", sender: "Sam Rivera", messages: [] },
];
const suggestions: Record<string, string> = {
    delivery: "I am checking the delivery scan and will share the next update here.",
    access: "Please send the analyst’s work email and I will confirm the right access.",
    welcome: "Thanks for reaching out. What would you like help with today?",
};

function MessageInbox() {
    const [threads, setThreads] = useState(initial);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const threadButtons = useRef(new Map<string, HTMLButtonElement>());
    const backButton = useRef<HTMLButtonElement>(null);
    const previousSelection = useRef<string | null>(null);
    const selected = threads.find((thread) => thread.id === selectedId);
    useLayoutEffect(() => {
        if (window.matchMedia("(max-width: 639px)").matches) {
            if (selectedId) backButton.current?.focus();
            else if (previousSelection.current) threadButtons.current.get(previousSelection.current)?.focus();
        }
        previousSelection.current = selectedId;
    }, [selectedId]);
    const list = (
        <nav aria-label="Inbox conversations" className="min-w-0 space-y-spacing-02">
            {threads.map((thread) => (
                <button key={thread.id} ref={(element) => { if (element?.offsetParent) threadButtons.current.set(thread.id, element); }} type="button" aria-current={thread.id === selectedId ? "true" : undefined} onClick={() => setSelectedId(thread.id)} className="block w-full rounded-md border border-line p-spacing-03 text-left aria-current:border-accent aria-current:bg-accent-subtle">
                    <span className="block text-sm font-medium text-ink">{thread.subject}</span>
                    <span className="block text-xs text-muted">{thread.sender} · {thread.messages.length ? `${thread.messages.length} messages` : "New conversation"}</span>
                </button>
            ))}
        </nav>
    );
    const conversation = selected ? (
        <div className="flex min-h-[30rem] min-w-0 flex-col">
            <div className="mb-spacing-03 flex items-center gap-spacing-03 sm:hidden">
                <Button ref={(element) => { if (element?.offsetParent) backButton.current = element; }} variant="secondary" size="dense" onClick={() => setSelectedId(null)}>Back to inbox</Button>
                <h2 className="text-sm font-semibold text-ink">{selected.subject}</h2>
            </div>
            <Conversation
                title={selected.subject}
                messages={selected.messages}
                draft={drafts[selected.id] ?? ""}
                onDraftChange={(draft) => setDrafts((current) => ({ ...current, [selected.id]: draft }))}
                status="idle"
                onStop={() => {}}
                onRetry={() => {}}
                onSend={(text) => {
                    setThreads((current) => current.map((thread) => thread.id === selected.id
                        ? { ...thread, messages: [...thread.messages, { id: crypto.randomUUID(), author: "You", from: "user", body: text }] }
                        : thread));
                    setDrafts((current) => ({ ...current, [selected.id]: "" }));
                }}
                composerTools={selected.messages.length === 0 ? <Button type="button" variant="secondary" onClick={() => setDrafts((current) => ({ ...current, [selected.id]: suggestions[selected.id] }))}>Use suggested reply</Button> : null}
                className="h-auto min-h-[30rem] flex-1"
            />
        </div>
    ) : <div className="flex min-h-48 items-center justify-center text-sm text-muted">Select a conversation to read and reply.</div>;

    return (
        <div className="min-w-0">
            {selected ? <div className="sm:hidden">{conversation}</div> : <div className="sm:hidden">{list}</div>}
            <div className="hidden sm:block">
                <Splitter resize={{ label: "Inbox and reading pane width", defaultValue: 36, min: 24, max: 55 }} start={list} end={conversation} className="min-h-[34rem]" />
            </div>
        </div>
    );
}

const meta = {
    title: "Patterns/Message inbox",
    parameters: { layout: "fullscreen", docs: { description: { component: "A copy-and-adapt inbox using a live selectable thread list and a Conversation reading/reply pane. Thread drafts are independent local state; no mail service is contacted." } } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TriageAndReply: Story = {
    name: "Triage and reply to conversations",
    render: () => <MessageInbox />,
    parameters: { docs: copyableDocs(messageInboxSnippet, compositionNote) },
};
