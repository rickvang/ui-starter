import { readFileSync } from "node:fs";
import { getBriefs, patternChoices } from "./briefs";

const usage = "Usage: bun run packages/ui/validation/run.ts briefs [--pilot | --case ID] | score <answers.json|-> [--pilot | --case ID] | coverage";
const pilotPatterns = ["action-menu", "command-palette", "single-select"];
try {
    const [action, ...args] = process.argv.slice(2);
    const file = action === "score" ? args.shift() : undefined;
    const [filter, caseId] = args;
    if (args.length && !(filter === "--pilot" && args.length === 1) && !(filter === "--case" && args.length === 2 && caseId)) {
        throw new Error(usage);
    }
    const pool = getBriefs(filter === "--pilot");
    const cases = caseId ? pool.filter((brief) => brief.id === caseId) : pool;
    if (!cases.length) throw new Error("Unknown case ID: " + caseId);
    if (action === "briefs") {
        console.log(JSON.stringify({
            instructions: "Choose the best pattern and a ready-made @ui-starter/ui export satisfying the entire brief. Use null for a capability gap. Record answers before opening the grading key.",
            patterns: filter === "--pilot" ? pilotPatterns : patternChoices,
            format: { answers: [{ id: "<case ID>", pattern: "<listed pattern>", component: "<export or JSON null>", reason: "<your evidence>" }] },
            briefs: cases,
        }, null, 2));
    } else if (action === "score" && file) {
        const { scoreAnswers } = await import("./selection");
        const results = scoreAnswers(JSON.parse(readFileSync(file === "-" ? 0 : file, "utf8").replace(/^\uFEFF/, "")), cases);
        const counts = { match: 0, mismatch: 0, "needs-review": 0 };
        for (const result of results) counts[result.verdict]++;
        console.log(JSON.stringify({ mode: "advisory", counts, results }, null, 2));
    } else if (action === "coverage" && !args.length) {
        const { selectionCoverage } = await import("./selection");
        console.log(JSON.stringify(selectionCoverage(), null, 2));
    } else {
        throw new Error(usage);
    }
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
