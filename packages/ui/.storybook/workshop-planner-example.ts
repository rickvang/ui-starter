import { catalogSetupSnippet } from "./copyable-snippets";

export const workshopPlannerSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Calendar, Slider } from "@ui-starter/ui";

export function StudyPlan({ hours }: { hours: number }) {
    const [start, setStart] = useState("2027-01-04");
    const [pace, setPace] = useState(3);
    const [saved, setSaved] = useState("");
    const end = new Date(start + "T00:00:00Z");
    end.setUTCDate(end.getUTCDate() + Math.ceil(hours / pace) * 7 - 1);
    const finish = end.toISOString().slice(0, 10);

    return <section aria-label="Study plan" className="space-y-spacing-04">
        <Calendar label="Study start date" locale="en-US" initialMonth={start}
            value={start} onChange={(date) => { if (date) setStart(date); }} />
        <Slider label="Study hours per week" min={1} max={8} step={1} value={pace}
            aria-valuetext={pace + " hours per week"} onChange={(event) => setPace(Number(event.currentTarget.value))} />
        <p>Finish by <time dateTime={finish}>{finish}</time>, at the end of the last study week.</p>
        <Button onClick={() => setSaved(start + " to " + finish + " at " + pace + " hours per week")}>Save study plan</Button>
        <p role="status">{saved}</p>
    </section>;
}`;

export const teamEstimateSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Dialog, TextField } from "@ui-starter/ui";

export function TeamEstimate({ unitPrice }: { unitPrice: number }) {
    const [open, setOpen] = useState(false);
    const [review, setReview] = useState(false);
    const [quantity, setQuantity] = useState("1");
    const [result, setResult] = useState("");
    const count = Number(quantity);
    const valid = Number.isInteger(count) && count >= 1 && count <= 12;
    const total = count * unitPrice;
    return <>
        <Button onClick={() => { setReview(false); setOpen(true); }}>Estimate seats</Button>
        <Dialog open={open} title="Team estimate" confirmVariant="primary"
            confirmLabel={review ? "Save estimate" : "Review estimate"} confirmDisabled={!valid}
            onCancel={() => setOpen(false)} onConfirm={() => {
                if (!valid) return;
                if (!review) { setReview(true); return; }
                setResult("Estimated total $" + total);
                setOpen(false);
            }}>
            {review ? <Button variant="secondary" onClick={() => setReview(false)}>Edit seats</Button> :
                <TextField type="number" label="Seats" min={1} max={12} value={quantity} onChange={event => setQuantity(event.currentTarget.value)} />}
            <output>{valid ? "Estimated total $" + total : "Enter 1 to 12 seats."}</output>
        </Dialog>
        <p role="status">{result}</p>
    </>;
}`;
