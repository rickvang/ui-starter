import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as ui from "@ui-starter/ui";
import * as richContent from "@ui-starter/ui/rich-content";
import { briefs, patternChoices, type CaseId } from "./briefs";
import { expectations, type Expectation } from "./expectations";
import { reviewedSources } from "./reviewed-sources";

export interface Answer {
    id: CaseId;
    pattern: string;
    component: string | null;
    reason: string;
}

type Brief = (typeof briefs)[number];
type Verdict = "match" | "mismatch" | "needs-review";
const rules: Record<CaseId, Expectation> = expectations;
export const publicExports = new Set(Object.keys(ui));
const richEntry = "@ui-starter/ui/rich-content";
const optionalNames = Object.keys(richContent).map(name => richEntry + "#" + name);
const selectableExports = new Set([...publicExports, ...optionalNames]);

/** Inventory of selection evidence. The Playwright specs own the separate behavior evidence. */
export function selectionCoverage() {
    const changes = changedSources();
    const cases = briefs.map(({ id }) => {
        const rule = rules[id];
        const needsReview = reviewTriggers(rule, selectableExports, changes).length > 0;
        return { id, pattern: rule.pattern, components: rule.components, needsReview, evidence: rule.evidence };
    });
    const exports = [...publicExports].sort().map((name) => ({
        name,
        cases: cases.filter((item) => item.components.includes(name)).map(({ id }) => id),
    }));
    const optionalExports = optionalNames.map(name => ({ name, entryPoint: richEntry, cases: cases.filter(item => item.components.includes(name)).map(item => item.id) }));
    return { cases, exports, optionalExports };
}

function sourcePath(path: string): string {
    return fileURLToPath(new URL("../" + path, import.meta.url));
}

export function changedSources(): ReadonlySet<string> {
    const changed = new Set<string>();
    for (const [path, expected] of Object.entries(reviewedSources)) {
        const file = sourcePath(path);
        if (!existsSync(file)) {
            changed.add(path);
            continue;
        }
        const source = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
        if (createHash("sha256").update(source).digest("hex") !== expected) changed.add(path);
    }
    return changed;
}

export function validateCatalog(): void {
    if (new Set(briefs.map((brief) => brief.id)).size !== briefs.length) throw new Error("Duplicate case ID");
    for (const { id } of briefs) {
        const rule = rules[id];
        if (!rule || !patternChoices.includes(rule.pattern) || !rule.evidence.length || !rule.explanation) {
            throw new Error(id + ": incomplete grading key");
        }
        for (const name of rule.components) {
            if (!selectableExports.has(name)) throw new Error(id + ": missing public export " + name);
        }
        for (const path of rule.evidence) {
            if (!existsSync(sourcePath(path))) throw new Error(id + ": missing evidence " + path);
        }
    }
}

export function parseAnswers(input: unknown, cases: readonly Brief[]): Map<CaseId, Answer> {
    if (!input || typeof input !== "object" || !("answers" in input) || !Array.isArray(input.answers)) {
        throw new Error('Expected a JSON object containing an "answers" array');
    }
    const allowed = new Set<string>(cases.map((item) => item.id));
    const answers = new Map<CaseId, Answer>();
    for (const row of input.answers) {
        if (!row || typeof row !== "object" || typeof row.id !== "string" || !allowed.has(row.id)) {
            throw new Error("Unknown or missing case ID: " + String(row?.id));
        }
        const id = row.id as CaseId;
        if (answers.has(id)) throw new Error("Duplicate answer for " + id);
        const knownPattern = typeof row.pattern === "string" && patternChoices.includes(row.pattern);
        const namedExport = typeof row.component === "string" && row.component.trim().length > 0;
        const hasReason = typeof row.reason === "string" && row.reason.trim().length > 0;
        if (!knownPattern || !(namedExport || row.component === null) || !hasReason) {
            throw new Error(id + ": submit a listed pattern, an export name or null, and a nonempty reason");
        }
        answers.set(id, { id, pattern: row.pattern, component: row.component, reason: row.reason.trim() });
    }
    for (const { id } of cases) {
        if (!answers.has(id)) throw new Error("Missing answer for " + id);
    }
    return answers;
}

function reviewTriggers(rule: Expectation, exports: ReadonlySet<string>, changes: ReadonlySet<string>) {
    return [
        ...rule.evidence.filter((path) => changes.has(path)),
        ...(rule.watchExports ?? []).filter((name) => exports.has(name)),
        ...rule.components.filter((name) => !exports.has(name)),
    ];
}

export function scoreAnswers(
    input: unknown,
    cases: readonly Brief[] = briefs,
    exports: ReadonlySet<string> = selectableExports,
    changes: ReadonlySet<string> = changedSources(),
) {
    const answers = parseAnswers(input, cases);
    return cases.map(({ id }) => {
        const answer = answers.get(id)!;
        const rule = rules[id];
        const review = reviewTriggers(rule, exports, changes);
        const fitsComponent = answer.component === null
            ? rule.components.length === 0
            : rule.components.includes(answer.component);
        let verdict: Verdict = "match";
        let detail = rule.explanation;
        if (review.length) {
            verdict = "needs-review";
            detail = "Recheck the case against this package revision: " + review.join(", ");
        } else if (answer.component !== null && !exports.has(answer.component)) {
            verdict = "mismatch";
            detail = answer.component + " is not exported by @ui-starter/ui";
        } else if (answer.pattern !== rule.pattern || !fitsComponent) {
            verdict = "mismatch";
        }
        return {
            id, verdict, expected: { pattern: rule.pattern, components: rule.components },
            observed: answer, detail, evidence: rule.evidence,
        };
    });
}
