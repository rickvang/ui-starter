import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../../components/base/button";
import { TextArea } from "../../components/base/text-area";
import { MarkdownNote, permittedNoteLink } from "./markdown-note";

export type MarkdownNoteEditorProps = {
    label: string;
    value: string;
    onChange: (source: string) => void;
};

type Selection = { start: number; end: number };

/** A controlled Markdown source editor. The consuming application stores the original source. */
export function MarkdownNoteEditor({ label, value, onChange }: MarkdownNoteEditorProps) {
    const field = useRef<HTMLTextAreaElement>(null);
    const pendingSelection = useRef<Selection | null>(null);
    const linkField = useRef<HTMLInputElement>(null);
    const [linkRange, setLinkRange] = useState<Selection | null>(null);
    const [url, setUrl] = useState("");
    const [linkError, setLinkError] = useState("");
    const [preview, setPreview] = useState(false);
    const editorId = useId();

    useLayoutEffect(() => {
        if (!pendingSelection.current || !field.current) return;
        const { start, end } = pendingSelection.current;
        field.current.focus();
        field.current.setSelectionRange(start, end);
        pendingSelection.current = null;
    }, [value, linkRange, preview]);

    useLayoutEffect(() => { if (linkRange) linkField.current?.focus(); }, [linkRange]);

    function selection(): Selection {
        return { start: field.current?.selectionStart ?? value.length, end: field.current?.selectionEnd ?? value.length };
    }

    function wrap(before: string, after: string, placeholder: string, range = selection()) {
        const text = value.slice(range.start, range.end) || placeholder;
        const start = range.start + before.length;
        pendingSelection.current = { start, end: start + text.length };
        onChange(value.slice(0, range.start) + before + text + after + value.slice(range.end));
    }

    function cancelLink() {
        pendingSelection.current = linkRange;
        setLinkRange(null);
        setLinkError("");
    }

    function insertLink() {
        if (!linkRange) return;
        const address = url.trim();
        if (!permittedNoteLink(address)) {
            setLinkError("Enter an HTTPS URL, a local path, or a section link.");
            linkField.current?.focus();
            return;
        }
        // Angle brackets preserve parentheses within valid destinations.
        if (/[<>]/.test(address)) {
            setLinkError("Remove angle brackets from the address.");
            return;
        }
        wrap("[", "](<" + address + ">)", "Link text", linkRange);
        setLinkRange(null);
        setLinkError("");
    }

    return (
        <div className="min-w-0 space-y-spacing-04">
            <div className="flex flex-wrap items-center gap-spacing-03">
                <Button variant="secondary" aria-pressed={preview} aria-controls={editorId}
                    onClick={() => { setLinkRange(null); setPreview(!preview); }}>
                    {preview ? "Return to editing" : "Preview note"}
                </Button>
                {!preview && <div role="group" aria-label="Text formatting" className="flex flex-wrap gap-spacing-02">
                    <Button variant="ghost" size="dense" onClick={() => wrap("**", "**", "Strong text")}>Bold</Button>
                    <Button variant="ghost" size="dense" onClick={() => wrap("`", "`", "code")}>Inline code</Button>
                    <Button variant="ghost" size="dense" onClick={() => { setUrl(""); setLinkError(""); setLinkRange(selection()); }}>Insert link</Button>
                </div>}
            </div>
            {linkRange && <div role="group" aria-label="Insert note link" className="grid gap-spacing-03 rounded-md border border-line p-spacing-03"
                onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing) return;
                    if (event.key === "Escape") { event.preventDefault(); cancelLink(); }
                    if (event.key === "Enter" && event.target === linkField.current) { event.preventDefault(); insertLink(); }
                }}>
                <label className="grid gap-spacing-02 text-sm font-medium text-ink">Link address
                    <input ref={linkField} value={url} aria-invalid={Boolean(linkError)} aria-describedby={linkError ? editorId + "-link-error" : undefined}
                        onChange={(event) => setUrl(event.currentTarget.value)} className="h-control-standard rounded-md border border-line bg-surface px-spacing-03 focus-visible:focus-ring" />
                </label>
                {linkError && <p role="alert" id={editorId + "-link-error"} className="text-sm text-danger">{linkError}</p>}
                <div className="flex gap-spacing-02"><Button onClick={insertLink}>Apply link</Button><Button variant="secondary" onClick={cancelLink}>Cancel</Button></div>
            </div>}
            <div id={editorId}>
                {preview ? <MarkdownNote source={value} label={label + " preview"} /> :
                    <TextArea ref={field} label={label} value={value} onChange={(event) => onChange(event.currentTarget.value)}
                        rows={8} hint="Use Markdown for headings, lists and links. Pasted content is plain text." />}
            </div>
        </div>
    );
}
