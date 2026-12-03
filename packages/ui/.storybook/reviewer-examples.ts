export const avatarCoverageSnippet = `import { AvatarGroup } from "@ui-starter/ui";

export function ReviewCoverage() {
    return <AvatarGroup label="Review coverage" maxVisible={2} members={[
        { id: "ari", name: "Ari Lane", presence: "available" },
        { id: "sam", name: "Sam Ortiz", presence: "away" },
        { id: "lee", name: "Lee Tran", presence: "offline" },
        { id: "jo", name: "Jo Ellis", presence: "available" },
    ]} />;
}`;

export const confirmReleaseSnippet = `import { useState } from "react";
import { Button, Dialog } from "@ui-starter/ui";

export function ReleaseReservation() {
    const [open, setOpen] = useState(false);
    const [released, setReleased] = useState(false);
    return <div>
        <Button variant="secondary" onClick={() => setOpen(true)}>Release reservation</Button>
        <Dialog open={open} role="alertdialog" title="Release this reservation?"
            confirmLabel="Release" onCancel={() => setOpen(false)}
            onConfirm={() => { setReleased(true); setOpen(false); }}>
            Another dispatcher can claim the reserved appointment.
        </Dialog>
        <p role="status">{released ? "Reservation released." : "Reservation held."}</p>
    </div>;
}`;
