import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, DateRangeField, type DateRange } from "@ui-starter/ui";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { reportingPeriodSnippet } from "../../../.storybook/story-snippets";

const deliveries = [
    { date: "2026-12-01", name: "Market Street delivery" },
    { date: "2026-12-05", name: "Oak Street delivery" },
    { date: "2026-12-08", name: "Hill Road delivery" },
];

function DeliveryReport() {
    const [draft, setDraft] = useState<DateRange>({ start: "2026-12-01", end: "2026-12-08" });
    const [applied, setApplied] = useState(draft);
    const rows = deliveries.filter((row) => row.date >= applied.start && row.date <= applied.end);
    return (
        <main className="mx-auto max-w-2xl space-y-spacing-06 p-spacing-05 text-ink">
            <h1 className="text-display-xs font-semibold">Delivery report</h1>
            <form className="space-y-spacing-04" onSubmit={(event) => { event.preventDefault(); setApplied(draft); }}>
                <DateRangeField label="Reporting period" value={draft} onChange={setDraft} required
                    min="2026-01-01" max="2026-12-31" startName="start" endName="end" />
                <Button type="submit">Apply dates</Button>
            </form>
            <p role="status">{rows.length} {rows.length === 1 ? "delivery" : "deliveries"}</p>
            <ul className="space-y-spacing-03">
                {rows.map((row) => <li key={row.date}>{row.name} · <time dateTime={row.date}>{row.date}</time></li>)}
            </ul>
        </main>
    );
}

const meta = { title: "Patterns/Reporting period" } satisfies Meta;
export default meta;
export const Deliveries: StoryObj<typeof meta> = {
    parameters: { docs: copyableDocs(reportingPeriodSnippet, compositionNote) },
    render: () => <DeliveryReport />,
};
