import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { compositionNote } from "../../../.storybook/copyable-snippets";
import { conversationSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";
import { DocCodeSection, DocDemo, DocList, DocPage, DocSection } from "../templates/doc";
import { Button, Conversation, type ConversationMessage, type ConversationStatus } from "@ui-starter/ui";

const initialMessages: ConversationMessage[] = [
    { id: "message-1", author: "Alex Kim", from: "user", body: "I can sign in, but the activity report is missing." },
    { id: "message-2", author: "Support", from: "assistant", body: "Does it happen with every report or just one?" },
    { id: "message-3", author: "Alex Kim", from: "user", body: "Only the March 4 report. The export file itself looks complete." },
    { id: "message-4", author: "Support", from: "assistant", body: "Can you share which team owns that report?" },
    { id: "message-5", author: "Alex Kim", from: "user", body: "North team. I checked the filters and the date range is correct." },
    { id: "message-6", author: "Support", from: "assistant", body: "Thanks. I will check the report settings and reply here." },
    { id: "message-7", author: "Alex Kim", from: "user", body: "I will keep this open while I check the export settings." },
    { id: "message-8", author: "Support", from: "assistant", body: "That works. The original messages stay here while we continue." },
];

const meta = {
    title: "Patterns/Support conversation",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function LocalSupportDemo() {
    const [messages, setMessages] = useState(initialMessages);
    const [draft, setDraft] = useState("");
    const [status, setStatus] = useState<ConversationStatus>("idle");
    const [statusMessage, setStatusMessage] = useState<string | undefined>();
    const appendMessage = (message: ConversationMessage) => setMessages((current) => [...current, message]);

    return (
        <DocPage title="Support conversation" intro="Read the thread, send a reply, and stop or retry a local response without losing a new draft.">
            <DocSection title="Local conversation">
                <DocDemo className="max-w-3xl p-0">
                    <div className="flex h-[min(40rem,calc(100vh-14rem))] min-h-[24rem] flex-col gap-spacing-03 p-spacing-03">
                        <Conversation
                            title="Support conversation"
                            messages={messages}
                            draft={draft}
                            onDraftChange={setDraft}
                            status={status}
                            statusMessage={statusMessage}
                            className="h-auto min-h-0 flex-1"
                            onSend={(text) => {
                                appendMessage({
                                    id: `message-${messages.length + 1}`,
                                    author: "You",
                                    from: "user",
                                    body: text,
                                });
                                setDraft("");
                                setStatus("responding");
                                setStatusMessage("A simulated response is in progress.");
                            }}
                            onStop={() => {
                                setStatus("idle");
                                setStatusMessage("Response stopped. Your draft was kept.");
                            }}
                            onRetry={() => {
                                setStatus("responding");
                                setStatusMessage("Retry is running locally. Your draft is unchanged.");
                            }}
                        />
                        {status === "responding" ? (
                            <div className="flex shrink-0 flex-wrap gap-spacing-02">
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setStatus("failed");
                                        setStatusMessage("The simulated delivery failed. Retry when ready.");
                                    }}
                                >
                                    Simulate delivery failure
                                </Button>
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        appendMessage({
                                            id: `message-${messages.length + 1}`,
                                            author: "Support",
                                            from: "assistant",
                                            body: "I refreshed the North team report filters. The March 4 activity report is available now.",
                                        });
                                        setStatus("idle");
                                        setStatusMessage("Local response completed successfully.");
                                    }}
                                >
                                    Complete simulated response
                                </Button>
                            </div>
                        ) : null}
                    </div>
                </DocDemo>
                <p className="mt-spacing-03 text-xs text-muted">Local preview only. No network or support service is contacted.</p>
            </DocSection>
            <DocCodeSection note={compositionNote} code={conversationSnippet} />
            <DocSection title="What the app controls">
                <DocList items={[
                    { title: "Messages and draft", body: "The parent supplies transcript messages and decides when a submitted draft is cleared." },
                    { title: "Response lifecycle", body: "The parent controls idle, responding, and failed states and handles send, stop, and retry callbacks." },
                    { title: "Reading position", body: "New messages follow the reader only when the transcript is already at the latest message." },
                ]} />
            </DocSection>
        </DocPage>
    );
}

export const LocalSupportDemoStory: Story = {
    ...docsFromSnippet(conversationSnippet),
    name: "Local support demo",
    render: () => <LocalSupportDemo />,
};
