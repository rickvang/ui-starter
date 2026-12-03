import type { KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";
import type { DateRange } from "./date-range-field";

type CalendarBaseProps = {
    label: string;
    locale?: string;
    /** ISO date-only value (YYYY-MM-DD) used when no selection supplies a month. */
    initialMonth?: string;
    minDate?: string;
    maxDate?: string;
    disabledDates?: readonly string[];
    isDateDisabled?: (date: string) => boolean;
    className?: string;
};

export type CalendarSingleProps = CalendarBaseProps & {
    selectionMode?: "single";
    value: string;
    onChange: (value: string) => void;
};

export type CalendarMultipleProps = CalendarBaseProps & {
    selectionMode: "multiple";
    value: readonly string[];
    onChange: (value: string[]) => void;
};

export type CalendarRangeProps = CalendarBaseProps & {
    selectionMode: "range";
    value: DateRange;
    onChange: (value: DateRange) => void;
};

export type CalendarProps = CalendarSingleProps | CalendarMultipleProps | CalendarRangeProps;

type DateParts = { year: number; month: number; day: number };

function parseDateKey(value: string): DateParts | undefined {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return undefined;
    const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
    if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > daysInMonth(parts.year, parts.month)) return undefined;
    return parts;
}

function utcDate(year: number, month: number, day: number) {
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);
    return date;
}

function toDateKey({ year, month, day }: DateParts) {
    return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function daysInMonth(year: number, month: number) {
    return utcDate(year, month + 1, 0).getUTCDate();
}

function addDays(value: string, amount: number) {
    const parts = parseDateKey(value);
    if (!parts) return value;
    const date = utcDate(parts.year, parts.month, parts.day + amount);
    return toDateKey({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
}

function monthStart(value: string) {
    const parts = parseDateKey(value);
    return parts ? toDateKey({ ...parts, day: 1 }) : value;
}

function addMonths(value: string, amount: number) {
    const parts = parseDateKey(value);
    if (!parts) return value;
    const zeroBasedMonth = parts.year * 12 + parts.month - 1 + amount;
    const year = Math.floor(zeroBasedMonth / 12);
    const month = zeroBasedMonth - year * 12 + 1;
    return toDateKey({ year, month, day: Math.min(parts.day, daysInMonth(year, month)) });
}

function getTodayKey() {
    const today = new Date();
    return toDateKey({ year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() });
}

function getLocaleMetadata(locale: string) {
    type WeekInfo = { firstDay?: number };
    type LocaleInfo = {
        region?: string;
        weekInfo?: WeekInfo;
        getWeekInfo?: () => WeekInfo;
        textInfo?: { direction?: string };
    };
    type LocaleConstructor = new (tag: string) => LocaleInfo;
    const Locale = (Intl as unknown as { Locale?: LocaleConstructor }).Locale;
    try {
        const info = Locale ? new Locale(locale) : undefined;
        const firstDay = info?.getWeekInfo?.().firstDay ?? info?.weekInfo?.firstDay;
        if (firstDay !== undefined && firstDay >= 1 && firstDay <= 7) {
            return { firstDay: firstDay % 7, direction: info?.textInfo?.direction ?? directionFromTag(locale) };
        }
        const region = info?.region?.toUpperCase() ?? locale.split("-").at(-1)?.toUpperCase();
        const sundayFirst = new Set(["CA", "JP", "KR", "MX", "PH", "US"]);
        const saturdayFirst = new Set(["AF", "BD", "MV", "NP", "SA", "AE", "BH", "EG", "IR", "JO", "KW", "OM", "QA", "SD", "SY", "YE"]);
        return {
            firstDay: region && sundayFirst.has(region) ? 0 : region && saturdayFirst.has(region) ? 6 : 1,
            direction: info?.textInfo?.direction ?? directionFromTag(locale),
        };
    } catch {
        return { firstDay: 1, direction: directionFromTag(locale) };
    }
}

function directionFromTag(locale: string) {
    return /^(ar|fa|he|ur|ps|sd|ug|yi)(-|$)/i.test(locale) ? "rtl" : "ltr";
}

function dateForKey(value: string) {
    const parts = parseDateKey(value) ?? { year: 2000, month: 1, day: 1 };
    return utcDate(parts.year, parts.month, parts.day);
}

function localizedDate(value: string, locale: string, options: Intl.DateTimeFormatOptions = { dateStyle: "full" }) {
    if (!parseDateKey(value)) return value;
    return new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory", timeZone: "UTC" }).format(dateForKey(value));
}

function selectedDate(props: CalendarProps) {
    if (props.selectionMode === "multiple") return props.value[0];
    if (props.selectionMode === "range") return props.value.start || props.value.end;
    return props.value;
}

function monthIsBefore(value: string, boundary: string) {
    return monthStart(value) < monthStart(boundary);
}

function monthIsAfter(value: string, boundary: string) {
    return monthStart(value) > monthStart(boundary);
}

function monthCells(value: string, firstDay: number) {
    const offset = (dateForKey(monthStart(value)).getUTCDay() - firstDay + 7) % 7;
    const start = addDays(monthStart(value), -offset);
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

/** A controlled locale-aware date-only calendar with single, multiple, and range selection. */
export function Calendar(props: CalendarProps) {
    const locale = props.locale ?? "en-US";
    const today = getTodayKey();
    const selected = selectedDate(props);
    const requestedFocus = parseDateKey(selected ?? "") ? selected! : parseDateKey(props.initialMonth ?? "") ? props.initialMonth! : today;
    const disabledSet = new Set(props.disabledDates ?? []);

    function isDisabled(date: string) {
        return Boolean(
            !parseDateKey(date) ||
            (props.minDate && date < props.minDate) ||
            (props.maxDate && date > props.maxDate) ||
            disabledSet.has(date) ||
            props.isDateDisabled?.(date),
        );
    }

    function findEnabledDate(date: string, direction: number, maxSteps = 3660) {
        let candidate = date;
        for (let step = 0; step <= maxSteps; step += 1) {
            if ((props.minDate && candidate < props.minDate) || (props.maxDate && candidate > props.maxDate)) return undefined;
            if (!isDisabled(candidate)) return candidate;
            candidate = addDays(candidate, direction);
        }
        return undefined;
    }

    function findNearestEnabledDate(date: string) {
        let origin = parseDateKey(date) ? date : today;
        if (props.minDate && origin < props.minDate) origin = props.minDate;
        if (props.maxDate && origin > props.maxDate) origin = props.maxDate;
        if ((props.minDate && props.maxDate && props.minDate > props.maxDate)) return undefined;
        if (!isDisabled(origin)) return origin;
        for (let distance = 1; distance <= 3660; distance += 1) {
            const after = addDays(origin, distance);
            if ((!props.maxDate || after <= props.maxDate) && !isDisabled(after)) return after;
            const before = addDays(origin, -distance);
            if ((!props.minDate || before >= props.minDate) && !isDisabled(before)) return before;
        }
        return undefined;
    }

    const initialFocus = findNearestEnabledDate(requestedFocus) ?? requestedFocus;
    const requestedMonthOutsideBounds = Boolean((props.minDate && requestedFocus < props.minDate) || (props.maxDate && requestedFocus > props.maxDate));
    const initialViewMonth = monthStart(requestedMonthOutsideBounds ? initialFocus : requestedFocus);
    const [viewMonth, setViewMonth] = useState(() => initialViewMonth);
    const [focusedDate, setFocusedDate] = useState(initialFocus);
    const dayButtons = useRef(new Map<string, HTMLButtonElement>());
    const previousButton = useRef<HTMLButtonElement>(null);
    const nextButton = useRef<HTMLButtonElement>(null);
    const selectionId = useId();
    const monthFormat = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", calendar: "gregory", timeZone: "UTC" });
    const monthDate = dateForKey(viewMonth);
    const monthLabel = monthFormat.format(monthDate);
    const weekInfo = getLocaleMetadata(locale);
    function focusDate(date: string, month = monthStart(date)) {
        if (isDisabled(date)) return;
        setFocusedDate(date);
        setViewMonth(month);
        window.requestAnimationFrame(() => dayButtons.current.get(date)?.focus());
    }

    function findEnabledInMonth(date: string) {
        const parts = parseDateKey(date);
        if (!parts) return undefined;
        for (let distance = 0; distance < daysInMonth(parts.year, parts.month); distance += 1) {
            const afterDay = parts.day + distance;
            const beforeDay = parts.day - distance;
            const candidates = distance === 0 ? [parts.day] : [afterDay, beforeDay];
            for (const day of candidates) {
                if (day < 1 || day > daysInMonth(parts.year, parts.month)) continue;
                const candidate = toDateKey({ ...parts, day });
                if (!isDisabled(candidate)) return candidate;
            }
        }
        return undefined;
    }

    function changeMonth(direction: number, preferredDay = Number(focusedDate.slice(8, 10))) {
        const target = addMonths(viewMonth, direction);
        if ((props.minDate && monthIsBefore(target, props.minDate)) || (props.maxDate && monthIsAfter(target, props.maxDate))) return;
        const parts = parseDateKey(target)!;
        const preferred = toDateKey({ ...parts, day: Math.min(preferredDay || 1, daysInMonth(parts.year, parts.month)) });
        setViewMonth(target);
        const cells = monthCells(target, weekInfo.firstDay);
        const available = findEnabledInMonth(preferred) ?? cells
            .filter((date) => !isDisabled(date))
            .sort((left, right) => Math.abs(Date.parse(`${left}T00:00:00Z`) - Date.parse(`${preferred}T00:00:00Z`)) - Math.abs(Date.parse(`${right}T00:00:00Z`) - Date.parse(`${preferred}T00:00:00Z`)))[0];
        if (available) {
            setFocusedDate(available);
            window.requestAnimationFrame(() => dayButtons.current.get(available)?.focus());
        } else {
            window.requestAnimationFrame(() => (direction > 0 ? nextButton.current : previousButton.current)?.focus());
        }
    }

    function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, date: string) {
        const rtl = weekInfo.direction === "rtl";
        let target: string | undefined;
        let direction = 1;
        switch (event.key) {
            case "ArrowLeft":
                direction = rtl ? 1 : -1;
                target = addDays(date, direction);
                break;
            case "ArrowRight":
                direction = rtl ? -1 : 1;
                target = addDays(date, direction);
                break;
            case "ArrowUp":
                direction = -1;
                target = addDays(date, -7);
                break;
            case "ArrowDown":
                direction = 1;
                target = addDays(date, 7);
                break;
            case "Home": {
                const day = dateForKey(date).getUTCDay();
                const offset = (day - weekInfo.firstDay + 7) % 7;
                target = addDays(date, -offset);
                direction = 1;
                break;
            }
            case "End": {
                const day = dateForKey(date).getUTCDay();
                const offset = (day - weekInfo.firstDay + 7) % 7;
                target = addDays(date, 6 - offset);
                direction = -1;
                break;
            }
            case "PageUp":
                direction = -1;
                target = addMonths(date, event.shiftKey ? -12 : -1);
                break;
            case "PageDown":
                direction = 1;
                target = addMonths(date, event.shiftKey ? 12 : 1);
                break;
            default:
                return;
        }

        event.preventDefault();
        if (!target) return;
        const monthJump = event.key === "PageUp" || event.key === "PageDown";
        if (monthJump) {
            changeMonth(direction * (event.shiftKey ? 12 : 1), Number(date.slice(8, 10)));
            return;
        }
        if (event.key === "Home" || event.key === "End") {
            // Week edges can fall outside minDate/maxDate. Search the bounded
            // seven-day week inward instead of aborting at the first out-of-range day.
            let candidate = target;
            for (let step = 0; step <= 6; step += 1) {
                const withinBounds = (!props.minDate || candidate >= props.minDate) && (!props.maxDate || candidate <= props.maxDate);
                if (withinBounds && !isDisabled(candidate)) {
                    focusDate(candidate);
                    return;
                }
                candidate = addDays(candidate, event.key === "Home" ? 1 : -1);
            }
            return;
        }
        const enabled = findEnabledDate(target, direction);
        if (enabled) focusDate(enabled);
    }

    function isSelected(date: string) {
        if (props.selectionMode === "multiple") return props.value.includes(date);
        if (props.selectionMode === "range") {
            if (!props.value.start) return false;
            if (!props.value.end) return props.value.start === date;
            return date >= props.value.start && date <= props.value.end;
        }
        return props.value === date;
    }

    function isRangeStart(date: string) {
        return props.selectionMode === "range" && props.value.start === date;
    }

    function isRangeEnd(date: string) {
        return props.selectionMode === "range" && Boolean(props.value.end) && props.value.end === date;
    }

    function selectDate(date: string) {
        if (props.selectionMode === "multiple") {
            const next = new Set(props.value);
            if (next.has(date)) next.delete(date);
            else next.add(date);
            props.onChange([...next].sort());
        } else if (props.selectionMode === "range") {
            if (!props.value.start || props.value.end) {
                props.onChange({ start: date, end: "" });
            } else if (date < props.value.start) {
                props.onChange({ start: date, end: "" });
            } else {
                props.onChange({ start: props.value.start, end: date });
            }
        } else {
            props.onChange(date);
        }
    }

    function selectionMessage() {
        if (props.selectionMode === "multiple") {
            return props.value.length === 0 ? "No dates selected." : `${props.value.length} ${props.value.length === 1 ? "date" : "dates"} selected.`;
        }
        if (props.selectionMode === "range") {
            if (!props.value.start) return "Choose a start date.";
            if (!props.value.end) return `Start date: ${localizedDate(props.value.start, locale)}. Choose an end date.`;
            return `Selected ${localizedDate(props.value.start, locale)} through ${localizedDate(props.value.end, locale)}.`;
        }
        return props.value ? `Selected ${localizedDate(props.value, locale)}.` : "No date selected.";
    }

    const cells = monthCells(viewMonth, weekInfo.firstDay);
    const enabledCells = cells.filter((date) => !isDisabled(date));
    const rovingDate = enabledCells.includes(focusedDate)
        ? focusedDate
        : enabledCells.sort((left, right) => Math.abs(Date.parse(`${left}T00:00:00Z`) - Date.parse(`${focusedDate}T00:00:00Z`)) - Math.abs(Date.parse(`${right}T00:00:00Z`) - Date.parse(`${focusedDate}T00:00:00Z`)))[0];
    useEffect(() => {
        if (rovingDate && rovingDate !== focusedDate) setFocusedDate(rovingDate);
    }, [focusedDate, rovingDate]);
    const weekStarts = Array.from({ length: 7 }, (_, index) => addDays("2023-01-01", (weekInfo.firstDay + index) % 7));
    const shortWeekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
    const longWeekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
    const previousDisabled = Boolean(props.minDate && !monthIsBefore(props.minDate, viewMonth));
    const nextDisabled = Boolean(props.maxDate && !monthIsAfter(props.maxDate, viewMonth));

    return (
        <section aria-label={props.label} dir={weekInfo.direction} className={cx("flex w-full max-w-xl flex-col gap-spacing-04", props.className)}>
            <div className="flex items-center justify-between gap-spacing-03">
                <Button ref={previousButton} variant="secondary" size="dense" aria-label="Previous month" disabled={previousDisabled} onClick={() => changeMonth(-1)}>Previous</Button>
                <h2 aria-live="polite" aria-atomic="true" className="text-base font-semibold text-ink">{monthLabel}</h2>
                <Button ref={nextButton} variant="secondary" size="dense" aria-label="Next month" disabled={nextDisabled} onClick={() => changeMonth(1)}>Next</Button>
            </div>
            <div role="grid" aria-label={monthLabel} aria-describedby={selectionId} className="grid grid-cols-7 gap-spacing-01">
                <div role="row" className="contents">
                    {weekStarts.map((date) => (
                        <span key={date} role="columnheader" aria-label={longWeekday.format(dateForKey(date))} className="py-spacing-02 text-center text-xs font-medium text-muted">
                            {shortWeekday.format(dateForKey(date))}
                        </span>
                    ))}
                </div>
                {Array.from({ length: 6 }, (_, row) => (
                    <div key={row} role="row" className="contents">
                        {cells.slice(row * 7, row * 7 + 7).map((date) => {
                            const currentMonth = date.slice(0, 7) === viewMonth.slice(0, 7);
                            const selected = isSelected(date);
                            const atRangeEdge = isRangeStart(date) || isRangeEnd(date);
                            return (
                                <div key={date} role="gridcell" aria-selected={selected}>
                                    <button
                                        ref={(node) => {
                                            if (node) dayButtons.current.set(date, node);
                                            else dayButtons.current.delete(date);
                                        }}
                                        type="button"
                                        data-calendar-date={date}
                                        aria-label={localizedDate(date, locale)}
                                        aria-pressed={selected}
                                        aria-current={date === today ? "date" : undefined}
                                        aria-disabled={isDisabled(date) || undefined}
                                        disabled={isDisabled(date)}
                                        tabIndex={date === rovingDate ? 0 : -1}
                                        onFocus={() => setFocusedDate(date)}
                                        onClick={() => {
                                            focusDate(date);
                                            selectDate(date);
                                        }}
                                        onKeyDown={(event) => handleDayKeyDown(event, date)}
                                        className={cx(
                                            "flex aspect-square w-full min-w-0 items-center justify-center rounded-md text-sm outline-none focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-40",
                                            selected ? "bg-accent text-accent-fg" : currentMonth ? "text-ink hover:bg-selected" : "text-muted hover:bg-selected",
                                            atRangeEdge ? "font-semibold" : undefined,
                                        )}
                                    >
                                        {Number(date.slice(8, 10))}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            <p id={selectionId} role="status" aria-live="polite" aria-atomic="true" className="min-h-spacing-05 text-sm text-muted">
                {selectionMessage()}
            </p>
        </section>
    );
}
