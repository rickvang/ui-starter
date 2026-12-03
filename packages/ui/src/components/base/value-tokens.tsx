import { Button } from "./button";
import { cx } from "../../utils/cx";

export type ValueTokenItem = { value: string; label: string };
export type ValueTokensProps = {
    label: string;
    items: readonly ValueTokenItem[];
    onRemove: (value: string) => void;
    className?: string;
    disabled?: boolean;
};

export function ValueTokens({ label, items, onRemove, className, disabled }: ValueTokensProps) {
    if (items.length === 0) return null;
    return (
        <div role="group" aria-label={label} className={cx("flex flex-wrap gap-spacing-02", className)}>
            {items.map((item) => (
                <span key={item.value} className="inline-flex items-center gap-spacing-01 rounded-full border border-line bg-canvas py-spacing-01 pl-spacing-03 pr-spacing-01 text-sm text-ink">
                    {item.label}
                    <Button
                        variant="ghost"
                        size="dense"
                        disabled={disabled}
                        aria-label={`Remove ${item.label}`}
                        className="min-w-control-dense rounded-full p-0"
                        onClick={() => onRemove(item.value)}
                    >
                        <span aria-hidden="true">×</span>
                    </Button>
                </span>
            ))}
        </div>
    );
}
