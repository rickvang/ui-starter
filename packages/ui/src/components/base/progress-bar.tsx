import type { ProgressHTMLAttributes } from "react";
import { cx } from "../../utils/cx";

export type ProgressBarProps = Omit<ProgressHTMLAttributes<HTMLProgressElement>, "aria-label" | "children" | "max" | "value"> & {
    /** Visible and accessible name for this progress indicator. */
    label: string;
    /** Omit the value to expose native indeterminate progress. */
    value?: number;
    max?: number;
};

/** A native progress indicator. Omitting `value` communicates that progress is indeterminate. */
export function ProgressBar({ label, value, max = 100, className, ...props }: ProgressBarProps) {
    return (
        <div className="flex w-full flex-col gap-spacing-02">
            <span className="text-sm font-medium text-ink">{label}</span>
            <progress
                aria-label={label}
                className={cx(
                    "h-spacing-03 w-full appearance-none overflow-hidden rounded-full bg-selected text-accent [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-selected [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent",
                    className,
                )}
                max={max}
                value={value}
                {...props}
            />
        </div>
    );
}
