import { cx } from "../../utils/cx";

export type FilterChipProps = {
    label: string;
    selected: boolean;
    onSelectedChange: (selected: boolean) => void;
    disabled?: boolean;
    className?: string;
};

export function FilterChip({ label, selected, onSelectedChange, disabled, className }: FilterChipProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onSelectedChange(!selected)}
            className={cx(
                "inline-flex h-spacing-06 items-center rounded-full border px-spacing-03 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-spacing-01 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
                selected ? "border-accent bg-accent-subtle text-accent" : "border-line bg-surface text-ink hover:bg-canvas",
                className,
            )}
        >
            {label}
        </button>
    );
}
