import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { conversationExample, docsFromSnippet } from "../../../.storybook/story-snippets";
import { Conversation, type ConversationMessage, type ConversationStatus } from "@ui-starter/ui";

const initialMessages: ConversationMessage[] = [
    { id: "conversation-1", author: "Alex Kim", from: "user", body: "I cannot find the latest activity report." },
    { id: "conversation-2", author: "Support", from: "assistant", body: "I can help check that. Which team owns the report?" },
    { id: "conversation-3", author: "Alex Kim", from: "user", body: "The North team." },
];

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Modules/Conversation",
    component: Conversation,
    args: {
        title: "Conversation",
        messages: initialMessages,
        draft: "",
        onDraftChange: () => undefined,
        status: "idle",
        onSend: () => undefined,
        onStop: () => undefined,
        onRetry: () => undefined,
    },
} satisfies Meta<typeof Conversation>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledConversationExample() {
    const [messages, setMessages] = useState(initialMessages);
    const [draft, setDraft] = useState("");
    const [status, setStatus] = useState<ConversationStatus>("idle");

    return (
        <div className="h-[min(40rem,calc(100vh-12rem))] min-h-[24rem] max-w-3xl">
            <Conversation
                title="Conversation"
                messages={messages}
                draft={draft}
                onDraftChange={setDraft}
                status={status}
                onSend={(text) => {
                    setMessages((current) => [...current, {
                        id: `conversation-${current.length + 1}`,
                        author: "You",
                        from: "user",
                        body: text,
                    }]);
                    setDraft("");
                    setStatus("responding");
                }}
                onStop={() => setStatus("failed")}
                onRetry={() => setStatus("responding")}
            />
        </div>
    );
}

export const ControlledExample: Story = {
    ...docsFromSnippet(conversationExample),
    render: () => <ControlledConversationExample />,
};
