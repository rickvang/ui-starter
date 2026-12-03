import { catalogSetupSnippet } from "./copyable-snippets";

export const pageGuideSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, TextArea } from "@ui-starter/ui";
import { MarkdownNote, MarkdownNoteEditor } from "@ui-starter/ui/rich-content";

type Block = { id: string; kind: "heading" | "note" | "callout"; value: string };

const starter: Block[] = [
  { id: "welcome", kind: "heading", value: "Welcome to the support guide" },
  { id: "steps", kind: "note", value: "## Before you begin\\n\\nCheck the account and confirm which workspace is affected." },
  { id: "tip", kind: "callout", value: "Keep the original request open while you investigate." },
];

export function PageGuideEditor() {
  const [blocks, setBlocks] = useState(starter);
  const [selectedId, setSelectedId] = useState("welcome");
  const selected = blocks.find((block) => block.id === selectedId) ?? blocks[0];
  function update(value: string) {
    setBlocks((current) => current.map((block) => block.id === selected.id ? { ...block, value } : block));
  }
  function move(offset: number) {
    setBlocks((current) => {
      const from = current.findIndex((block) => block.id === selected.id);
      const to = from + offset;
      if (to < 0 || to >= current.length) return current;
      const next = [...current]; [next[from], next[to]] = [next[to], next[from]]; return next;
    });
  }
  function add(kind: Block["kind"]) {
    const block = { id: crypto.randomUUID(), kind, value: kind === "heading" ? "New section" : "Write useful guidance here." };
    setBlocks((current) => [...current, block]); setSelectedId(block.id);
  }
  return <div className="grid gap-spacing-04 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
    <section aria-label="Guide blocks" className="min-w-0 rounded-md border border-line bg-surface p-spacing-04">
      <h2 className="mb-spacing-03 text-sm font-semibold">Blocks</h2>
      <ol className="mb-spacing-04 grid gap-spacing-02">{blocks.map((block, index) => <li key={block.id}>
        <button type="button" aria-pressed={block.id === selectedId} onClick={() => setSelectedId(block.id)} className="w-full rounded-md border border-line p-spacing-03 text-left text-sm aria-pressed:border-accent aria-pressed:bg-accent-subtle">{index + 1}. {block.value.split("\\n")[0]}</button>
      </li>)}</ol>
      <div className="flex flex-wrap gap-spacing-02">{(["heading", "note", "callout"] as const).map((kind) => <Button key={kind} variant="secondary" size="dense" onClick={() => add(kind)}>Add {kind}</Button>)}</div>
    </section>
    <div className="grid min-w-0 gap-spacing-04">
      <section aria-label="Block properties" className="rounded-md border border-line bg-surface p-spacing-04">
        <div className="mb-spacing-03 flex flex-wrap items-center justify-between gap-spacing-03"><h2 className="text-sm font-semibold">Properties · {selected.kind}</h2><div className="flex gap-spacing-02"><Button variant="secondary" size="dense" disabled={blocks[0].id === selected.id} onClick={() => move(-1)}>Move up</Button><Button variant="secondary" size="dense" disabled={blocks.at(-1)?.id === selected.id} onClick={() => move(1)}>Move down</Button></div></div>
        {selected.kind === "note" ? <MarkdownNoteEditor label="Guide text" value={selected.value} onChange={update} /> : <TextArea label="Block text" value={selected.value} onChange={(event) => update(event.currentTarget.value)} rows={3} />}
      </section>
      <article aria-label="Live page preview" className="min-h-56 rounded-md border border-line bg-canvas p-spacing-05">
        <p className="mb-spacing-04 text-xs font-medium uppercase tracking-wide text-muted">Live preview</p>
        {blocks.map((block) => block.kind === "heading" ? <h2 key={block.id} className="mb-spacing-03 text-xl font-semibold text-ink">{block.value}</h2> : block.kind === "note" ? <MarkdownNote key={block.id} source={block.value} label="Guide section" /> : <aside key={block.id} className="my-spacing-03 border-s-2 border-accent ps-spacing-04 text-sm text-ink">{block.value}</aside>)}
      </article>
    </div>
  </div>;
}`;

export const messageInboxSnippet = `${catalogSetupSnippet}
import { useLayoutEffect, useRef, useState } from "react";
import { Button, Conversation, Splitter, type ConversationMessage } from "@ui-starter/ui";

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

export function MessageInbox() {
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
  const list = <nav aria-label="Inbox conversations" className="min-w-0 space-y-spacing-02">{threads.map((thread) => <button key={thread.id} ref={(element) => { if (element?.offsetParent) threadButtons.current.set(thread.id, element); }} type="button" aria-current={thread.id === selectedId ? "true" : undefined} onClick={() => setSelectedId(thread.id)} className="block w-full rounded-md border border-line p-spacing-03 text-left aria-current:border-accent aria-current:bg-accent-subtle"><span className="block text-sm font-medium text-ink">{thread.subject}</span><span className="block text-xs text-muted">{thread.sender} · {thread.messages.length ? thread.messages.length + " messages" : "New conversation"}</span></button>)}</nav>;
  const conversation = selected ? <div className="flex min-h-[30rem] min-w-0 flex-col">
    <div className="mb-spacing-03 flex items-center gap-spacing-03 sm:hidden"><Button ref={(element) => { if (element?.offsetParent) backButton.current = element; }} variant="secondary" size="dense" onClick={() => setSelectedId(null)}>Back to inbox</Button><h2 className="text-sm font-semibold text-ink">{selected.subject}</h2></div>
    <Conversation title={selected.subject} messages={selected.messages} draft={drafts[selected.id] ?? ""} onDraftChange={(draft) => setDrafts((current) => ({ ...current, [selected.id]: draft }))} status="idle" onStop={() => {}} onRetry={() => {}} onSend={(text) => { setThreads((current) => current.map((thread) => thread.id === selected.id ? { ...thread, messages: [...thread.messages, { id: crypto.randomUUID(), author: "You", from: "user", body: text }] } : thread)); setDrafts((current) => ({ ...current, [selected.id]: "" })); }} composerTools={selected.messages.length === 0 ? <Button type="button" variant="secondary" onClick={() => setDrafts((current) => ({ ...current, [selected.id]: suggestions[selected.id] }))}>Use suggested reply</Button> : null} className="h-auto min-h-[30rem] flex-1" />
  </div> : <div className="flex min-h-48 items-center justify-center text-sm text-muted">Select a conversation to read and reply.</div>;
  return <div className="min-w-0">{selected ? <div className="sm:hidden">{conversation}</div> : <div className="sm:hidden">{list}</div>}<div className="hidden sm:block"><Splitter resize={{ label: "Inbox and reading pane width", defaultValue: 36, min: 24, max: 55 }} start={list} end={conversation} className="min-h-[34rem]" /></div></div>;
}`;
