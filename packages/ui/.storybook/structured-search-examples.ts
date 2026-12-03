export const shipmentInvestigationSnippet = `import { useState } from "react";
import { Button, Combobox, FilterChip, Table, TextField, type ComboboxOption, type TableColumn, type TableItem } from "@ui-starter/ui";

const columns: TableColumn[] = [
    { id: "name", header: "Shipment", kind: "name" },
    { id: "route", header: "Route", kind: "text" },
    { id: "value", header: "Declared value", kind: "number" },
    { id: "status", header: "Status", kind: "status" },
    { id: "note", header: "Review note", kind: "custom" },
];

export function ShipmentInvestigation({ shipments }: { shipments: readonly TableItem[] }) {
    const [query, setQuery] = useState("");
    const [route, setRoute] = useState<string | null>(null);
    const routes: ComboboxOption[] = [
        { value: "sea-den", label: "Seattle → Denver", description: "2 shipments · west region" },
        { value: "por-boi", label: "Portland → Boise", description: "2 shipments · inland region" },
    ];
    const [markedIds, setMarkedIds] = useState<ReadonlySet<string>>(new Set());
    const [delayed, setDelayed] = useState(false);
    const rows = shipments.filter((item) =>
        (!route || (route === "sea-den" ? "Seattle → Denver" : "Portland → Boise") === item.values?.route) &&
        (!delayed || item.status === "Delayed") &&
        [item.name, item.values?.route ?? "", item.status].join(" ").toLowerCase().includes(query.toLowerCase()),
    );

    return <section className="grid gap-spacing-04">
        <TextField label="Search shipments" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
        <Combobox label="Route" options={routes} value={route} onValueChange={setRoute} />
        {route && <Button variant="ghost" onClick={() => setRoute(null)}>Clear route filter</Button>}
        <FilterChip label="Delayed" selected={delayed} onSelectedChange={setDelayed} />
        <p role="status" aria-live="polite">{rows.length} shipments</p>
        <Table label="Shipment report" items={rows} columns={columns} selectable="multiple"
            bulkActions={[{ id: "review", label: "Mark for review" }]}
            onBulkAction={(id, ids) => { if (id === "review") setMarkedIds(previous => new Set([...previous, ...ids])); }}
            renderCell={(column, item) => column.id === "value" ? <data value={item.values?.value}>{item.values?.value}</data> : column.id === "note" ? <span>{item.values?.note}{markedIds.has(item.id) && " · Flagged for review"}</span> : undefined}
            renderFooterCell={(column, items) => column.id === "name" ? items.length + (items.length === 1 ? " shipment" : " shipments") : column.id === "value" ? items.reduce((total, item) => total + Number(item.values?.value ?? 0), 0).toLocaleString() : null} />
    </section>;
}`;

export const asyncRouteComboboxSnippet = `import { useState } from "react";
import { Combobox, type ComboboxOption } from "@ui-starter/ui";

export function RouteField({ options, loading, error, onQueryChange }: {
    options: readonly ComboboxOption[];
    loading: boolean;
    error?: string;
    onQueryChange: (query: string) => void;
}) {
    const [value, setValue] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    return <Combobox label="Route" options={options} value={value}
        onValueChange={setValue} query={query} onQueryChange={(next) => { setQuery(next); onQueryChange(next); }}
        loading={loading} suggestionError={error} placeholder="Search routes" />;
}`;

export const groupedShipmentCommandsSnippet = `import { useState } from "react";
import { CommandPalette } from "@ui-starter/ui";

export function ShipmentCommands() {
    const [result, setResult] = useState("Choose a shipment action.");
    return <div className="grid justify-items-start gap-spacing-03">
        <CommandPalette commands={[
            { id: "review", group: "Shipment", label: "Review shipment", onSelect: () => setResult("Shipment review opened") },
            { id: "export", group: "Report", label: "Export report", onSelect: () => setResult("Report prepared") },
        ]} footer="Type to search · ↑↓ to move · Enter to run · Esc to close" />
        <p role="status">{result}</p>
    </div>;
}`;
