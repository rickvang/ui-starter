import { useEffect, useId, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Calendar, Dialog, RadioGroup, Slider, TextField } from "@ui-starter/ui";
import { compositionNote, copyableDocs } from "../../../.storybook/copyable-snippets";
import { teamEstimateSnippet, workshopPlannerSnippet } from "../../../.storybook/story-snippets";

const workshops = [
    { id: "routing", title: "Plan a delivery route", track: "Dispatch", hours: 12, syllabus: ["Read a route sheet", "Plan delivery windows", "Review a missed stop"] },
    { id: "handoffs", title: "Write a clear shift handoff", track: "Support", hours: 6, syllabus: ["Gather evidence", "Write the handoff", "Review next steps"] },
    { id: "returns", title: "Investigate a returned shipment", track: "Dispatch", hours: 8, syllabus: ["Trace a shipment", "Identify the exception", "Compare recovery options"] },
];
type Workshop = (typeof workshops)[number];
const tracks = ["All", "Dispatch", "Support"].map((track) => ({ value: track, label: track }));
const formatDate = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

function dateLabel(date: string) {
    return formatDate.format(new Date(date + "T00:00:00Z"));
}

function finishDate(start: string, hours: number, weeklyHours: number) {
    const finish = new Date(start + "T00:00:00Z");
    finish.setUTCDate(finish.getUTCDate() + Math.ceil(hours / weeklyHours) * 7 - 1);
    return finish.toISOString().slice(0, 10);
}

type StudyPlan = { start: string; pace: number };

function WorkshopPlan({ workshop, saved, onSave, onBack }: {
    workshop: Workshop;
    saved?: StudyPlan;
    onSave: (plan: StudyPlan) => void;
    onBack: () => void;
}) {
    const [start, setStart] = useState(saved?.start ?? "2027-01-04");
    const [pace, setPace] = useState(saved?.pace ?? 3);
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => { heading.current?.focus(); }, []);
    const finish = finishDate(start, workshop.hours, pace);

    return <div className="space-y-spacing-05">
        <Button variant="secondary" onClick={onBack}>Back to workshops</Button>
        <h1 ref={heading} tabIndex={-1} className="text-display-xs font-semibold">{workshop.title}</h1>
        <div className="grid items-start gap-spacing-06 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.9fr)]">
            <section aria-label="Workshop syllabus" className="space-y-spacing-03">
                <h2 className="text-lg font-semibold">Syllabus</h2>
                <p>{workshop.hours} hours of self-paced practice · {workshop.track}</p>
                {workshop.syllabus.map((lesson, index) => <details key={lesson} className="rounded-md border border-line p-spacing-03">
                    <summary className="cursor-pointer font-medium focus-visible:focus-ring">{lesson}</summary>
                    <p className="mt-spacing-02 text-sm text-muted">Module {index + 1} of {workshop.syllabus.length} · Practice exercise and review.</p>
                </details>)}
            </section>
            <section aria-label="Study plan" className="min-w-0 space-y-spacing-04 rounded-lg border border-line p-spacing-04 lg:sticky lg:top-spacing-04">
                <h2 className="text-lg font-semibold">Plan your study time</h2>
                <Calendar label="Study start date" locale="en-US" initialMonth="2027-01-01" minDate="2027-01-01"
                    value={start} onChange={(date) => { if (date) setStart(date); }} />
                <Slider label="Study hours per week" min={1} max={8} step={1} value={pace}
                    aria-valuetext={pace + " hours per week"} onChange={(event) => setPace(Number(event.currentTarget.value))} />
                <p>{pace} hours per week · Starting {dateLabel(start)}</p>
                <p>Finish by <time dateTime={finish}>{dateLabel(finish)}</time>, at the end of the last study week.</p>
                <Button onClick={() => onSave({ start, pace })}>Save study plan</Button>
                <p role="status" aria-label="Saved study plan" className="text-sm text-muted">{saved && "Saved for this visit: " + saved.pace + " hours per week · Finish by " + dateLabel(finishDate(saved.start, workshop.hours, saved.pace))}</p>
            </section>
        </div>
    </div>;
}

function WorkshopCatalog() {
    const [query, setQuery] = useState("");
    const [track, setTrack] = useState("All");
    const [selected, setSelected] = useState<Workshop>();
    const [plans, setPlans] = useState<Record<string, StudyPlan>>({});
    const previous = useRef<string | undefined>(undefined);
    const cardButtons = useRef(new Map<string, HTMLButtonElement>());
    useEffect(() => {
        if (!selected && previous.current) cardButtons.current.get(previous.current)?.focus();
    }, [selected]);
    const matches = workshops.filter((workshop) =>
        (track === "All" || track === workshop.track) && workshop.title.toLowerCase().includes(query.trim().toLowerCase()));
    return <main className="mx-auto max-w-5xl space-y-spacing-05 p-spacing-04 text-ink sm:p-spacing-06">
        {selected ? <WorkshopPlan key={selected.id} workshop={selected} saved={plans[selected.id]}
            onSave={(plan) => setPlans((current) => ({ ...current, [selected.id]: plan }))}
            onBack={() => setSelected(undefined)} /> : <>
            <h1 className="text-display-xs font-semibold">Dispatch workshops</h1>
            <TextField type="search" label="Search workshops" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
            <RadioGroup label="Track" appearance="segmented" options={tracks} value={track} onValueChange={setTrack} />
            {matches.length ? <ul aria-label="Workshops" className="grid list-none gap-spacing-04 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((workshop) => <li key={workshop.id} className="space-y-spacing-03 rounded-lg border border-line bg-surface p-spacing-04">
                    <h2 className="text-lg font-semibold">{workshop.title}</h2><p className="text-sm text-muted">{workshop.track} · {workshop.hours} hours</p>
                    <Button variant="secondary" aria-label={"View workshop: " + workshop.title} ref={(node) => {
                        if (node) cardButtons.current.set(workshop.id, node); else cardButtons.current.delete(workshop.id);
                    }} onClick={() => { previous.current = workshop.id; setSelected(workshop); }}>View workshop</Button>
                </li>)}
            </ul> : <div className="space-y-spacing-03"><p role="status">No workshops match these filters.</p>
                <Button variant="secondary" onClick={() => { setQuery(""); setTrack("All"); }}>Clear filters</Button></div>}
        </>}
    </main>;
}

const meta = { title: "Patterns/Workshop planning", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const FindAndPlan: StoryObj<typeof meta> = {
    parameters: { docs: copyableDocs(workshopPlannerSnippet, compositionNote) },
    render: () => <WorkshopCatalog />,
};

function TeamWorkshopEstimate() {
    const [open, setOpen] = useState(false);
    const [review, setReview] = useState(false);
    const [seats, setSeats] = useState("2");
    const [format, setFormat] = useState("Self-paced");
    const [saved, setSaved] = useState("");
    const count = Number(seats);
    const valid = Number.isInteger(count) && count >= 1 && count <= 12;
    const price = format === "With coaching" ? 65 : 40;
    const total = count * price;
    const reviewHeading = useRef<HTMLHeadingElement>(null);
    const seatFieldId = useId();
    useEffect(() => { if (review) reviewHeading.current?.focus(); }, [review]);
    const summary = valid ? count + " seats × $" + price + " = $" + total : "Enter 1 to 12 seats for a total.";

    return <section aria-label="Team workshop estimate" className="mx-auto max-w-lg space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Team workshop estimate</h1>
        <p>Plan a delivery route · $40 per self-paced seat or $65 with coaching.</p>
        <Button onClick={() => { setReview(false); setOpen(true); }}>Estimate team seats</Button>
        <p role="status">{saved}</p>
        <Dialog open={open} title="Estimate team seats" confirmVariant="primary"
            confirmLabel={review ? "Save estimate" : "Review estimate"} confirmDisabled={!valid}
            onCancel={() => setOpen(false)} onConfirm={() => {
                if (!valid) return;
                if (!review) { setReview(true); return; }
                setSaved("Saved estimate: " + summary + " · " + format);
                setOpen(false);
            }}>
            {review ? <>
                <h2 ref={reviewHeading} tabIndex={-1} className="font-semibold">Review your estimate</h2>
                <p>{format} · {summary}</p>
                <Button variant="secondary" onClick={() => { setReview(false); requestAnimationFrame(() => document.getElementById(seatFieldId)?.focus()); }}>Edit seats</Button>
            </> : <>
                <TextField id={seatFieldId} label="Number of seats" type="number" min={1} max={12} step={1}
                    value={seats} error={valid ? undefined : "Enter a whole number from 1 to 12."}
                    onChange={(event) => setSeats(event.currentTarget.value)} />
                <RadioGroup label="Workshop format" value={format} onValueChange={setFormat}
                    options={[{ value: "Self-paced", label: "Self-paced" }, { value: "With coaching", label: "With coaching" }]} />
                <output aria-label="Estimated total">{summary}</output>
            </>}
        </Dialog>
    </section>;
}

export const ReviewTeamEstimate: StoryObj<typeof meta> = {
    parameters: { docs: copyableDocs(teamEstimateSnippet, compositionNote) },
    render: () => <TeamWorkshopEstimate />,
};
