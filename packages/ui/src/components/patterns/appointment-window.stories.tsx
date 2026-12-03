import { useState } from "react";
import type { FormEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Calendar, DateRangeField, TextField, Timer, type DateRange } from "@ui-starter/ui";
import { appointmentWindowNote, appointmentWindowSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs } from "../../../.storybook/copyable-snippets";
import { DocCodeSection, DocDemo, DocPage, DocSection } from "../templates/doc";

function AppointmentWindowDemo() {
    const [dates, setDates] = useState<DateRange>({ start: "2026-03-08", end: "2026-03-09" });
    const [startTime, setStartTime] = useState("23:30");
    const [endTime, setEndTime] = useState("00:30");
    const [confirmed, setConfirmed] = useState<{ dates: DateRange; startTime: string; endTime: string } | null>(null);
    const [startedAt, setStartedAt] = useState<number>();
    const reversed = Boolean(dates.start && dates.end && startTime && endTime && `${dates.end}T${endTime}` < `${dates.start}T${startTime}`);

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
}

const meta = { title: "Patterns/Appointment window", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const AppointmentWindow: Story = {
    name: "Appointment window",
    parameters: { docs: copyableDocs(appointmentWindowSnippet, appointmentWindowNote) },
    render: () => (
        <DocPage title="Appointment window" intro="Choose a local date range and wall-clock window, confirm it, then start a preparation timer anchored by the app.">
            <DocSection title="Code example">
                <DocCodeSection note={appointmentWindowNote} code={appointmentWindowSnippet} />
            </DocSection>
            <DocSection title="March appointment">
                <DocDemo className="max-w-4xl">
                    <AppointmentWindowDemo />
                </DocDemo>
            </DocSection>
        </DocPage>
    ),
};
