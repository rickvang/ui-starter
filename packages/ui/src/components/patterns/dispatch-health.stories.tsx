import type { Meta, StoryObj } from "@storybook/react-vite";
import { dispatchHealthSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { useState } from "react";
import { Banner, ComparisonBars, ProgressBar, Select, Table, type TableItem } from "@ui-starter/ui";

const shipments = [
    { id: "N-41", hub: "North", stage: "Delivered", cohort: "2024-02-03", age: "0-1" },
    { id: "N-42", hub: "North", stage: "Held", cohort: "2024-02-03", age: "2-3" },
    { id: "S-81", hub: "South", stage: "Delivered", cohort: "2024-02-10", age: "0-1" },
    { id: "S-82", hub: "South", stage: "In transit", cohort: "2024-02-10", age: "2-3" },
    { id: "S-83", hub: "South", stage: "Held", cohort: "2024-02-10", age: "4+" },
];

const cohorts = [
    { id: "2024-02-03", label: "Booked Feb 3", total: 2 },
    { id: "2024-02-10", label: "Booked Feb 10", total: 3 },
];
const ageBands = [
    { id: "0-1", label: "0–1 days" },
    { id: "2-3", label: "2–3 days" },
    { id: "4+", label: "4+ days" },
];

function DispatchHealth() {
    const [hub, setHub] = useState("all");
    const rows = shipments.filter(row => hub === "all" || row.hub === hub);
    const held = rows.filter(row => row.stage === "Held");
    const delivered = rows.filter(row => row.stage === "Delivered").length;
    const dispatched = rows.filter(row => row.stage !== "Held").length;
    const tableRows: TableItem[] = held.map(row => ({
        id: row.id, name: row.id, status: row.stage, statusVariant: "warning", group: row.hub,
        values: { hub: row.hub },
    }));
    const cohortTotals = cohorts.map(cohort => ({
        ...cohort,
        total: rows.filter(row => row.cohort === cohort.id).length,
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
        <section aria-labelledby="cohort-matrix-title" className="space-y-spacing-02">
            <div>
                <h2 id="cohort-matrix-title" className="text-lg font-semibold">Shipment age by booking cohort</h2>
                <p className="text-sm text-muted">Each cell shows shipments in that age band out of all bookings in the cohort. Counts and denominators remain visible without color.</p>
            </div>
            <div role="region" className="overflow-x-auto rounded-md border border-line" tabIndex={0} aria-label="Scrollable age and cohort matrix">
                <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                    <caption className="sr-only">Shipment age bands by booking cohort, showing count out of each filtered cohort total.</caption>
                    <thead className="bg-canvas">
                        <tr>
                            <th scope="col" className="sticky left-0 z-10 min-w-32 border-b border-line bg-canvas px-spacing-03 py-spacing-02">Age since booking</th>
                            {cohortTotals.map(cohort => <th key={cohort.id} scope="col" data-cohort={cohort.id} className="min-w-36 border-b border-line px-spacing-03 py-spacing-02">{cohort.label}<span className="block text-xs font-normal text-muted">{cohort.total} booked</span></th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {ageBands.map(band => <tr key={band.id}>
                            <th scope="row" className="sticky left-0 z-10 border-b border-line bg-surface px-spacing-03 py-spacing-02 font-medium">{band.label}</th>
                            {cohortTotals.map(cohort => {
                                const count = rows.filter(row => row.cohort === cohort.id && row.age === band.id).length;
                                const share = cohort.total ? Math.round(count / cohort.total * 100) : 0;
                                return <td key={cohort.id} data-cohort-cell={`${cohort.id}:${band.id}`} className="border-b border-line px-spacing-03 py-spacing-02">
                                    {cohort.total ? `${count} of ${cohort.total} (${share}%)` : "No bookings"}
                                </td>;
                            })}
                        </tr>)}
                    </tbody>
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
}

const meta = { title: "Patterns/Dispatch health", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const CohortReview: StoryObj<typeof meta> = { parameters: { docs: copyableDocs(dispatchHealthSnippet, compositionNote) }, render: () => <DispatchHealth /> };
