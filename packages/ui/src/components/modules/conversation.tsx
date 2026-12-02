import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "../base/button";
import { TextArea } from "../base/text-area";
import { cx } from "../../utils/cx";

export type ConversationStatus = "idle" | "responding" | "failed";

export type ConversationMessage = {
    id: string;
    author: string;
    body: ReactNode;
    from?: "user" | "assistant" | "system";
};

export type ConversationProps = {
    title: string;
    messages: readonly ConversationMessage[];
    draft: string;
    onDraftChange: (draft: string) => void;
    status: ConversationStatus;
    onSend: (draft: string) => void;
    onStop: () => void;
    onRetry: () => void;
    statusMessage?: ReactNode;
    /** Optional app-owned reply tools, such as attachments or dictation. */
    composerTools?: ReactNode;
    disabled?: boolean;
    className?: string;
};

export function Conversation({
    title,
    messages,
    draft,
    onDraftChange,
    status,
    onSend,
    onStop,
    onRetry,
    statusMessage,
    composerTools,
    disabled = false,
    className,
}: ConversationProps) {
    const transcriptRef = useRef<HTMLDivElement>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const composingRef = useRef(false);
    const atBottomRef = useRef(true);
    const previousCountRef = useRef(messages.length);
    const mountedRef = useRef(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useLayoutEffect(() => {
        const transcript = transcriptRef.current;
        if (!transcript) return;
        if (!mountedRef.current) {
            transcript.scrollTop = transcript.scrollHeight;
            previousCountRef.current = messages.length;
            mountedRef.current = true;
            return;
        }
        const appended = messages.length - previousCountRef.current;
        if (appended > 0) {
            if (atBottomRef.current) {
                transcript.scrollTop = transcript.scrollHeight;
                setUnreadCount(0);
            } else {
                setUnreadCount((count) => count + appended);
            }
        }
        previousCountRef.current = messages.length;
    }, [messages.length]);

    const updateScrollPosition = () => {
        const transcript = transcriptRef.current;
        if (!transcript) return;
        const atBottom = transcript.scrollHeight - transcript.scrollTop - transcript.clientHeight <= 32;
        atBottomRef.current = atBottom;
        if (atBottom) setUnreadCount(0);
    };

    const jumpToLatest = () => {
        const transcript = transcriptRef.current;
        if (!transcript) return;
        transcript.scrollTop = transcript.scrollHeight;
        atBottomRef.current = true;
        setUnreadCount(0);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (disabled || !draft.trim()) return;
        onSend(draft);
    };

    const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !composingRef.current &&
            !event.nativeEvent.isComposing
        ) {
            event.preventDefault();
            formRef.current?.requestSubmit();
        }
    };

    const liveStatus = statusMessage ?? (status === "responding"
        ? "Assistant is responding."
        : status === "failed"
            ? "The response failed. Retry when ready."
            : null);

    return (
        <section aria-label={title} className={cx("flex h-full min-h-[24rem] min-w-0 flex-col overflow-hidden rounded-md border border-line bg-canvas", className)}>
            <header className="flex shrink-0 items-center justify-between gap-spacing-03 border-b border-line bg-surface px-spacing-04 py-spacing-03">
                <h2 className="text-sm font-semibold text-ink">{title}</h2>
                {status !== "idle" ? (
                    <Button
                        variant="secondary"
                        size="dense"
                        type="button"
                        disabled={disabled}
                        onClick={status === "responding" ? onStop : onRetry}
                    >
                        {status === "responding" ? "Stop response" : "Retry response"}
                    </Button>
                ) : null}
            </header>

            <div className="relative min-h-0 flex-1">
                <div
                    ref={transcriptRef}
                    role="log"
                    aria-label={`${title} messages`}
                    aria-relevant="additions"
                    onScroll={updateScrollPosition}
                    className="h-full overflow-y-auto overscroll-contain p-spacing-04"
                >
                    {messages.length > 0 ? (
                        <ol className="flex flex-col gap-spacing-04">
                            {messages.map((message) => (
                                <li key={message.id}>
                                    <article className={cx(
                                        "flex flex-col gap-spacing-01",
                                        message.from === "user" ? "items-end" : "items-start",
                                    )}>
                                        <p className="text-xs font-medium text-muted">{message.author}</p>
                                        <div className={cx(
                                            "max-w-[min(42rem,90%)] whitespace-pre-wrap break-words rounded-md border px-spacing-04 py-spacing-03 text-sm leading-relaxed text-ink",
                                            message.from === "user" ? "border-accent bg-accent-subtle" : "border-line bg-surface",
                                            message.from === "system" ? "border-dashed bg-canvas text-muted" : undefined,
                                        )}>
                                            {message.body}
                                        </div>
                                    </article>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-sm text-muted">No messages yet.</p>
                    )}
                </div>
                {unreadCount > 0 ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-spacing-03 flex justify-center">
                        <Button
                            variant="secondary"
                            size="dense"
                            type="button"
                            className="pointer-events-auto shadow-md"
                            onClick={jumpToLatest}
                        >
                            {unreadCount === 1 ? "1 new message" : `${unreadCount} new messages`} · Show latest
                        </Button>
                    </div>
                ) : null}
            </div>

            <div className="shrink-0 border-t border-line bg-surface p-spacing-04">
                {liveStatus ? (
                    <p role="status" aria-live="polite" className="mb-spacing-03 text-xs text-muted">{liveStatus}</p>
                ) : null}
                <form ref={formRef} aria-label="Reply" onSubmit={handleSubmit} className="flex flex-col gap-spacing-03">
                    <TextArea
                        label="Reply"
                        rows={3}
                        value={draft}
                        onChange={(event) => onDraftChange(event.currentTarget.value)}
                        onKeyDown={handleComposerKeyDown}
                        onCompositionStart={() => { composingRef.current = true; }}
                        onCompositionEnd={() => { composingRef.current = false; }}
                        disabled={disabled}
                        hint="Press Enter to send. Use Shift+Enter for a new line."
                        className="min-w-0"
                    />
                    <div className="flex flex-wrap items-center justify-end gap-spacing-03">
                        {composerTools}
                        <Button type="submit" disabled={disabled || !draft.trim()}>Send reply</Button>
                    </div>
                </form>
            </div>
        </section>
    );
}
