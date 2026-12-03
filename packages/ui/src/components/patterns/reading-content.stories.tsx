import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@ui-starter/ui";
import { compositionNote, copyableDocs } from "../../../.storybook/copyable-snippets";
import { readingReportSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Patterns/Reading content", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;

export const IncidentReport: StoryObj<typeof meta> = {
    parameters: { docs: copyableDocs(readingReportSnippet, compositionNote) },
    render: () => (
        <article className="mx-auto max-w-2xl space-y-spacing-06 break-words p-spacing-05 text-ink">
            <header className="space-y-spacing-03">
                <Badge variant="success">Resolved</Badge>
                <h1 className="text-display-xs font-semibold">Delayed delivery notifications</h1>
                <p className="text-sm text-muted">Closed <time dateTime="2026-12-02T10:20:00-06:00">December 2 at 10:20 am Central</time></p>
            </header>
            <section aria-labelledby="impact" className="space-y-spacing-03">
                <h2 id="impact" className="text-lg font-semibold">Impact</h2>
                <p>Three delivery updates arrived late. Shipment tracking stayed available.</p>
                <blockquote className="border-s-2 border-line ps-spacing-04">
                    <p>Customers could find their shipments, but the notification arrived after the delivery.</p>
                    <cite className="text-sm text-muted">Dispatch handoff, <a className="focus-visible:focus-ring text-accent underline" href="#dispatch-note">entry 04</a></cite>
                </blockquote>
            </section>
            <section aria-labelledby="evidence" className="space-y-spacing-03">
                <h2 id="evidence" className="text-lg font-semibold">Evidence</h2>
                <ol className="list-decimal space-y-spacing-03 ps-spacing-05">
                    <li id="dispatch-note" tabIndex={-1}>Dispatch confirmed the first delay at <time dateTime="2026-12-02T09:50:00-06:00">9:50 am</time>.</li>
                    <li>After the retry, the pending notification count returned to <code>0</code>.</li>
                </ol>
                <details className="rounded-md border border-line p-spacing-04">
                    <summary className="focus-visible:focus-ring cursor-pointer font-medium">View delivery log</summary>
                    <pre className="mt-spacing-03 overflow-x-auto whitespace-pre-wrap font-mono text-xs"><code>{"09:50  pending=3\n10:15  pending=0"}</code></pre>
                </details>
            </section>
        </article>
    ),
};
