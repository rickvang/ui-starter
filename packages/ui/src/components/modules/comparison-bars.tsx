import { useId } from "react";

export type ComparisonRow = {
    id: string;
    label: string;
    values: readonly [number | null, number | null];
};

export interface ComparisonBarsProps {
    title: string;
    series: readonly [string, string];
    rows: readonly ComparisonRow[];
    formatValue?: (value: number) => string;
}

function measured(value: number | null): value is number {
    return value !== null && Number.isFinite(value);
}

/** Two labeled measures on a shared signed scale, with the same figures available in a native table. */
export function ComparisonBars({ title, series, rows, formatValue = String }: ComparisonBarsProps) {
    const id = useId();
    let min = 0, max = 0;
    for (const row of rows) {
        for (const value of row.values) {
            if (measured(value)) { min = Math.min(min, value); max = Math.max(max, value); }
        }
    }
    const span = max - min || 1;
    const zero = -min / span * 100;
    const display = (value: number | null) => measured(value) ? formatValue(value) : "Unavailable";
    return <figure aria-labelledby={id} className="min-w-0 space-y-spacing-04 text-ink">
        <figcaption id={id} className="text-lg font-semibold">{title}</figcaption>
        {rows.length === 0 ? <p role="status" className="text-sm text-muted">No data for this period.</p> : <>
            <div aria-hidden="true" className="grid grid-cols-[minmax(4rem,6rem)_minmax(2rem,1fr)_minmax(0,max-content)] gap-x-spacing-03 gap-y-spacing-05">
                {rows.map(row => <div key={row.id} className="col-span-full grid grid-cols-subgrid gap-y-spacing-02">
                    <p className="col-span-full break-words text-sm font-medium">{row.label}</p>
                    {row.values.map((value, i) => <div key={i} className="col-span-full grid grid-cols-subgrid items-center text-xs">
                        <span className="break-words text-muted">{series[i]}</span>
                        <span dir="ltr" className="relative block h-spacing-03 overflow-hidden rounded-sm bg-canvas">
                            <span className="absolute inset-y-0 w-px bg-line" style={{ left: zero + "%" }} />
                            {measured(value) && value !== 0 && <span className={"absolute inset-y-0 " + (i === 0 ? "bg-series-first" : "bg-series-second")}
                                style={{ left: (value < 0 ? (value - min) / span * 100 : zero) + "%", width: Math.abs(value) / span * 100 + "%" }} />}
                        </span>
                        <span className="min-w-0 max-w-28 break-words text-end tabular-nums">{display(value)}</span>
                    </div>)}
                </div>)}
            </div>
            <details className="rounded-md border border-line p-spacing-03">
                <summary className="w-fit cursor-pointer text-sm font-medium focus-visible:focus-ring">View data table</summary>
                <table className="mt-spacing-03 w-full table-fixed text-start text-sm">
                    <caption className="sr-only">{title} data</caption>
                    <thead><tr><th scope="col" className="text-start">Group</th>{series.map((name, i) => <th key={i} scope="col" className="break-words text-end">{name}</th>)}</tr></thead>
                    <tbody>{rows.map(row => <tr key={row.id} className="border-t border-line">
                        <th scope="row" className="break-words py-spacing-02 text-start font-normal">{row.label}</th>
                        {row.values.map((value, i) => <td key={i} className="break-words text-end tabular-nums">{display(value)}</td>)}
                    </tr>)}</tbody>
                </table>
            </details>
        </>}
    </figure>;
}
