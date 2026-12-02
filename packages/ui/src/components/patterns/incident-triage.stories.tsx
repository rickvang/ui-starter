import type { Meta, StoryObj } from "@storybook/react-vite";
import { incidentTriageSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { useState } from "react";
import { Badge, BottomSheet, Button, RadioGroup, Splitter, Table, TextField, type TableItem } from "@ui-starter/ui";

const incidents: TableItem[] = [
    { id: "cold", name: "Cold chain delay", status: "Open", statusVariant: "danger", group: "Open", values: { owner: "North dispatch" } },
    { id: "scan", name: "Missing intake scan", status: "Open", statusVariant: "warning", group: "Open", values: { owner: "South dispatch" } },
    { id: "route", name: "Route restored", status: "Resolved", statusVariant: "success", group: "Resolved", values: { owner: "North dispatch" } },
];

function IncidentTriage() {
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("Open");
    const [selected, setSelected] = useState<TableItem | null>(null);
    const [sheet, setSheet] = useState(false);
    const rows = incidents.filter(row => row.status === status && row.name.toLowerCase().includes(query.toLowerCase()));
    const inspect = (row: TableItem) => {
        setSelected(row);
        setSheet(window.matchMedia("(max-width: 639px)").matches);
    };
    const details = selected ? <article aria-label="Incident details" className="space-y-spacing-03">
        <h2 className="font-semibold">{selected.name}</h2><Badge variant={selected.statusVariant}>{selected.status}</Badge>
        <p>Owner: {selected.values?.owner}</p>
    </article> : <p>Choose an incident to inspect.</p>;
    const table = <Table label="Incident queue" columns={[{ id: "name", header: "Incident", kind: "name" }, { id: "inspect", header: "Details", kind: "custom" }]}
        items={rows} empty="No matching incidents" renderCell={(column, row) => column.id === "inspect" ?
            <Button size="dense" variant="secondary" aria-label={"Inspect " + row.name} onClick={() => inspect(row)}>Inspect</Button> : undefined} />;
    return <main className="mx-auto max-w-5xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Incident triage</h1>
        <TextField label="Find incident" type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} />
        <RadioGroup label="Incident status" appearance="segmented" value={status} onValueChange={setStatus}
            options={[{ value: "Open", label: "Open" }, { value: "Resolved", label: "Resolved" }]} />
        <div className="hidden sm:block"><Splitter resize={{ label: "Incident queue width", defaultValue: 64 }} start={table} end={details} /></div>
        <div className="sm:hidden">{table}</div>
        <BottomSheet open={sheet} title="Inspect incident" onClose={() => setSheet(false)}>{details}</BottomSheet>
    </main>;
}
const meta = { title: "Patterns/Operations/Incident triage", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const InspectQueue: StoryObj<typeof meta> = { parameters: { docs: copyableDocs(incidentTriageSnippet, compositionNote) }, render: () => <IncidentTriage /> };
