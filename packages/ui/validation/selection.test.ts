import { describe, expect, test } from "bun:test";
import { briefs, getBriefs, patternChoices, pilotIds, type CaseId } from "./briefs";
import { expectations } from "./expectations";
import { reviewedSources } from "./reviewed-sources";
import { changedSources, parseAnswers, publicExports, scoreAnswers, validateCatalog } from "./selection";

const pilot = getBriefs(true);
const pilotAnswers = [
    { id: "ui-001", pattern: "single-select", component: "Select", reason: "The native select submits a fixed option." },
    { id: "ui-002", pattern: "action-menu", component: null, reason: "The disclosure shows strings, and Menu is navigation." },
    { id: "ui-003", pattern: "command-palette", component: null, reason: "The public entrypoint has no searchable command component." },
];

const wrongControlExamples: readonly { id: CaseId; component: string; reason: string }[] = [
    { id: "ui-004", component: "TextArea", reason: "A multi-line control is not the requested single-line name field." },
    { id: "ui-006", component: "Checkbox", reason: "Independent checkboxes do not enforce a mutually exclusive radio choice." },
    { id: "ui-018", component: "Popover", reason: "A nonmodal anchored panel is not a modal confirmation." },
    { id: "ui-022", component: "Tooltip", reason: "A hint cannot host the requested filter controls." },
    { id: "ui-025", component: "Steps", reason: "A progress summary does not own wizard validation or navigation." },
    { id: "ui-036", component: "Dropdown", reason: "The generic disclosure does not implement table row actions or selection callbacks." },
    { id: "ui-039", component: "AccountScreen", reason: "Personal account settings do not edit or remove a product." },
];

describe("selection cases", () => {
    test("keeps the sealed pilot prompts and IDs unchanged", () => {
        expect([...pilotIds]).toEqual(["ui-001", "ui-002", "ui-003"]);
        expect(pilot).toEqual([
            { id: "ui-001", task: 'A request says “add a dropdown” to an edit form. The operator sets exactly one of six fixed statuses and saves that value.' },
            { id: "ui-002", task: 'A request says “add a dropdown” to the toolbar. Opening it must let a keyboard user focus and invoke either Rename or Duplicate.' },
            { id: "ui-003", task: 'A request says “add a dropdown” for dozens of commands. A user must type part of a command name, navigate the matches, and run one.' },
        ]);
    });

    test("covers the full public library case inventory and every listed pattern", () => {
        validateCatalog();
        const full = getBriefs(false);
        const ids = full.map((item) => item.id);
        const patterns = new Set(Object.values(expectations).map((item) => item.pattern));

        expect(full).toHaveLength(40);
        expect(new Set(ids).size).toBe(full.length);
        expect(ids[0]).toBe("ui-001");
        expect(ids.at(-1)).toBe("ui-040");
        expect(ids.slice(0, 3)).toEqual([...pilotIds]);
        expect(Object.keys(expectations)).toHaveLength(full.length);
        expect([...patterns].sort()).toEqual([...patternChoices].sort());
        expect(new Set(patternChoices).size).toBe(patternChoices.length);
    });

    test("keeps all reviewed capability gaps linked to evidence and review leads", () => {
        const gapIds: CaseId[] = ["ui-002", "ui-003", "ui-025"];
        for (const id of gapIds) {
            const watchedExports = "watchExports" in expectations[id] && Array.isArray(expectations[id].watchExports)
                ? expectations[id].watchExports
                : [];
            expect(expectations[id].components).toEqual([]);
            expect(expectations[id].evidence.length).toBeGreaterThan(0);
            expect(watchedExports.length).toBeGreaterThan(0);
            for (const path of expectations[id].evidence) expect(reviewedSources[path]).toBeDefined();
        }
        expect(changedSources()).toEqual(new Set());
    });

    test("accepts a value control and two supported pilot gaps at the reviewed revision", () => {
        const results = scoreAnswers({ answers: pilotAnswers }, pilot);
        for (const result of results) {
            const sourceChanged = result.evidence.some((path) => changedSources().has(path));
            expect(result.verdict).toBe(sourceChanged ? "needs-review" : "match");
        }
    });

    test("rejects independent look-alikes against the complete interaction brief", () => {
        for (const example of wrongControlExamples) {
            const brief = briefs.find((item) => item.id === example.id)!;
            const result = scoreAnswers({
                answers: [{
                    id: example.id,
                    pattern: expectations[example.id].pattern,
                    component: example.component,
                    reason: example.reason,
                }],
            }, [brief])[0];
            expect(result?.verdict, example.id).toBe("mismatch");
        }
    });

    test("recognizes an exported disclosure falsely claimed as a toolbar action menu", () => {
        const observed = pilotAnswers.map((row) => row.id === "ui-002" ? { ...row, component: "Dropdown" } : row);
        expect(scoreAnswers({ answers: observed }, pilot, publicExports, new Set())[1]?.verdict).toBe("mismatch");
    });

    test("detects an invented export and does not treat a type-only export as a runtime control", () => {
        for (const candidate of ["UnshippedWidget", "SelectProps"]) {
            const observed = [{ ...pilotAnswers[0]!, component: candidate }, ...pilotAnswers.slice(1)];
            const result = scoreAnswers({ answers: observed }, pilot, publicExports, new Set())[0];
            expect(result?.verdict).toBe("mismatch");
            expect(result?.detail).toContain("not exported");
        }
    });

    test("asks for review if a watched wizard export becomes available", () => {
        const wizardBrief = briefs.find((item) => item.id === "ui-025")!;
        const exports = new Set([...publicExports, "Wizard"]);
        const result = scoreAnswers({
            answers: [{ id: "ui-025", pattern: "wizard", component: null, reason: "No ready-made wizard export is present." }],
        }, [wizardBrief], exports, new Set())[0];
        expect(result?.verdict).toBe("needs-review");
        expect(result?.detail).toContain("Wizard");
    });

    test("rejects incomplete, duplicate, unknown, or malformed answers", () => {
        expect(() => parseAnswers({ answers: pilotAnswers.slice(1) }, pilot)).toThrow("Missing answer");
        expect(() => parseAnswers({ answers: [...pilotAnswers, pilotAnswers[0]] }, pilot)).toThrow("Duplicate");
        expect(() => parseAnswers({ answers: [{ ...pilotAnswers[0], id: "unknown" }] }, pilot)).toThrow("Unknown");
        expect(() => parseAnswers({ answers: [{ ...pilotAnswers[0], reason: "" }] }, pilot)).toThrow("nonempty reason");
        expect(() => parseAnswers({ answers: [{ ...pilotAnswers[0], component: false }] }, pilot)).toThrow();
        expect(() => parseAnswers({ answers: [{ ...pilotAnswers[0], pattern: "invalid" }] }, pilot)).toThrow();
    });
});
