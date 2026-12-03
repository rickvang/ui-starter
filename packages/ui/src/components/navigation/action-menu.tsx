import { useEffect, useId, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";

type ActionMenuItemBase = {
    id: string;
    label: string;
    disabled?: boolean;
};

export type ActionMenuItem =
    | (ActionMenuItemBase & { kind: "action"; onSelect: () => void })
    | (ActionMenuItemBase & { kind: "checkable"; checked: boolean; onCheckedChange: (checked: boolean) => void });

export type ActionMenuProps = {
    label: string;
    items: readonly ActionMenuItem[];
    className?: string;
    triggerClassName?: string;
    triggerTabIndex?: number;
    onTriggerFocus?: () => void;
    align?: "start" | "end";
};

function enabledIndex(items: readonly ActionMenuItem[], from: number, direction: 1 | -1): number | undefined {
    for (let offset = 1; offset <= items.length; offset += 1) {
        const index = (from + direction * offset + items.length) % items.length;
        if (!items[index].disabled) return index;
    }
    return undefined;
}

export function ActionMenu({ label, items, className, triggerClassName, triggerTabIndex, onTriggerFocus, align = "start" }: ActionMenuProps) {
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const menuId = useId();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

    function focusItem(index: number | undefined) {
        if (index === undefined) {
            menuRef.current?.focus();
            return;
        }
        setActiveIndex(index);
        itemRefs.current[index]?.focus();
    }

    function close(restoreFocus: boolean) {
        setOpen(false);
        if (restoreFocus && triggerRef.current?.isConnected && !triggerRef.current.disabled) triggerRef.current.focus();
    }

    function openAt(index: number) {
        const boundedIndex = items.length ? Math.max(0, Math.min(index, items.length - 1)) : -1;
        const focusIndex = items[boundedIndex] && !items[boundedIndex].disabled
            ? boundedIndex
            : enabledIndex(items, boundedIndex, boundedIndex === 0 ? 1 : -1);
        setActiveIndex(focusIndex ?? -1);
        setOpen(true);
    }

    useEffect(() => {
        if (!open) return;
        const firstEnabled = items.findIndex((item) => !item.disabled);
        if (firstEnabled < 0) menuRef.current?.focus();
        else if (items[activeIndex] && !items[activeIndex].disabled) itemRefs.current[activeIndex]?.focus();
        else itemRefs.current[firstEnabled]?.focus();

        function dismissOutside(event: PointerEvent) {
            const target = event.target;
            if (!(target instanceof Node)) return;
            if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
            close(false);
        }

        document.addEventListener("pointerdown", dismissOutside);
        return () => document.removeEventListener("pointerdown", dismissOutside);
    }, [open]);

    function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.key === "Escape") {
            event.preventDefault();
            close(true);
            return;
        }
        if (event.key === "Tab") {
            close(true);
            return;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            focusItem(enabledIndex(items, activeIndex, event.key === "ArrowDown" ? 1 : -1));
            return;
        }
        if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            const direction = event.key === "Home" ? 1 : -1;
            const start = event.key === "Home" ? -1 : 0;
            focusItem(enabledIndex(items, start, direction));
        }
    }

    return (
        <div className={cx("relative inline-flex", className)}>
            <Button
                ref={triggerRef}
                variant="secondary"
                className={triggerClassName}
                tabIndex={triggerTabIndex}
                onFocus={onTriggerFocus}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => (open ? close(true) : openAt(0))}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                        event.preventDefault();
                        openAt(0);
                    } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        openAt(items.length - 1);
                    }
                }}
            >
                {label}
            </Button>
            {open ? (
                <div
                    ref={menuRef}
                    id={menuId}
                    role="menu"
                    aria-label={label}
                    aria-orientation="vertical"
                    tabIndex={-1}
                    onKeyDown={onMenuKeyDown}
                    className={cx(
                        "absolute top-full z-30 mt-spacing-02 flex max-h-80 min-w-48 flex-col overflow-y-auto rounded-md border border-line bg-surface p-spacing-02 shadow-lg focus-visible:focus-ring",
                        align === "end" ? "right-0" : "left-0",
                    )}
                >
                    {items.length ? items.map((item, index) => {
                        const checkable = item.kind === "checkable";
                        return (
                            <button
                                key={item.id}
                                ref={(element) => { itemRefs.current[index] = element; }}
                                type="button"
                                role={checkable ? "menuitemcheckbox" : "menuitem"}
                                aria-checked={checkable ? item.checked : undefined}
                                aria-disabled={item.disabled || undefined}
                                disabled={item.disabled}
                                tabIndex={index === activeIndex && !item.disabled ? 0 : -1}
                                className="flex min-h-spacing-08 w-full items-center gap-spacing-03 rounded-sm px-spacing-03 text-left text-sm text-ink hover:bg-canvas focus-visible:bg-canvas focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50"
                                onFocus={() => setActiveIndex(index)}
                                onClick={() => {
                                    if (item.disabled) return;
                                    if (item.kind === "checkable") item.onCheckedChange(!item.checked);
                                    else {
                                        item.onSelect();
                                        close(true);
                                    }
                                }}
                            >
                                {checkable ? <span aria-hidden="true" className="inline-block w-spacing-04">{item.checked ? "✓" : ""}</span> : null}
                                {item.label}
                            </button>
                        );
                    }) : <p className="px-spacing-03 py-spacing-02 text-sm text-muted">No actions available.</p>}
                </div>
            ) : null}
        </div>
    );
}
