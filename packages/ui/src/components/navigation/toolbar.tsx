import { useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";
import { ActionMenu } from "./action-menu";
import { useMeasuredOverflow } from "./use-measured-overflow";

export type ToolbarAction = {
    id: string;
    label: string;
    disabled?: boolean;
    onSelect: () => void;
};

export type ToolbarProps = {
    label: string;
    actions: readonly ToolbarAction[];
    overflowLabel?: string;
    className?: string;
};

const overflowId: null = null;

export function Toolbar({ label, actions, overflowLabel = "More actions", className }: ToolbarProps) {
    const toolbarRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const measureOverflowRef = useRef<HTMLButtonElement>(null);
    const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
    const lastFocusedId = useRef<string | null | undefined>(undefined);
    const toolbarHadFocus = useRef(false);
    const [activeId, setActiveId] = useState<string | null>(actions.find((action) => !action.disabled)?.id ?? overflowId);
    const visibleIndexes = useMeasuredOverflow({ containerRef: toolbarRef, itemsRef: measureRef, overflowRef: measureOverflowRef, itemCount: actions.length });
    const visible = new Set(visibleIndexes);
    const visibleActions = actions.filter((_, index) => visible.has(index));
    const hiddenActions = actions.filter((_, index) => !visible.has(index));

    useLayoutEffect(() => {
        function onDocumentPointerDown(event: PointerEvent) {
            if (event.target instanceof Node && !toolbarRef.current?.contains(event.target)) toolbarHadFocus.current = false;
        }
        function onWindowBlur() {
            toolbarHadFocus.current = false;
        }
        document.addEventListener("pointerdown", onDocumentPointerDown);
        window.addEventListener("blur", onWindowBlur);
        return () => {
            document.removeEventListener("pointerdown", onDocumentPointerDown);
            window.removeEventListener("blur", onWindowBlur);
        };
    }, []);

    useLayoutEffect(() => {
        const activeIndex = actions.findIndex((action) => action.id === activeId);
        const hasOverflow = hiddenActions.length > 0;
        const activeIsUnavailable = activeId !== overflowId && (activeIndex < 0 || actions[activeIndex].disabled || !visible.has(activeIndex));
        const activeIsHidden = activeIndex >= 0 && !visible.has(activeIndex);
        const overflowUnavailable = activeId === overflowId && !hasOverflow;
        if (!activeIsUnavailable && !overflowUnavailable) return;

        const nextId = activeIsHidden && hasOverflow
            ? overflowId
            : visibleActions.find((action) => !action.disabled)?.id ?? (hasOverflow ? overflowId : undefined);
        setActiveId(nextId ?? overflowId);

        if (toolbarHadFocus.current && lastFocusedId.current === activeId) {
            const target = nextId === overflowId
                ? toolbarRef.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')
                : nextId !== undefined ? buttonRefs.current.get(nextId) : undefined;
            target?.focus();
        }
    }, [actions, activeId, hiddenActions.length, visibleIndexes]);

    function focus(id: string | null | undefined) {
        if (id === undefined) return;
        setActiveId(id);
        lastFocusedId.current = id;
        if (id === overflowId) toolbarRef.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.focus();
        else buttonRefs.current.get(id)?.focus();
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.defaultPrevented) return;
        const target = event.target as HTMLElement;
        const currentId = target.closest<HTMLButtonElement>("button[data-toolbar-action]")?.dataset.toolbarAction
            ?? (target.closest('button[aria-haspopup="menu"]') ? overflowId : undefined);
        if (currentId === undefined) return;

        const items = [
            ...visibleActions.filter((action) => !action.disabled).map((action) => action.id),
            ...(hiddenActions.length ? [overflowId] : []),
        ];
        const currentIndex = items.indexOf(currentId);
        if (currentIndex < 0) return;

        if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            focus(event.key === "Home" ? items[0] : items.at(-1));
            return;
        }
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const rtl = getComputedStyle(toolbarRef.current ?? event.currentTarget).direction === "rtl";
        const direction = (event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
        focus(items[(currentIndex + direction + items.length) % items.length]);
    }

    return (
        <div
            ref={toolbarRef}
            role="toolbar"
            aria-label={label}
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            onFocusCapture={() => { toolbarHadFocus.current = true; }}
            onBlurCapture={(event) => {
                if (event.relatedTarget instanceof Node && !toolbarRef.current?.contains(event.relatedTarget)) toolbarHadFocus.current = false;
            }}
            className={cx("relative flex w-full min-w-0 items-center gap-spacing-02", className)}
        >
            {visibleActions.map((action) => (
                <Button
                    key={action.id}
                    ref={(element) => { if (element) buttonRefs.current.set(action.id, element); else buttonRefs.current.delete(action.id); }}
                    data-toolbar-action={action.id}
                    variant="secondary"
                    size="dense"
                    disabled={action.disabled}
                    tabIndex={activeId === action.id && !action.disabled ? 0 : -1}
                    onFocus={() => { setActiveId(action.id); lastFocusedId.current = action.id; }}
                    onClick={action.onSelect}
                >
                    {action.label}
                </Button>
            ))}
            {hiddenActions.length ? (
                <ActionMenu
                    label={overflowLabel}
                    items={hiddenActions.map((action) => ({ id: action.id, label: action.label, disabled: action.disabled, kind: "action" as const, onSelect: action.onSelect }))}
                    triggerTabIndex={activeId === overflowId ? 0 : -1}
                    onTriggerFocus={() => { setActiveId(overflowId); lastFocusedId.current = overflowId; }}
                    triggerClassName="!h-spacing-06 !px-spacing-03 !text-xs whitespace-nowrap"
                    align="end"
                />
            ) : null}
            <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 flex h-0 w-max gap-spacing-02 overflow-hidden whitespace-nowrap">
                {actions.map((action) => <Button key={action.id} variant="secondary" size="dense" tabIndex={-1} disabled={action.disabled}>{action.label}</Button>)}
            </div>
            <button ref={measureOverflowRef} aria-hidden="true" tabIndex={-1} className="pointer-events-none invisible absolute left-0 top-0 h-spacing-06 whitespace-nowrap rounded-md border bg-surface px-spacing-03 text-xs font-medium text-ink">{overflowLabel}</button>
        </div>
    );
}
