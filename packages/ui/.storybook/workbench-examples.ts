export const dockLabelLayoutSnippet = `import { useState } from "react";
import { Button, Select, Slider } from "@ui-starter/ui";

type Layer = { id: string; name: string; x: number; y: number };
const original: Layer[] = [
    { id: "aisle", name: "Aisle 4", x: 24, y: 18 },
    { id: "dock", name: "Dock B", x: 108, y: 78 },
];

export function DockLabelLayout() {
    const [layers, setLayers] = useState(original);
    const [selectedId, setSelectedId] = useState("aisle");
    const [zoom, setZoom] = useState(1);
    const selected = layers.find(layer => layer.id === selectedId)!;
    function position(axis: "x" | "y", value: number) {
        setLayers(previous => previous.map(layer => layer.id === selectedId ? { ...layer, [axis]: value } : layer));
    }
    return <main className="mx-auto max-w-3xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Dock label layout</h1>
        <Select label="Selected layer" value={selectedId} onChange={event => setSelectedId(event.currentTarget.value)}
            options={layers.map(layer => ({ value: layer.id, label: layer.name }))} />
        <Select label="Artboard zoom" value={String(zoom)} onChange={event => setZoom(Number(event.currentTarget.value))}
            options={[{ value: "1", label: "100%" }, { value: "1.5", label: "150%" }]} />
        <div role="region" aria-label="Dock label artboard" tabIndex={0} className="max-w-full overflow-auto rounded-md border border-line bg-canvas p-spacing-03 focus-visible:focus-ring">
            <div style={{ width: 240 * zoom, height: 132 * zoom }}>
                <div className="relative origin-top-left bg-surface" style={{ width: 240, height: 132, transform: "scale(" + zoom + ")" }}>
                    {layers.map(layer => <button key={layer.id} type="button" aria-pressed={layer.id === selectedId}
                        onClick={() => setSelectedId(layer.id)} style={{ left: layer.x, top: layer.y }}
                        className="absolute rounded-sm border border-line bg-surface px-spacing-02 text-sm text-ink aria-pressed:border-accent focus-visible:focus-ring">{layer.name}</button>)}
                </div>
            </div>
        </div>
        <fieldset className="grid gap-spacing-03 rounded-md border border-line p-spacing-03">
            <legend>{selected.name} position</legend>
            <Slider label="Horizontal position" min={0} max={168} step={1} value={selected.x} onChange={event => position("x", Number(event.currentTarget.value))} />
            <Slider label="Vertical position" min={0} max={100} step={1} value={selected.y} onChange={event => position("y", Number(event.currentTarget.value))} />
            <output>{selected.x} px from left, {selected.y} px from top</output>
        </fieldset>
        <Button variant="secondary" onClick={() => setLayers(original)}>Reset layout</Button>
    </main>;
}`;

export const configurationReviewSnippet = `import { useState } from "react";
import { Splitter, Tree, type TreeNode } from "@ui-starter/ui";
import { MarkdownNote } from "@ui-starter/ui/rich-content";

const files = [
    { id: "labels", name: "labels.json", code: '{"dock": "B", "aisle": 4}', lines: 1 },
    { id: "theme", name: "theme.json", code: '{"surface": "canvas", "ready": true}', lines: 1 },
];
const folders: TreeNode[] = [{ id: "config", label: "config", children: files.map(file => ({ id: file.id, label: file.name })) }];

export function ConfigurationReview() {
    const [file, setFile] = useState(files[0]);
    const navigator = <Tree label="Configuration files" nodes={folders} defaultExpandedIds={["config"]} value={file.id}
        onValueChange={id => { const match = files.find(item => item.id === id); if (match) setFile(match); }} />;
    const source = <MarkdownNote label={"Source of " + file.name} source={["~~~json", file.code, "~~~"].join("\\n")} />;
    return <main className="mx-auto max-w-4xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Review configuration</h1>
        <div className="hidden sm:block"><Splitter resize={{ label: "File navigator width", defaultValue: 33 }} start={navigator} end={source} /></div>
        <div className="grid gap-spacing-03 sm:hidden">{navigator}{source}</div>
        <details><summary className="w-fit cursor-pointer focus-visible:focus-ring">File inspector</summary>
            <p>{file.name} · {file.lines} line · JSON</p></details>
        <details><summary className="w-fit cursor-pointer focus-visible:focus-ring">Review log</summary>
            <p>The local fixture is read-only. Both configuration files are available for inspection.</p></details>
    </main>;
}`;

export const incidentTriageSnippet = `import { useState } from "react";
import { Badge, BottomSheet, Button, RadioGroup, Splitter, Table, TextField, type TableItem } from "@ui-starter/ui";

const incidents: TableItem[] = [
    { id: "cold", name: "Cold chain delay", status: "Open", statusVariant: "danger", group: "Open", values: { owner: "North dispatch" } },
    { id: "scan", name: "Missing intake scan", status: "Open", statusVariant: "warning", group: "Open", values: { owner: "South dispatch" } },
    { id: "route", name: "Route restored", status: "Resolved", statusVariant: "success", group: "Resolved", values: { owner: "North dispatch" } },
];

export function IncidentTriage() {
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
}`;
