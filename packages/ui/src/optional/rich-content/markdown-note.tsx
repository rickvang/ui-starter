import type { ComponentPropsWithoutRef, ReactNode } from "react";
import Markdown from "markdown-to-jsx";

export function permittedNoteLink(value: string): boolean {
    if (!value || /[\s\\]/.test(value)) return false;
    if (value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//"))) return true;
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password;
    } catch {
        return false;
    }
}

function NoteLink({ href, children }: ComponentPropsWithoutRef<"a">) {
    return href && permittedNoteLink(href)
        ? <a href={href} className="focus-visible:focus-ring text-accent underline">{children}</a>
        : <span>{children}</span>;
}

// Only JSON examples receive syntax roles. Every character remains available as text.
function NoteCode({ className, children }: ComponentPropsWithoutRef<"code">) {
    if (typeof children !== "string" || !/(?:lang|language)-json\b/.test(className ?? "")) return <code>{children}</code>;
    const parts: ReactNode[] = [];
    const tokens = /"(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null|-?\d+(?:\.\d+)?)\b/g;
    let from = 0;
    for (const match of children.matchAll(tokens)) {
        const start = match.index;
        const end = start + match[0].length;
        parts.push(children.slice(from, start));
        const property = match[0].startsWith('"') && /^\s*:/.test(children.slice(end));
        parts.push(<span key={start} className={property ? "text-syntax-property" : "text-syntax-value"}>{match[0]}</span>);
        from = end;
    }
    return <code>{parts}{children.slice(from)}</code>;
}

/** Read a support note. Raw markup stays plain text and remote images remain descriptions. */
export function MarkdownNote({ source, label = "Note preview" }: { source: string; label?: string }) {
    return (
        <article aria-label={label} className="min-w-0 space-y-spacing-03 break-words text-sm text-ink [&_blockquote]:border-s-2 [&_blockquote]:border-line [&_blockquote]:ps-spacing-04 [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-spacing-05 [&_ul]:list-disc [&_ul]:ps-spacing-05 [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-canvas [&_pre]:p-spacing-03 [&_code]:font-mono">
            <Markdown options={{
                wrapper: null,
                disableParsingRawHTML: true,
                overrides: {
                    a: { component: NoteLink },
                    code: { component: NoteCode },
                    img: { component: ({ alt }: { alt?: string }) => <span>{alt || "Referenced image"}</span> },
                },
            }}>{source}</Markdown>
        </article>
    );
}
