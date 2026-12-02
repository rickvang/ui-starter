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

export const carrierOfferComparisonSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Badge, Button, Checkbox, Select } from "@ui-starter/ui";

const carriers = [
  { id: "northstar", name: "Northstar Parcel" },
  { id: "beacon", name: "Beacon Freight" },
  { id: "cedar", name: "Cedar Relay" },
];
type Criterion = { id: string; group: string; label: string; direction: "lower" | "higher"; values: Record<string, number | null> };
const criteria: Criterion[] = [
  { id: "price", group: "Price", label: "Quoted total", direction: "lower", values: { northstar: 228, beacon: 228, cedar: null } },
  { id: "transit", group: "Transit", label: "Delivery estimate", direction: "lower", values: { northstar: 2, beacon: 2, cedar: 3 } },
  { id: "coverage", group: "Coverage", label: "Declared-value coverage", direction: "higher", values: { northstar: 50000, beacon: 75000, cedar: null } },
];

export function CarrierOffers() {
  const [selected, setSelected] = useState(["northstar", "beacon"]);
  const [candidate, setCandidate] = useState("");
  const [showBest, setShowBest] = useState(true);
  const visible = selected.flatMap(id => carriers.filter(carrier => carrier.id === id));
  const available = carriers.filter(carrier => !selected.includes(carrier.id));
  const groups = [...new Set(criteria.map(row => row.group))];
  const options = (group: string) => criteria.filter(row => row.group === group);
  const labelValue = (id: string, value: number) => id === "price" || id === "coverage" ? "$" + value.toLocaleString() : value + " days";

  return <section aria-label="Carrier offer comparison">
    <h1>Compare carrier offers · Seattle to Denver</h1>
    <Select label="Add carrier" value={candidate} onChange={event => setCandidate(event.currentTarget.value)}
      options={[{value: "", label: "Choose a carrier"}, ...available.map(carrier => ({value: carrier.id, label: carrier.name}))]} />
    <Button disabled={!candidate} onClick={() => { setSelected(current => [...current, candidate]); setCandidate(""); }}>Add carrier</Button>
    <Button disabled={selected.length < 2} onClick={() => setSelected(current => [...current].reverse())}>Swap carrier order</Button>
    <Checkbox label="Mark best in each row" checked={showBest} onChange={event => setShowBest(event.currentTarget.checked)} />
    <div role="region" className="overflow-x-auto" tabIndex={0} aria-label="Scrollable carrier comparison">
      <table className="min-w-[42rem] border-collapse text-left">
        <caption className="sr-only">Criteria are rows and carriers are columns; missing quotes are not ranked.</caption>
        <thead><tr><th scope="col" className="sticky left-0 bg-surface">Offer criteria</th>{visible.map(carrier => <th key={carrier.id} scope="col" data-carrier={carrier.id}>{carrier.name}</th>)}</tr></thead>
        {groups.map(group => <tbody key={group}>
          <tr><th scope="rowgroup" colSpan={visible.length + 1}>{group}</th></tr>
          {options(group).map(row => {
            const values = visible.map(carrier => row.values[carrier.id]).filter((value): value is number => value !== null);
            const best = values.length ? (row.direction === "lower" ? Math.min(...values) : Math.max(...values)) : null;
            const tied = values.filter(value => value === best).length > 1;
            return <tr key={row.id}><th scope="row" className="sticky left-0 bg-surface">{row.label}</th>{visible.map(carrier => {
              const value = row.values[carrier.id];
              return <td key={carrier.id}>{value === null ? "Not quoted" : <>{labelValue(row.id, value)}{showBest && value === best && <Badge variant="success">Best{tied ? " · tie" : ""}</Badge>}</>}</td>;
            })}</tr>;
          })}
        </tbody>)}
      </table>
    </div>
  </section>;
}`;

export const dispatchHealthSnippet = `import { useState } from "react";
import { Banner, ComparisonBars, ProgressBar, Select, Table, type TableItem } from "@ui-starter/ui";

const shipments = [
    { id: "N-41", hub: "North", stage: "Delivered", cohort: "2024-02-03", age: "0-1" },
    { id: "N-42", hub: "North", stage: "Held", cohort: "2024-02-03", age: "2-3" },
    { id: "S-81", hub: "South", stage: "Delivered", cohort: "2024-02-10", age: "0-1" },
    { id: "S-82", hub: "South", stage: "In transit", cohort: "2024-02-10", age: "2-3" },
    { id: "S-83", hub: "South", stage: "Held", cohort: "2024-02-10", age: "4+" },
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
    const cohorts = ["2024-02-03", "2024-02-10"];
    const ageBands = [{ id: "0-1", label: "0–1 days" }, { id: "2-3", label: "2–3 days" }, { id: "4+", label: "4+ days" }];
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
        <section aria-labelledby="cohort-title">
            <h2 id="cohort-title">Shipment age by booking cohort</h2>
            <p>Each cell is shipments in that age band out of all bookings in that cohort. Counts and denominators stay visible without color.</p>
            <div role="region" className="overflow-x-auto" tabIndex={0} aria-label="Scrollable age and cohort matrix">
                <table className="min-w-[34rem] border-collapse text-left">
                    <caption className="sr-only">Shipment age bands by booking cohort, showing counts out of each filtered cohort total.</caption>
                    <thead><tr><th scope="col" className="sticky left-0 bg-surface">Age since booking</th>{cohorts.map(cohort => <th key={cohort} scope="col">Booked {cohort} · {rows.filter(row => row.cohort === cohort).length} total</th>)}</tr></thead>
                    <tbody>{ageBands.map(band => <tr key={band.id}><th scope="row" className="sticky left-0 bg-surface">{band.label}</th>{cohorts.map(cohort => {
                        const total = rows.filter(row => row.cohort === cohort).length;
                        const count = rows.filter(row => row.cohort === cohort && row.age === band.id).length;
                        return <td key={cohort} data-cohort-cell={cohort + ":" + band.id}>{total ? count + " of " + total + " (" + Math.round(count / total * 100) + "%)" : "No bookings"}</td>;
                    })}</tr>)}</tbody>
                </table>
            </div>
        </section>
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
