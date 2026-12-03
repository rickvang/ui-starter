import { catalogSetupSnippet, compositionNote } from "./copyable-snippets";

export const calendarSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Calendar, type DateRange } from "@ui-starter/ui";

export function AvailabilityCalendar() {
    const [range, setRange] = useState<DateRange>({ start: "2024-02-28", end: "" });

    return (
        <Calendar
            label="Choose availability"
            locale="en-US"
            initialMonth="2024-02-01"
            selectionMode="range"
            value={range}
            onChange={setRange}
            minDate="2024-02-01"
            maxDate="2024-03-31"
            disabledDates={["2024-03-04"]}
        />
    );
}`;

export const singleCalendarSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Calendar } from "@ui-starter/ui";

export function ReviewDate() {
    const [date, setDate] = useState("2024-01-31");
    return <Calendar label="Review date" initialMonth="2024-01-01" value={date} onChange={setDate} minDate="2024-01-01" />;
}`;

export const multipleCalendarSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Calendar } from "@ui-starter/ui";

export function SelectReviewDays() {
    const [dates, setDates] = useState<string[]>(["2024-02-29"]);
    return <Calendar label="Review days" locale="en-GB" selectionMode="multiple" value={dates} onChange={setDates} disabledDates={["2024-02-14"]} />;
}`;

export const rtlCalendarSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Calendar } from "@ui-starter/ui";

export function RtlAvailabilityCalendar() {
    const [selected, setSelected] = useState("2024-02-15");
    const [marchUnavailable, setMarchUnavailable] = useState(false);
    return <section className="grid justify-items-start gap-spacing-03">
        <Button variant="secondary" onClick={() => setMarchUnavailable((closed) => !closed)}>
            {marchUnavailable ? "Restore March availability" : "Make March unavailable"}
        </Button>
        <Calendar label="RTL availability" locale="ar-SA" initialMonth="2024-02-01" value={selected} onChange={setSelected}
            minDate="2024-01-01" maxDate="2024-04-30"
            isDateDisabled={(date) => date.startsWith("2024-02") || (marchUnavailable && date.startsWith("2024-03"))} />
    </section>;
}`;

export const boundedInitialCalendarSnippet = `${catalogSetupSnippet}
import { Calendar } from "@ui-starter/ui";

export function ReviewDateOutsideBounds() {
    return <Calendar label="Bounded review date" initialMonth="2023-12-15" value="2023-12-15" onChange={() => undefined}
        minDate="2024-01-15" maxDate="2024-03-31" />;
}`;

export const timerSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Timer } from "@ui-starter/ui";

export function PreparationTimer() {
    const [startedAt, setStartedAt] = useState<number>();

    return startedAt === undefined
        ? <Button onClick={() => setStartedAt(Date.now())}>Start preparation</Button>
        : <Timer label="Preparation time" mode="elapsed" startedAt={startedAt} warningAtMs={30 * 60 * 1000} />;
}`;

export const deadlineTimerSnippet = `${catalogSetupSnippet}
import { Timer } from "@ui-starter/ui";

// The consuming app owns the appointment deadline; Timer only displays it.
export function AppointmentCountdown({ deadline }: { deadline: number }) {
    return <Timer label="Time until appointment" mode="countdown" deadline={deadline} warningAtMs={5 * 60 * 1000} />;
}`;

export const appointmentWindowSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Calendar, DateRangeField, TextField, Timer, type DateRange } from "@ui-starter/ui";

export function AppointmentWindow() {
    const [dates, setDates] = useState<DateRange>({ start: "2026-03-08", end: "2026-03-09" });
    const [startTime, setStartTime] = useState("23:30");
    const [endTime, setEndTime] = useState("00:30");
    const [confirmed, setConfirmed] = useState<{ dates: DateRange; startTime: string; endTime: string } | null>(null);
    const [startedAt, setStartedAt] = useState<number>();
    const reversed = Boolean(dates.start && dates.end && startTime && endTime &&
        dates.end + "T" + endTime < dates.start + "T" + startTime);

    function confirm(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!dates.start || !dates.end || reversed) return;
        setConfirmed({ dates: { ...dates }, startTime, endTime });
        setStartedAt(undefined);
    }

    const draftChanged = Boolean(confirmed && (
        confirmed.dates.start !== dates.start || confirmed.dates.end !== dates.end ||
        confirmed.startTime !== startTime || confirmed.endTime !== endTime
    ));

    return (
        <section className="mx-auto flex max-w-3xl flex-col gap-spacing-05">
            <form onSubmit={confirm} className="flex flex-col gap-spacing-04">
                <Calendar label="Choose appointment dates" selectionMode="range" value={dates} onChange={setDates}
                    initialMonth="2026-03-01" minDate="2026-03-01" maxDate="2026-03-31" />
                <DateRangeField label="Appointment dates" value={dates} onChange={setDates} required
                    min="2026-03-01" max="2026-03-31" startName="startDate" endName="endDate" />
                <div className="grid gap-spacing-04 sm:grid-cols-2">
                    <TextField label="Starts at" type="time" value={startTime} onChange={(event) => setStartTime(event.currentTarget.value)} required />
                    <TextField label="Ends at" type="time" value={endTime} onChange={(event) => setEndTime(event.currentTarget.value)}
                        min={dates.start === dates.end ? startTime : undefined} error={reversed ? "The end must follow the start." : undefined} required />
                </div>
                <p className="text-xs text-muted">Dates and times stay local wall-clock values. Resolve time-zone and daylight-saving rules when your app creates a real booking.</p>
                <Button type="submit" disabled={!dates.start || !dates.end || reversed}>Confirm appointment window</Button>
            </form>
            {confirmed ? (
                <div className="flex flex-col gap-spacing-03">
                    <p role="status" className="text-sm font-medium text-ink">Confirmed appointment window: {confirmed.dates.start} {confirmed.startTime} to {confirmed.dates.end} {confirmed.endTime}.</p>
                    {draftChanged ? <p className="text-sm text-muted">The draft has changed. Confirm it to update this window.</p> : null}
                    {startedAt === undefined
                        ? <Button variant="secondary" onClick={() => setStartedAt(Date.now())}>Start preparation timer</Button>
                        : <Timer label="Preparation time" mode="elapsed" startedAt={startedAt} warningAtMs={30 * 60 * 1000} />}
                </div>
            ) : null}
        </section>
    );
}`;

export const appointmentWindowNote = `${compositionNote} The window is held in local story state; the consuming app owns timezone resolution, availability and booking persistence.`;

function localeDateSnippet(label: string, locale: string, value: string, min = "", max = "") {
    const bounds = (min ? " minDate=" + JSON.stringify(min) : "") + (max ? " maxDate=" + JSON.stringify(max) : "");
    return 'import { useState } from "react";\nimport { Calendar } from "@ui-starter/ui";\n\nexport function LocalReviewDate() {\n    const [date, setDate] = useState(' +
        JSON.stringify(value) + ');\n    return <Calendar label=' + JSON.stringify(label) + ' locale=' + JSON.stringify(locale) +
        ' value={date} onChange={setDate}' + bounds + ' />;\n}';
}

export const frenchWeekSnippet = localeDateSnippet("Dates in France", "fr-FR", "2024-03-01");
export const persianDatesSnippet = localeDateSnippet("Persian locale Gregorian dates", "fa-IR", "2024-03-01");
export const boundedWeekSnippet = localeDateSnippet("Bounded week navigation", "en-US", "2024-02-14", "2024-02-13", "2024-02-15");
