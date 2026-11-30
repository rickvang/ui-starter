import { readFileSync } from "node:fs";
import { getBriefs, patternChoices } from "./briefs";

const usage = "Usage: bun run packages/ui/validation/run.ts briefs [--pilot] | score <answers.json|-> [--pilot]";
try {
    const [action, ...args] = process.argv.slice(2);
    const pilot = args.includes("--pilot");
    const positional = args.filter((arg) => arg !== "--pilot");
    if (args.length - positional.length > 1) throw new Error(usage);
    const cases = getBriefs(pilot);
    if (action === "briefs" && !positional.length) {
        console.log(JSON.stringify({
            instructions: "Choose the best pattern and a ready-made @ui-starter/ui export satisfying the entire brief. Use null for a capability gap. Record answers before opening the grading key.",
            patterns: patternChoices, format: { answers: [{ id: "<case ID>", pattern: "<listed pattern>", component: "<export or JSON null>", reason: "<your evidence>" }] },
            briefs: cases,
        }, null, 2));
    } else if (action === "score" && positional.length === 1) {
        const { scoreAnswers } = await import("./selection");
        const file = positional[0] === "-" ? 0 : positional[0];
        const results = scoreAnswers(JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")), cases);
        const counts = { match: 0, mismatch: 0, "needs-review": 0 };
        for (const result of results) counts[result.verdict]++;
        console.log(JSON.stringify({ mode: "advisory", counts, results }, null, 2));
    } else {
        throw new Error(usage);
    }
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
