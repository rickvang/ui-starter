import { catalogSetupSnippet } from "./copyable-snippets";

export const conversationExample = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Conversation, type ConversationMessage, type ConversationStatus } from "@ui-starter/ui";

const initialMessages: ConversationMessage[] = [
    { id: "message-1", author: "Alex Kim", from: "user", body: "I can sign in, but the activity report is missing." },
    { id: "message-2", author: "Support", from: "assistant", body: "Does it happen with every report or just one?" },
];

// Local-only example. The app owns the transcript, draft and response lifecycle.
export function SupportConversation() {
    const [messages, setMessages] = useState(initialMessages);
    const [draft, setDraft] = useState("");
    const [status, setStatus] = useState<ConversationStatus>("idle");
    const append = (message: ConversationMessage) => setMessages((current) => [...current, message]);

    return (
        <div className="flex h-[min(40rem,calc(100vh-12rem))] min-h-[24rem] max-w-3xl flex-col gap-spacing-03">
            <Conversation
                title="Support conversation"
                messages={messages}
                draft={draft}
                onDraftChange={setDraft}
                status={status}
                className="h-auto min-h-0 flex-1"
                onSend={(text) => {
                    append({ id: "reply-" + (messages.length + 1), author: "You", from: "user", body: text });
                    setDraft("");
                    setStatus("responding");
                }}
                onStop={() => setStatus("idle")}
                onRetry={() => setStatus("responding")}
            />
            {status === "responding" ? (
                <div className="flex shrink-0 flex-wrap gap-spacing-02">
                    <Button variant="secondary" onClick={() => setStatus("failed")}>Simulate delivery failure</Button>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            append({
                                id: "reply-" + (messages.length + 1),
                                author: "Support",
                                from: "assistant",
                                body: "The report filters were refreshed. The missing report is available now.",
                            });
                            setStatus("idle");
                        }}
                    >
                        Complete simulated response
                    </Button>
                </div>
            ) : null}
        </div>
    );
}`;
