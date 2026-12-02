import type { KeyboardEvent, ReactNode } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { ActionMenu } from "./action-menu";
import { useMeasuredOverflow } from "./use-measured-overflow";

export type TabItem = {
    value: string;
    label: string;
    content: ReactNode;
};

export type TabsProps = {
    items: readonly TabItem[];
    defaultValue?: string;
    label?: string;
    className?: string;
    overflow?: boolean;
    overflowLabel?: string;
    /** Forces the reduced-motion treatment. The OS setting still applies without this. */
    reduceMotion?: boolean;
};

export function Tabs({ items, defaultValue, label = "Sections", className, overflow = false, overflowLabel = "More sections", reduceMotion = false }: TabsProps) {
    const [value, setValue] = useState(defaultValue ?? items[0]?.value);
    const selected = items.find((item) => item.value === value) ?? items[0];
    const selectedIndex = Math.max(0, items.findIndex((item) => item.value === selected?.value));
    const tabsetId = useId();
    const containerRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const measureOverflowRef = useRef<HTMLButtonElement>(null);
    const lastFocused = useRef<string | "more" | undefined>(undefined);
    const focusWithinHeader = useRef(false);
    const placed = useRef(false);
    const [indicator, setIndicator] = useState({ x: 0, width: 0 });
    const [travel, setTravel] = useState(false);
    const visibleIndexes = useMeasuredOverflow({
        containerRef,
        itemsRef: measureRef,
        overflowRef: measureOverflowRef,
        itemCount: items.length,
        pinnedIndex: selectedIndex,
        enabled: overflow,
    });
    const visibleSet = new Set(visibleIndexes);
    const hiddenItems = items.filter((_, index) => !visibleSet.has(index));
    const visibleItems = items.map((item, index) => ({ item, index })).filter(({ index }) => visibleSet.has(index));

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        const currentVisible = visibleItems.findIndex(({ index: visibleIndex }) => visibleIndex === index);
        const last = visibleItems.length - 1;
        if (currentVisible < 0 || last < 0) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        let next: number;
        switch (event.key) {
            case "ArrowLeft": next = (currentVisible + (rtl ? 1 : last)) % visibleItems.length; break;
            case "ArrowRight": next = (currentVisible + (rtl ? last : 1)) % visibleItems.length; break;
            case "Home": next = 0; break;
            case "End": next = last; break;
            default: return;
        }
        event.preventDefault();
        const target = visibleItems[next];
        if (!target) return;
        setValue(target.item.value);
        focusTab(target.item.value);
    }

    function focusTab(tabValue: string) {
        listRef.current?.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(tabValue)}"]`)?.focus();
    }

    function readIndicator() {
        const list = listRef.current;
        const tab = list?.querySelector<HTMLElement>(`[data-value="${CSS.escape(selected?.value ?? "")}"]`);
        if (!list || !tab) {
            return null;
        }
        return { x: tab.offsetLeft, width: tab.offsetWidth };
    }

    useLayoutEffect(() => {
        const next = readIndicator();
        if (!next) {
            return;
        }
        if (!placed.current) {
            setTravel(false);
            setIndicator(next);
            const frame = requestAnimationFrame(() => setTravel(true));
            placed.current = true;
            return () => cancelAnimationFrame(frame);
        }
        setTravel(true);
        setIndicator(next);
    }, [selected?.value]);

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) {
            return;
        }

        const observer = new ResizeObserver(() => {
            const next = readIndicator();
            if (!next) {
                return;
            }
            setTravel(false);
            setIndicator(next);
            requestAnimationFrame(() => setTravel(true));
        });
        observer.observe(list);
        return () => observer.disconnect();
    }, [selected?.value]);

    useLayoutEffect(() => {
        const activeIsHidden = items.some((item, index) => item.value === lastFocused.current && !visibleSet.has(index));
        const overflowLostFocus = lastFocused.current === "more" && hiddenItems.length === 0;
        if (focusWithinHeader.current && activeIsHidden && hiddenItems.length) {
            lastFocused.current = "more";
            containerRef.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.focus();
        } else if (focusWithinHeader.current && overflowLostFocus) {
            lastFocused.current = selected?.value;
            focusTab(selected?.value ?? "");
        }
    }, [hiddenItems.length, items, selected?.value, visibleIndexes]);

    return (
        <div className={cx("group flex w-full min-w-0 flex-col gap-spacing-04", className)} data-reduce={reduceMotion ? "true" : undefined}>
            <div
                ref={containerRef}
                className="relative flex w-full min-w-0 items-center gap-spacing-03"
                onFocusCapture={() => { focusWithinHeader.current = true; }}
                onBlurCapture={(event) => {
                    if (event.relatedTarget instanceof Node && !containerRef.current?.contains(event.relatedTarget)) {
                        focusWithinHeader.current = false;
                    }
                }}
            >
                <div ref={listRef} role="tablist" aria-label={label} className={cx("relative flex min-w-0 flex-1 gap-spacing-03 border-b border-line", overflow ? "flex-nowrap" : "flex-wrap")}>
                <span
                    aria-hidden
                    className={cx(
                        "pointer-events-none absolute bottom-0 h-px bg-ink",
                        travel && !reduceMotion ? "transition-[transform,width] motion-travel motion-reduce:transition-none group-data-[reduce=true]:transition-none" : "transition-none",
                    )}
                    style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }}
                />
                {visibleItems.map(({ item, index }) => {
                    const active = item.value === selected?.value;
                    return (
                        <button
                            key={item.value}
                            type="button"
                            role="tab"
                            id={tabsetId + "-tab-" + index}
                            aria-controls={tabsetId + "-panel-" + index}
                            tabIndex={active ? 0 : -1}
                            onKeyDown={(event) => onKeyDown(event, index)}
                            data-value={item.value}
                            aria-selected={active}
                            onClick={() => setValue(item.value)}
                            onFocus={() => { lastFocused.current = item.value; }}
                            className={cx(
                                "focus-visible:focus-ring px-spacing-03 py-spacing-02 text-sm transition-colors motion-feedback motion-reduce:transition-none group-data-[reduce=true]:transition-none",
                                active ? "font-medium text-ink" : "text-muted",
                            )}
                        >
                            {item.label}
                        </button>
                    );
                })}
                </div>
                {hiddenItems.length ? (
                    <ActionMenu
                        label={overflowLabel}
                        items={hiddenItems.map((item) => ({ id: item.value, label: item.label, kind: "action" as const, onSelect: () => setValue(item.value) }))}
                        triggerClassName="whitespace-nowrap"
                        align="end"
                        onTriggerFocus={() => { lastFocused.current = "more"; }}
                    />
                ) : null}
                <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 flex h-0 w-max gap-spacing-03 overflow-hidden whitespace-nowrap">
                    {items.map((item) => <button key={item.value} type="button" tabIndex={-1} className="px-spacing-03 py-spacing-02 text-sm">{item.label}</button>)}
                </div>
                <button ref={measureOverflowRef} aria-hidden="true" tabIndex={-1} className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap rounded-md border px-spacing-04 py-spacing-02 text-sm">{overflowLabel}</button>
            </div>
            {items.map((item, index) => (
                <div
                    key={item.value}
                    id={tabsetId + "-panel-" + index}
                    role="tabpanel"
                    aria-labelledby={tabsetId + "-tab-" + index}
                    hidden={item.value !== selected?.value}
                    tabIndex={0}
                    className="focus-visible:focus-ring animate-motion-fade text-sm text-ink motion-reduce:animate-none group-data-[reduce=true]:animate-none"
                >
                    {item.value === selected?.value ? item.content : null}
                </div>
            ))}
        </div>
    );
}
