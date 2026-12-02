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
