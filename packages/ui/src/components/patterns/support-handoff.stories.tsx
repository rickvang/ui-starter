import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button, Conversation, Drawer, FileField, ValueTokens, type ConversationMessage } from "@ui-starter/ui";
import { MarkdownNote, MarkdownNoteEditor } from "@ui-starter/ui/rich-content";
import { noteEditingSnippet, supportToolsSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";

const meta = { title: "Patterns/Support handoff", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Handoff() {
    const [draft, setDraft] = useState("## Dispatch handoff\n\nPackage received at the north dock.");
    const [saved, setSaved] = useState("");
    return <main className="mx-auto max-w-2xl space-y-spacing-05 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Shipment 4182 handoff</h1>
        <MarkdownNoteEditor label="Handoff note" value={draft} onChange={setDraft} />
        <Button disabled={!draft.trim()} onClick={() => setSaved(draft)}>Save handoff</Button>
        {saved && <section className="space-y-spacing-03 rounded-md border border-line p-spacing-04">
            <p role="status">Handoff saved locally.</p><MarkdownNote source={saved} label="Saved handoff" />
        </section>}
    </main>;
}

export const EditHandoff: Story = { parameters: { docs: copyableDocs(noteEditingSnippet, compositionNote) }, render: () => <Handoff /> };

const history: ConversationMessage[] = [{
    id: "dispatch", from: "assistant", author: "Dispatch",
    body: <><p>Shipment <a href="#shipment" className="focus-visible:focus-ring text-accent underline">#4182</a> reached the north dock.</p>
        <details><summary className="cursor-pointer focus-visible:focus-ring">Tracking lookup completed</summary><p>Carrier reported delivery at 10:42.</p></details></>,
}];

function Thread() {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [messages, setMessages] = useState(history);
    const [attachment, setAttachment] = useState<File | null>(null);
    const [permission, setPermission] = useState(false);
    const [dictating, setDictating] = useState(false);
    const [feedback, setFeedback] = useState("");

    function dictate() {
        if (!permission) { setFeedback("Dictation permission denied. You can still type a reply."); return; }
        if (!dictating) { setDictating(true); setFeedback("Local dictation is listening."); return; }
        setDraft(text => [text, "Delivery confirmed."].filter(Boolean).join(" "));
        setDictating(false);
        setFeedback("Dictated text added. Review it before sending.");
    }
    return <main className="mx-auto max-w-3xl space-y-spacing-04 p-spacing-04 text-ink">
        <h1 id="shipment" className="text-display-xs font-semibold">Shipment 4182 support</h1>
        <div className="h-[min(38rem,75vh)] min-h-[24rem]">
            <Conversation title="Dispatch thread" status="idle" draft={draft} onDraftChange={setDraft} messages={messages} statusMessage={feedback}
                onStop={() => {}} onRetry={() => {}}
                onSend={text => {
                    const file = attachment;
                    setMessages(current => [...current, { id: "reply-" + current.length, from: "user", author: "You",
                        body: <><p>{text}</p>{file && <p>Attachment: {file.name}</p>}</> }]);
                    setDraft(""); setAttachment(null); setDictating(false); setFeedback("Reply added locally.");
                }}
                composerTools={<>
                    <Button variant="secondary" size="dense" aria-haspopup="dialog" onClick={() => setOpen(true)}>Attachments</Button>
                    <Button variant="secondary" size="dense" aria-pressed={dictating} onClick={dictate}>{dictating ? "Finish dictation" : "Dictate reply"}</Button>
                </>} />
        </div>
        {attachment && <ValueTokens label="Reply attachments" items={[{ value: "file", label: attachment.name }]} onRemove={() => setAttachment(null)} />}
        <label className="flex items-center gap-spacing-02 text-sm"><input type="checkbox" checked={permission}
            onChange={event => { setPermission(event.currentTarget.checked); setDictating(false); }} />Allow simulated microphone for this preview</label>
        <Drawer title="Reply attachments" open={open} onClose={() => setOpen(false)}>
            <div className="space-y-spacing-04">
                <FileField label="Choose a local attachment" onChange={event => setAttachment(event.currentTarget.files?.[0] ?? null)} />
                {attachment && <p role="status">Selected {attachment.name}</p>}
                <Button onClick={() => setOpen(false)}>Return to reply</Button>
            </div>
        </Drawer>
    </main>;
}

export const ReviewThread: Story = { parameters: { docs: copyableDocs(supportToolsSnippet, compositionNote) }, render: () => <Thread /> };
