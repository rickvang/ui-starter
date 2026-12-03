import { catalogSetupSnippet } from "./copyable-snippets";

export const noteReadingSnippet = `${catalogSetupSnippet}
import { MarkdownNote } from "@ui-starter/ui/rich-content";

export function HandoffPreview() {
    return <MarkdownNote label="Incident handoff" source={"## Handoff\\n\\n**Owner:** Dispatch\\n\\nReview https://example.org/runbook"} />;
}`;

export const noteEditingSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button } from "@ui-starter/ui";
import { MarkdownNoteEditor } from "@ui-starter/ui/rich-content";

export function HandoffEditor() {
    const [note, setNote] = useState("## Handoff\\n\\nDispatch confirmed delivery.");
    const [saved, save] = useState("");
    return <section>
        <MarkdownNoteEditor label="Incident handoff" value={note} onChange={setNote} />
        <Button onClick={() => save(note)}>Save handoff</Button>
        {saved && <p role="status">Handoff saved locally.</p>}
    </section>;
}`;

export const supportToolsSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Conversation, type ConversationMessage } from "@ui-starter/ui";

export function SupportReplyTools() {
    const [draft, setDraft] = useState("");
    const [messages, setMessages] = useState<ConversationMessage[]>([]);
    const [feedback, setFeedback] = useState("");
    return <Conversation title="Incident review" status="idle" messages={messages}
        draft={draft} onDraftChange={setDraft} statusMessage={feedback}
        onSend={(text) => {
            setMessages(items => [...items, { id: String(items.length), author: "Operator", body: text }]);
            setDraft("");
        }}
        onStop={() => {}} onRetry={() => {}}
        composerTools={<Button variant="secondary" onClick={() => setFeedback("Dictation permission denied. You can still type a reply.")}>Try dictation</Button>}
    />;
}`;
