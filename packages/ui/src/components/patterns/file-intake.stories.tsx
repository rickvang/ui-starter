import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { copyableDocs } from "../../../.storybook/copyable-snippets";
import { compositionNote, fileIntakeSnippet } from "../../../.storybook/story-snippets";
import { Badge } from "../base/badge";
import { Button } from "../base/button";
import { FileField } from "../base/file-field";
import { ProgressBar } from "../base/progress-bar";
import { DocCodeSection, DocDemo, DocPage, DocSection } from "../templates/doc";

const meta = {
    title: "Patterns/File intake",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;
type IntakeStatus = "idle" | "running" | "cancelled" | "complete";

function FileIntakeDemo() {
    const [file, setFile] = useState<File | null>(null);
    const [progress, setProgress] = useState<number | undefined>();
    const [status, setStatus] = useState<IntakeStatus>("idle");
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearInterval(timer.current), []);

    function startImport() {
        if (!file) return;
        window.clearInterval(timer.current);
        setProgress(0);
        setStatus("running");
        let next = 0;
        timer.current = window.setInterval(() => {
            next += 25;
            setProgress(next);
            if (next >= 100) {
                window.clearInterval(timer.current);
                setStatus("complete");
            }
        }, 350);
    }

    function cancelImport() {
        window.clearInterval(timer.current);
        setStatus("cancelled");
    }

    return (
        <div className="flex max-w-xl flex-col gap-spacing-05">
            <FileField
                label="Choose a CSV file"
                hint="Select a file to review it before the local demo starts."
                accept=".csv,text/csv"
                onChange={(event) => {
                    window.clearInterval(timer.current);
                    setFile(event.currentTarget.files?.[0] ?? null);
                    setProgress(undefined);
                    setStatus("idle");
                }}
            />
            {file ? (
                <div className="rounded-md border border-line bg-surface p-spacing-04">
                    <h3 className="text-sm font-medium text-ink">Review file</h3>
                    <p className="mt-spacing-02 break-all text-sm text-ink">{file.name}</p>
                    <p className="mt-spacing-01 text-xs text-muted">{file.size.toLocaleString()} bytes</p>
                </div>
            ) : null}
            {status === "running" ? <ProgressBar label="Importing selected file" value={progress} /> : null}
            {status === "complete" ? (
                <div role="status" className="flex flex-col items-start gap-spacing-02">
                    <Badge variant="success">Import complete</Badge>
                    <p className="text-sm text-ink">{file?.name} was processed in this local example.</p>
                </div>
            ) : null}
            {status === "cancelled" ? <p role="status" className="text-sm text-muted">Import cancelled. The file is still selected and ready to retry.</p> : null}
            <div className="flex flex-wrap gap-spacing-03">
                <Button disabled={!file || status === "running"} onClick={startImport}>
                    {status === "cancelled" || status === "complete" ? "Retry import" : "Start import"}
                </Button>
                {status === "running" ? <Button variant="secondary" onClick={cancelImport}>Cancel import</Button> : null}
            </div>
            <p className="text-xs text-muted">This story uses a local simulation. It does not upload the file.</p>
        </div>
    );
}

export const FileIntake: Story = {
    name: "File intake",
    parameters: { docs: copyableDocs(fileIntakeSnippet, compositionNote) },
    render: () => (
        <DocPage title="File intake" intro="Let someone choose and review a file before starting work, then show a clear local progress and completion state.">
            <DocSection title="Code example">
                <DocCodeSection note={`${compositionNote} The button handler here runs a local simulation; connect your own import action in the consuming app.`} code={fileIntakeSnippet} />
            </DocSection>
            <DocSection title="Local import">
                <DocDemo className="max-w-2xl">
                    <FileIntakeDemo />
                </DocDemo>
            </DocSection>
        </DocPage>
    ),
};
