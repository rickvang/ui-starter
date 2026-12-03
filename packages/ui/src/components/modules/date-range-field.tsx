import { useId, type ReactNode } from "react";
import { TextField } from "../base/text-field";

export interface DateRange {
    start: string;
    end: string;
}

export interface DateRangeFieldProps {
    label: string;
    value: DateRange;
    onChange: (value: DateRange) => void;
    min?: string;
    max?: string;
    startLabel?: string;
    endLabel?: string;
    required?: boolean;
    disabled?: boolean;
    hint?: ReactNode;
    startName?: string;
    endName?: string;
}

/** The two values are local calendar dates from native date inputs, never instants. */
export function DateRangeField({
    label, value, onChange, min, max, startLabel = "Start date", endLabel = "End date",
    required, disabled, hint, startName, endName,
}: DateRangeFieldProps) {
    const hintId = useId();
    // Numeric date parts retain ordering even when the HTML date has more than four year digits.
    const key = (date: string) => Number(date.replaceAll("-", ""));
    const reversed = Boolean(value.start && value.end && key(value.end) < key(value.start));
    const earliestEnd = value.start && (!min || key(value.start) > key(min)) ? value.start : min;
    return (
        <fieldset disabled={disabled} aria-describedby={hint ? hintId : undefined} className="min-w-0 space-y-spacing-03">
            <legend className="text-sm font-semibold text-ink">{label}</legend>
            {hint && <p id={hintId} className="text-sm text-muted">{hint}</p>}
            <div className="grid min-w-0 gap-spacing-04 sm:grid-cols-2">
                <TextField type="date" name={startName} label={startLabel} required={required} min={min} max={max}
                    value={value.start} onChange={(event) => onChange({ ...value, start: event.currentTarget.value })} />
                <TextField type="date" name={endName} label={endLabel} required={required} min={earliestEnd} max={max}
                    error={reversed ? "Choose an end date on or after the start date." : undefined}
                    value={value.end} onChange={(event) => onChange({ ...value, end: event.currentTarget.value })} />
            </div>
        </fieldset>
    );
}
