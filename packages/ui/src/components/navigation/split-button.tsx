import { Button } from "../base/button";
import { ActionMenu, type ActionMenuItem } from "./action-menu";

export interface SplitButtonProps {
    label: string;
    onAction: () => void;
    menuLabel: string;
    items: readonly ActionMenuItem[];
    primaryDisabled?: boolean;
}

/** A primary action and an independent menu of alternatives share one visual group. */
export function SplitButton({ label, onAction, menuLabel, items, primaryDisabled }: SplitButtonProps) {
    return (
        <div role="group" aria-label={label} className="inline-flex max-w-full items-center">
            <Button className="rounded-s-full rounded-e-none" onClick={onAction} disabled={primaryDisabled}>{label}</Button>
            <ActionMenu label={menuLabel} items={items} align="end"
                triggerClassName="rounded-s-none rounded-e-full" />
        </div>
    );
}
