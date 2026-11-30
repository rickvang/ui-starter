import { describe, expect, test } from "bun:test";
import { getBriefs, pilotIds } from "./briefs";
import { changedSources, parseAnswers, publicExports, scoreAnswers, validateCatalog } from "./selection";

const pilot = getBriefs(true);
const answers = [
    { id: "ui-001", pattern: "single-select", component: "Select", reason: "The native select submits a fixed option." },
    { id: "ui-002", pattern: "action-menu", component: null, reason: "The disclosure shows strings, and Menu is navigation." },
    { id: "ui-003", pattern: "command-palette", component: null, reason: "The public entrypoint has no searchable command component." },
];

describe("selection cases", () => {
    test("catalog references resolve against the real public package", () => {
        validateCatalog();
        expect(pilot.map((item) => item.id)).toEqual([...pilotIds]);
    });

    test("accepts a value control and two supported gap reports at the reviewed revision", () => {
        const results = scoreAnswers({ answers }, pilot);
        const changed = changedSources();
        for (const result of results) {
            const sourceChanged = result.evidence.some((path) => changed.has(path));
            expect(result.verdict).toBe(sourceChanged ? "needs-review" : "match");
        }
    });

    test("recognizes an exported disclosure falsely claimed as an action menu", () => {
        const observed = answers.map((row) => row.id === "ui-002" ? { ...row, component: "Dropdown" } : row);
        expect(scoreAnswers({ answers: observed }, pilot, publicExports, new Set())[1].verdict).toBe("mismatch");
    });

    test("detects an invented export and does not treat a type-only export as a runtime control", () => {
        for (const candidate of ["UnshippedWidget", "SelectProps"]) {
            const observed = [{ ...answers[0], component: candidate }, ...answers.slice(1)];
            const result = scoreAnswers({ answers: observed }, pilot, publicExports, new Set())[0];
            expect(result.verdict).toBe("mismatch");
            expect(result.detail).toContain("not exported");
        }
    });

    test("reports a changed gap as needing review before grading the agent", () => {
        const exports = new Set([...publicExports, "CommandPalette"]);
        const results = scoreAnswers({ answers }, pilot, exports, new Set(["src/components/navigation/menu.tsx"]));
        expect(results.map((result) => result.verdict)).toEqual(["match", "needs-review", "needs-review"]);
    });

    test("rejects incomplete, duplicate, unknown, or malformed answers", () => {
        expect(() => parseAnswers({ answers: answers.slice(1) }, pilot)).toThrow("Missing answer");
        expect(() => parseAnswers({ answers: [...answers, answers[0]] }, pilot)).toThrow("Duplicate");
        expect(() => parseAnswers({ answers: [{ ...answers[0], id: "unknown" }] }, pilot)).toThrow("Unknown");
        expect(() => parseAnswers({ answers: [{ ...answers[0], reason: "" }] }, pilot)).toThrow("nonempty reason");
        expect(() => parseAnswers({ answers: [{ ...answers[0], component: false }] }, pilot)).toThrow();
        expect(() => parseAnswers({ answers: [{ ...answers[0], pattern: "invalid" }] }, pilot)).toThrow();
    });
});
