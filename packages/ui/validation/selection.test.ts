import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";
import { briefs, getBriefs, patternChoices, pilotIds, type CaseId } from "./briefs";
import { expectations } from "./expectations";
import { reviewedSources } from "./reviewed-sources";
import { parseAnswers, publicExports, scoreAnswers, validateCatalog } from "./selection";

const pilot = getBriefs(true);
const pilotAnswers = [
    { id: "ui-001", pattern: "single-select", component: "Select", reason: "The native select submits a fixed option." },
    { id: "ui-002", pattern: "action-menu", component: "ActionMenu", reason: "The menu focuses and invokes its commands." },
    { id: "ui-003", pattern: "command-palette", component: "CommandPalette", reason: "The dialog searches a list and invokes the chosen command." },
];

const wrongControlExamples: readonly { id: CaseId; component: string; reason: string }[] = [
    { id: "ui-004", component: "TextArea", reason: "A multi-line control is not the requested single-line name field." },
    { id: "ui-006", component: "Checkbox", reason: "Independent checkboxes do not enforce a mutually exclusive radio choice." },
    { id: "ui-018", component: "Popover", reason: "A nonmodal anchored panel is not a modal confirmation." },
    { id: "ui-022", component: "Tooltip", reason: "A hint cannot host the requested filter controls." },
    { id: "ui-025", component: "Steps", reason: "A progress summary does not own wizard validation or navigation." },
    { id: "ui-036", component: "Dropdown", reason: "The generic disclosure does not implement table row actions or selection callbacks." },
    { id: "ui-039", component: "AccountScreen", reason: "Personal account settings do not edit or remove a product." },
    { id: "ui-042", component: "Badge", reason: "A visual status span does not expose independent selected state." },
    { id: "ui-043", component: "Badge", reason: "A plain label has no remove callback or keyboard operation." },
    { id: "ui-044", component: "Button", reason: "One button has no separate secondary-action trigger." },
    { id: "ui-045", component: "Menu", reason: "Menu selects values through buttons but does not render real route links in a fixed mobile bar." },
    { id: "ui-047", component: "Steps", reason: "A progress indicator does not switch peer panels with the keyboard." },
    { id: "ui-048", component: "Table", reason: "The column chooser belongs to the table and cannot serve as a standalone map control." },
];

describe("selection cases", () => {
    test("only the opt-in entry requests the Markdown renderer", async () => {
        const entries = ["../src/index.ts", "../src/optional/rich-content/index.ts"];
        const includesRenderer: boolean[] = [];
        for (const entry of entries) {
            let requested = false;
            const result = await Bun.build({
                entrypoints: [fileURLToPath(new URL(entry, import.meta.url))],
                external: ["react", "react-dom", "react/jsx-runtime", "tailwind-merge"],
                plugins: [{ name: "observe-renderer", setup(build) {
                    build.onResolve({ filter: /^markdown-to-jsx$/ }, () => {
                        requested = true;
                        return { path: "markdown-to-jsx", external: true };
                    });
                } }],
            });
            expect(result.success).toBe(true);
            includesRenderer.push(requested);
        }
        expect(includesRenderer).toEqual([false, true]);
        expect(publicExports.has("MarkdownNoteEditor")).toBe(false);
    });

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

        expect([...full]).toEqual([...briefs]);
        expect(full.length).toBeGreaterThan(pilot.length);
        expect(new Set(ids).size).toBe(full.length);
        expect(ids[0]).toBe("ui-001");
        expect(ids.slice(0, 3)).toEqual([...pilotIds]);
        expect(ids).toContain("ui-041");
        expect(ids).toContain("ui-047");
        expect(ids).toContain("ui-078");
        expect(Object.keys(expectations)).toEqual(ids);
        expect([...patterns].sort()).toEqual([...patternChoices].sort());
        expect(new Set(patternChoices).size).toBe(patternChoices.length);
    });

    test("fingerprints every cited current source, including supported cases", () => {
        validateCatalog();
        const evidence = [...new Set(Object.values(expectations).flatMap((item) => item.evidence))].sort();
        expect(Object.keys(reviewedSources).sort()).toEqual(evidence);
        for (const hash of Object.values(reviewedSources)) expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });

    test("keeps capability gaps linked to evidence and review leads", () => {
        const gapIds = briefs.filter(({ id }) => !expectations[id].components.length).map(({ id }) => id);
        for (const id of gapIds) {
            const watchedExports = "watchExports" in expectations[id] && Array.isArray(expectations[id].watchExports)
                ? expectations[id].watchExports
                : [];
            expect(expectations[id].components).toEqual([]);
            expect(expectations[id].evidence.length).toBeGreaterThan(0);
            expect(watchedExports.length).toBeGreaterThan(0);
        }
    });

    test("accepts the pilot answers when grading-unit evidence is clean", () => {
        const results = scoreAnswers({ answers: pilotAnswers }, pilot, publicExports, new Set());
        expect(results.map((result) => result.verdict)).toEqual(["match", "match", "match"]);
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
            }, [brief], publicExports, new Set())[0];
            expect(result?.verdict, example.id).toBe("mismatch");
        }
    });

    test("accepts both Fieldset and its exact FormGroup wrapper", () => {
        const brief = briefs.find((item) => item.id === "ui-009")!;
        for (const component of ["Fieldset", "FormGroup"]) {
            const result = scoreAnswers({
                answers: [{ id: "ui-009", pattern: "form-group", component, reason: "Both exports provide the same field group." }],
            }, [brief], publicExports, new Set())[0];
            expect(result?.verdict).toBe("match");
        }
    });

    test("flags a changed supported source for review without making clean grading tests drift-sensitive", () => {
        const avatarBrief = briefs.find((item) => item.id === "ui-041")!;
        const avatarEvidence = expectations["ui-041"].evidence[0]!;
        const result = scoreAnswers({
            answers: [{ id: "ui-041", pattern: "avatar", component: "Avatar", reason: "The export derives initials from the supplied name." }],
        }, [avatarBrief], publicExports, new Set([avatarEvidence]))[0];
        expect(result?.verdict).toBe("needs-review");
        expect(result?.evidence).toContain(avatarEvidence);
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
