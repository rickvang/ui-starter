import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ComparisonBars, RadioGroup, type ComparisonRow } from "@ui-starter/ui";
import { shipmentComparisonSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
const meta = { title: "Patterns/Compare shipment backlog", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;

const periods: Record<string, ComparisonRow[]> = {
    week: [{ id: "late", label: "Delayed", values: [-3, 2] }, { id: "waiting", label: "Waiting for collection", values: [0, null] }],
    month: [{ id: "late", label: "Delayed", values: [1, -4] }, { id: "waiting", label: "Waiting for collection", values: [4, 0] }],
};
function CompareBacklog() {
    const [period, setPeriod] = useState("week");
    return <main className="mx-auto max-w-2xl space-y-spacing-06 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Shipment backlog</h1>
        <RadioGroup label="Comparison window" value={period} onValueChange={setPeriod} appearance="segmented"
            options={[{ value: "week", label: "This week" }, { value: "month", label: "This month" }]} />
        <ComparisonBars title="Change in open shipments" series={["North", "South"]} rows={periods[period]} />
    </main>;
}
export const ReportingWindows: StoryObj<typeof meta> = { parameters: { docs: copyableDocs(shipmentComparisonSnippet, compositionNote) }, render: () => <CompareBacklog /> };
