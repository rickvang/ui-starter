import { catalogSetupSnippet } from "./copyable-snippets";

export const comparisonBarsSnippet = `${catalogSetupSnippet}
import { ComparisonBars } from "@ui-starter/ui";

export function SiteComparison() {
  return <ComparisonBars title="Change in open shipments" series={["North", "South"]} rows={[
    { id: "delayed", label: "Delayed", values: [-3, 2] },
    { id: "waiting", label: "Waiting for collection", values: [0, null] },
  ]} />;
}`;

export const shipmentComparisonSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { ComparisonBars, RadioGroup, type ComparisonRow } from "@ui-starter/ui";

export function CompareBacklog() {
  const [period, setPeriod] = useState("week");
  const rows: ComparisonRow[] = [{ id: "delayed", label: "Delayed", values: period === "week" ? [-3, 2] : [1, -4] }];
  return <section>
    <RadioGroup label="Comparison window" value={period} onValueChange={setPeriod} appearance="segmented"
      options={[{value: "week", label: "This week"},{value: "month", label: "This month"}]} />
    <ComparisonBars title="Change in open shipments" series={["North", "South"]} rows={rows} />
  </section>;
}`;

export const dispatchHealthSnippet = `import { useState } from "react";
import { Banner, ComparisonBars, ProgressBar, Select, Table, type TableItem } from "@ui-starter/ui";

const shipments = [
    { id: "N-41", hub: "North", stage: "Delivered" },
    { id: "N-42", hub: "North", stage: "Held" },
    { id: "S-81", hub: "South", stage: "Delivered" },
    { id: "S-82", hub: "South", stage: "In transit" },
    { id: "S-83", hub: "South", stage: "Held" },
];

export function DispatchHealth() {
    const [hub, setHub] = useState("all");
    const rows = shipments.filter(row => hub === "all" || row.hub === hub);
    const held = rows.filter(row => row.stage === "Held");
    const delivered = rows.filter(row => row.stage === "Delivered").length;
    const dispatched = rows.filter(row => row.stage !== "Held").length;
    const tableRows: TableItem[] = held.map(row => ({
        id: row.id, name: row.id, status: row.stage, statusVariant: "warning", group: row.hub,
        values: { hub: row.hub },
    }));
    return <main className="mx-auto max-w-3xl space-y-spacing-05 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Dispatch health</h1>
        <Select label="Dispatch hub" value={hub} onChange={event => setHub(event.currentTarget.value)}
            options={[{ value: "all", label: "All hubs" }, { value: "North", label: "North" }, { value: "South", label: "South" }]} />
        <dl className="grid grid-cols-3 gap-spacing-03">
            {[["Booked", rows.length], ["Dispatched", dispatched], ["Delivered", delivered]].map(([name, value]) =>
                <div key={name} className="rounded-md border border-line bg-surface p-spacing-03">
                    <dt className="text-sm text-muted">{name}</dt><dd className="text-lg font-semibold">{value}</dd>
                </div>)}
        </dl>
        <ProgressBar label="Delivered shipments" value={delivered} max={rows.length} />
        <p className="text-sm">{delivered} of {rows.length} booked shipments delivered.</p>
        <ComparisonBars title="Shipment stages" series={["Reached stage", "Still waiting"]} rows={[
            { id: "dispatch", label: "Dispatch", values: [dispatched, rows.length - dispatched] },
            { id: "delivery", label: "Delivery", values: [delivered, rows.length - delivered] },
        ]} />
        {held.length > 0 && <Banner title="Shipments on hold"><a className="text-accent underline focus-visible:focus-ring" href="#held-shipments">
            Review {held.length} held {held.length === 1 ? "shipment" : "shipments"}
        </a></Banner>}
        <section aria-labelledby="held-shipments" className="space-y-spacing-03">
            <h2 id="held-shipments" tabIndex={-1} className="text-lg font-semibold focus-visible:focus-ring">Held shipments</h2>
            <Table label="Held shipments by hub" items={tableRows} columns={[
                { id: "name", header: "Shipment", kind: "name" }, { id: "hub", header: "Hub", kind: "text" },
            ]} empty="No shipments on hold." />
        </section>
    </main>;
}`;
