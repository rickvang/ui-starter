import { useMemo, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Checkbox, Select } from "@ui-starter/ui";
import { carrierOfferComparisonSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";

type Carrier = { id: string; name: string; subtitle: string };
type Criterion = { id: string; group: string; label: string; values: Record<string, number | null>; direction: "lower" | "higher"; format: (value: number) => string };

const carriers: readonly Carrier[] = [
    { id: "northstar", name: "Northstar Parcel", subtitle: "Seattle · regional" },
    { id: "beacon", name: "Beacon Freight", subtitle: "Denver · national" },
    { id: "cedar", name: "Cedar Relay", subtitle: "Portland · regional" },
];

const criteria: readonly Criterion[] = [
    { id: "price", group: "Price", label: "Quoted total", values: { northstar: 228, beacon: 228, cedar: null }, direction: "lower", format: (value) => `$${value.toLocaleString()}` },
    { id: "transit", group: "Transit", label: "Delivery estimate", values: { northstar: 2, beacon: 2, cedar: 3 }, direction: "lower", format: (value) => `${value} days` },
    { id: "window", group: "Transit", label: "Pickup days per week", values: { northstar: 5, beacon: 4, cedar: 5 }, direction: "higher", format: (value) => `${value} days` },
    { id: "coverage", group: "Coverage", label: "Declared-value coverage", values: { northstar: 50000, beacon: 75000, cedar: null }, direction: "higher", format: (value) => `$${value.toLocaleString()}` },
];

function CarrierOfferComparison() {
    const [selected, setSelected] = useState<string[]>(["northstar", "beacon"]);
    const [candidateToAdd, setCandidateToAdd] = useState("");
    const [showBest, setShowBest] = useState(true);
    const [notice, setNotice] = useState("Compare quoted values before choosing a carrier.");
    const visibleCarriers = selected.flatMap((id) => carriers.filter((carrier) => carrier.id === id));
    const availableCarriers = carriers.filter((carrier) => !selected.includes(carrier.id));

    function addCarrier() {
        if (!candidateToAdd || selected.includes(candidateToAdd) || selected.length >= carriers.length) return;
        setSelected((current) => [...current, candidateToAdd]);
        setCandidateToAdd("");
        setNotice(`${carriers.find((carrier) => carrier.id === candidateToAdd)?.name} added to the comparison.`);
    }

    function swapCarriers() {
        setSelected((current) => [...current].reverse());
        setNotice("Carrier order swapped.");
    }

    function bestValues(criterion: Criterion) {
        const available = visibleCarriers.flatMap((carrier) => {
            const value = criterion.values[carrier.id];
            return value === null || value === undefined ? [] : [{ carrier, value }];
        });
        const values = available.map(({ value }) => value);
        if (!values.length) return new Set<string>();
        const best = criterion.direction === "lower" ? Math.min(...values) : Math.max(...values);
        return new Set(available.filter(({ value }) => value === best).map(({ carrier }) => carrier.id));
    }

    const rows = useMemo(() => {
        const groups: { name: string; criteria: Criterion[] }[] = [];
        for (const criterion of criteria) {
            const group = groups.find((item) => item.name === criterion.group);
            if (group) group.criteria.push(criterion);
            else groups.push({ name: criterion.group, criteria: [criterion] });
        }
        return groups;
    }, []);

    return (
        <section aria-label="Carrier offer comparison" className="mx-auto max-w-5xl space-y-spacing-04 p-spacing-04 text-ink sm:p-spacing-06">
            <header className="space-y-spacing-01">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Route · Seattle to Denver · 24 cartons</p>
                <h1 className="text-display-xs font-semibold">Compare carrier offers</h1>
                <p className="text-sm text-muted">Quoted totals include fuel and pickup. Missing values are marked as not quoted.</p>
            </header>
            <div className="flex flex-wrap items-end gap-spacing-03 rounded-md border border-line bg-surface p-spacing-03">
                <div className="min-w-48 flex-1">
                    <Select label="Add carrier" value={candidateToAdd} onChange={(event) => setCandidateToAdd(event.currentTarget.value)}
                        options={[{ value: "", label: "Choose an available carrier" }, ...availableCarriers.map((carrier) => ({ value: carrier.id, label: carrier.name }))]} />
                </div>
                <Button variant="secondary" disabled={!candidateToAdd || selected.length >= carriers.length} onClick={addCarrier}>Add carrier</Button>
                <Button variant="ghost" disabled={selected.length < 2} onClick={swapCarriers}>Swap carrier order</Button>
                <Checkbox label="Mark best in each row" checked={showBest} onChange={(event) => setShowBest(event.currentTarget.checked)} />
            </div>
            <p role="status" aria-live="polite" className="text-sm text-muted">{notice}</p>
            <div role="region" className="overflow-x-auto rounded-md border border-line" tabIndex={0} aria-label="Scrollable carrier comparison">
                <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                    <caption className="sr-only">Carrier offers for Seattle to Denver. Criteria are rows and carriers are columns.</caption>
                    <thead className="bg-canvas">
                        <tr>
                            <th scope="col" className="sticky left-0 z-20 min-w-48 border-b border-line bg-canvas px-spacing-03 py-spacing-03">Offer criteria</th>
                            {visibleCarriers.map((carrier) => <th key={carrier.id} scope="col" data-carrier={carrier.id} className="min-w-48 border-b border-line px-spacing-03 py-spacing-03 align-top">
                                <span className="block font-semibold">{carrier.name}</span><span className="text-xs font-normal text-muted">{carrier.subtitle}</span>
                            </th>)}
                        </tr>
                    </thead>
                    {rows.map((group) => <tbody key={group.name}>
                        <tr><th colSpan={visibleCarriers.length + 1} scope="rowgroup" className="border-b border-line bg-selected px-spacing-03 py-spacing-02 text-xs font-semibold uppercase tracking-wide">{group.name}</th></tr>
                        {group.criteria.map((criterion) => {
                            const best = bestValues(criterion);
                            const tied = best.size > 1;
                            return <tr key={criterion.id}>
                                <th scope="row" className="sticky left-0 z-10 border-b border-line bg-surface px-spacing-03 py-spacing-03 font-medium">{criterion.label}</th>
                                {visibleCarriers.map((carrier) => {
                                    const value = criterion.values[carrier.id];
                                    const isBest = showBest && value !== null && value !== undefined && best.has(carrier.id);
                                    return <td key={carrier.id} data-criterion={criterion.id} className="border-b border-line px-spacing-03 py-spacing-03">
                                        {value === null || value === undefined ? <span className="text-muted">Not quoted</span> : <span className="inline-flex flex-wrap items-center gap-spacing-02">{criterion.format(value)}{isBest && <Badge variant="success">Best{tied ? " · tie" : ""}</Badge>}</span>}
                                    </td>;
                                })}
                            </tr>;
                        })}
                    </tbody>)}
                </table>
            </div>
            <p className="text-xs text-muted">Best marks compare only quoted values. Equal values share the mark; missing quotes never rank as zero.</p>
        </section>
    );
}

const meta = { title: "Patterns/Operations/Carrier offer comparison", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const CarrierOffers: StoryObj<typeof meta> = {
    name: "Compare carrier offers",
    parameters: { docs: copyableDocs(carrierOfferComparisonSnippet, compositionNote) },
    render: () => <CarrierOfferComparison />,
};
