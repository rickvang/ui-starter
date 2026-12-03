import { useEffect, useMemo, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Combobox, FilterChip, Table, TextField, type ComboboxOption, type TableColumn, type TableItem } from "@ui-starter/ui";
import { shipmentInvestigationSnippet } from "../../../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../../../.storybook/copyable-snippets";

const shipmentColumns: readonly TableColumn[] = [
    { id: "name", header: "Shipment", kind: "name" },
    { id: "route", header: "Route", kind: "text" },
    { id: "value", header: "Declared value", kind: "number" },
    { id: "status", header: "Status", kind: "status" },
    { id: "note", header: "Review note", kind: "custom" },
];

const shipmentFixture: readonly TableItem[] = [
    { id: "sh-1042", name: "SH-1042 · Northstar tools", status: "Delayed", statusVariant: "warning", values: { route: "Seattle → Denver", value: "18400", note: "Weather hold" } },
    { id: "sh-1051", name: "SH-1051 · Alder medical", status: "In transit", statusVariant: "neutral", values: { route: "Portland → Boise", value: "9200", note: "Temperature monitored" } },
    { id: "sh-1060", name: "SH-1060 · Cinder parts", status: "Delivered", statusVariant: "success", values: { route: "Seattle → Denver", value: "31750", note: "Signed at dock 4" } },
    { id: "sh-1073", name: "SH-1073 · Morrow paper", status: "Delayed", statusVariant: "warning", values: { route: "Portland → Boise", value: "6400", note: "Carrier requested review" } },
];

const routes: readonly ComboboxOption[] = [
    { value: "seattle-denver", label: "Seattle → Denver", description: "2 shipments · west region" },
    { value: "portland-boise", label: "Portland → Boise", description: "2 shipments · inland region" },
];

function ShipmentInvestigation() {
    const [text, setText] = useState("");
    const [routeQuery, setRouteQuery] = useState("");
    const [route, setRoute] = useState<string | null>(null);
    const [routeOptions, setRouteOptions] = useState<readonly ComboboxOption[]>([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);
    const [suggestionsError, setSuggestionsError] = useState("");
    const [delayed, setDelayed] = useState(false);
    const [delivered, setDelivered] = useState(false);
    const [reportState, setReportState] = useState<"ready" | "loading" | "error">("ready");
    const [markedIds, setMarkedIds] = useState<ReadonlySet<string>>(new Set());
    const [actionResult, setActionResult] = useState("Select shipments to review.");
    const requestId = useRef(0);

    useEffect(() => {
        const current = ++requestId.current;
        const query = routeQuery.trim().toLocaleLowerCase();
        if (!query) {
            setRouteOptions([]);
            setSuggestionsLoading(false);
            setSuggestionsError("");
            return;
        }
        setSuggestionsLoading(true);
        setSuggestionsError("");
        const timer = window.setTimeout(() => {
            if (current !== requestId.current) return;
            if (query.includes("offline")) {
                setRouteOptions([]);
                setSuggestionsError("Route suggestions are unavailable.");
            } else {
                setRouteOptions(routes.filter((option) => `${option.label} ${option.description}`.toLocaleLowerCase().includes(query)));
            }
            setSuggestionsLoading(false);
        }, 220);
        return () => window.clearTimeout(timer);
    }, [routeQuery]);

    const filtered = useMemo(() => shipmentFixture.filter((item) => {
        const matchesText = `${item.name} ${item.status} ${item.values?.note ?? ""}`.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase());
        const matchesRoute = !route || (route === "seattle-denver" ? "Seattle → Denver" : "Portland → Boise") === item.values?.route;
        const matchesStatus = (!delayed && !delivered) || (delayed && item.status === "Delayed") || (delivered && item.status === "Delivered");
        return matchesText && matchesRoute && matchesStatus;
    }), [text, route, delayed, delivered]);

    function retryReport() {
        setReportState("loading");
        window.setTimeout(() => setReportState("ready"), 320);
    }

    return (
        <div className="grid gap-spacing-05">
            <div className="grid gap-spacing-04 sm:grid-cols-2">
                <TextField label="Search shipment or note" type="search" placeholder="ID, customer, or review note" value={text} onChange={(event) => setText(event.currentTarget.value)} />
                <Combobox
                    label="Route"
                    placeholder="Search routes"
                    options={routeOptions}
                    value={route}
                    onValueChange={setRoute}
                    query={routeQuery}
                    onQueryChange={setRouteQuery}
                    loading={suggestionsLoading}
                    suggestionError={suggestionsError}
                    noOptionsMessage="No routes match."
                    hint="Suggestions are supplied by this local fixture."
                />
            </div>
            {route && <Button variant="ghost" size="dense" className="justify-self-start" onClick={() => { setRoute(null); setRouteQuery(""); }}>Clear route filter</Button>}
            <fieldset className="flex flex-wrap items-center gap-spacing-02">
                <legend className="mb-spacing-02 text-sm font-medium text-ink">Status filters</legend>
                <FilterChip label="Delayed" selected={delayed} onSelectedChange={setDelayed} />
                <FilterChip label="Delivered" selected={delivered} onSelectedChange={setDelivered} />
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-spacing-03">
                <p role="status" aria-live="polite" className="text-sm text-muted">{filtered.length} of {shipmentFixture.length} shipments</p>
                <div className="flex flex-wrap gap-spacing-02">
                    <Button variant="secondary" size="dense" onClick={retryReport}>Refresh report</Button>
                    <Button variant="ghost" size="dense" onClick={() => setReportState("error")}>Show report error</Button>
                    {reportState === "error" ? <Button variant="secondary" size="dense" onClick={retryReport}>Retry report</Button> : null}
                </div>
            </div>
            {reportState === "error" ? (
                <div role="alert" className="rounded-md border border-danger p-spacing-04 text-sm text-danger">Shipment report could not load. Retry to try again.</div>
            ) : reportState === "loading" ? (
                <Table label="Shipment report" items={[]} columns={shipmentColumns} loading />
            ) : (
                <Table
                    label="Shipment report"
                    items={filtered}
                    columns={shipmentColumns}
                    empty="No shipments match this investigation."
                    selectable="multiple"
                    sortable
                    bulkActions={[{ id: "review", label: "Mark for review" }]}
                    onBulkAction={(id, ids) => {
                        if (id !== "review") return;
                        setMarkedIds(previous => new Set([...previous, ...ids]));
                        setActionResult(ids.length + (ids.length === 1 ? " shipment marked for local review." : " shipments marked for local review."));
                    }}
                    renderCell={(column, item) => column.id === "value"
                        ? <data value={item.values?.value}>${Number(item.values?.value ?? 0).toLocaleString()}</data>
                        : column.id === "note" ? <span className="flex flex-wrap items-center gap-spacing-02">{item.values?.note}{markedIds.has(item.id) && <Badge variant="warning">Flagged for review</Badge>}</span>
                        : column.id === "status" ? <Badge variant={item.statusVariant}>{item.status}</Badge>
                        : undefined}
                    renderFooterCell={(column, items) => column.id === "name"
                        ? <span>{items.length} {items.length === 1 ? "shipment" : "shipments"}</span>
                        : column.id === "value"
                            ? <data value={items.reduce((sum, item) => sum + Number(item.values?.value ?? 0), 0)}>Σ ${items.reduce((sum, item) => sum + Number(item.values?.value ?? 0), 0).toLocaleString()}</data>
                        : null}
                />
            )}
            <p role="status" aria-live="polite" className="text-sm text-muted">{actionResult}</p>
        </div>
    );
}

const meta = { title: "Patterns/Operations/Shipment investigation", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const StructuredSearch: Story = {
    name: "Structured search and report review",
    render: () => <div className="mx-auto max-w-6xl p-spacing-05"><ShipmentInvestigation /></div>,
    parameters: { docs: copyableDocs(shipmentInvestigationSnippet, compositionNote) },
};
