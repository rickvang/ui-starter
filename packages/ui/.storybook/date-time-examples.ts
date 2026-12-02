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
    const [ready, setReady] = useState(false);
    const [startedAt, setStartedAt] = useState<number>();
    const reversed = Boolean(dates.start && dates.end && startTime && endTime &&
        dates.end + "T" + endTime < dates.start + "T" + startTime);

    function confirm(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!dates.start || !dates.end || reversed) return;
        setReady(true);
    }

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
            {ready ? (
                <div className="flex flex-col gap-spacing-03">
                    <p role="status" className="text-sm font-medium text-ink">Appointment window is ready locally: {dates.start} {startTime} to {dates.end} {endTime}.</p>
                    {startedAt === undefined
                        ? <Button variant="secondary" onClick={() => setStartedAt(Date.now())}>Start preparation timer</Button>
                        : <Timer label="Preparation time" mode="elapsed" startedAt={startedAt} warningAtMs={30 * 60 * 1000} />}
                </div>
            ) : null}
        </section>
    );
}`;

export const appointmentWindowNote = `${compositionNote} The window is held in local story state; the consuming app owns timezone resolution, availability and booking persistence.`;
