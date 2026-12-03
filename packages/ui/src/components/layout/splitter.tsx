import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "../../utils/cx";

export interface PaneResizeOptions {
    label: string;
    /** Percentage of the available pane space, excluding the handle. */
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    onValueChange?: (value: number) => void;
}

export type SplitterProps = {
    start: ReactNode;
    end: ReactNode;
    className?: string;
    resize?: PaneResizeOptions;
};

const frame = "w-full overflow-hidden rounded-md border border-line bg-surface";
const pane = "min-w-0 break-words p-spacing-04 text-sm text-ink";

function bounded(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value));
}

function AdjustableSplitter({ start, end, className, resize }: SplitterProps & { resize: PaneResizeOptions }) {
    const paneId = useId();
    const [localValue, setLocalValue] = useState(resize.defaultValue ?? 50);
    const min = bounded(resize.min ?? 15, 0, 100);
    const max = bounded(resize.max ?? 85, min, 100);
    const value = bounded(resize.value ?? localValue, min, max);
    const drag = useRef<{ x: number; value: number } | null>(null);

    function change(next: number) {
        const clamped = bounded(Math.round(next), min, max);
        if (clamped === value) return;
        if (resize.value === undefined) setLocalValue(clamped);
        resize.onValueChange?.(clamped);
    }

    function move(event: PointerEvent<HTMLDivElement>) {
        const handle = event.currentTarget;
        if (!drag.current || !handle.hasPointerCapture(event.pointerId)) return;
        const space = (handle.parentElement?.clientWidth ?? 0) - handle.offsetWidth;
        if (space <= 0) return;
        const direction = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
        change(drag.current.value + (event.clientX - drag.current.x) * direction * 100 / space);
    }

    function key(event: KeyboardEvent<HTMLDivElement>) {
        const step = getComputedStyle(event.currentTarget).direction === "rtl" ? -5 : 5;
        switch (event.key) {
            case "ArrowLeft": change(value - step); break;
            case "ArrowRight": change(value + step); break;
            case "Home": change(min); break;
            case "End": change(max); break;
            default: return;
        }
        event.preventDefault();
    }

    return (
        <div className={cx(frame, "grid", className)}
            style={{ gridTemplateColumns: `minmax(0, ${value}fr) 1.5rem minmax(0, ${100 - value}fr)` }}>
            <div className={pane} id={paneId}>{start}</div>
            <div
                role="separator" tabIndex={0} aria-orientation="vertical"
                aria-label={resize.label} aria-controls={paneId}
                aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={value + "%"}
                className="focus-visible:focus-ring relative min-h-11 cursor-col-resize touch-none select-none justify-self-stretch after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-line hover:after:bg-accent"
                onKeyDown={key}
                onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0) return;
                    event.currentTarget.focus();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    drag.current = { x: event.clientX, value };
                }}
                onPointerMove={move}
                onLostPointerCapture={() => { drag.current = null; }}
            />
            <div className={pane}>{end}</div>
        </div>
    );
}

export function Splitter({ start, end, className, resize }: SplitterProps) {
    if (resize) return <AdjustableSplitter start={start} end={end} className={className} resize={resize} />;
    return (
        <div className={cx("flex", frame, className)}>
            <div className="min-w-0 flex-1 p-spacing-04 text-sm text-ink">{start}</div>
            <div className="w-px bg-line" />
            <div className="min-w-0 flex-1 p-spacing-04 text-sm text-ink">{end}</div>
        </div>
    );
}
