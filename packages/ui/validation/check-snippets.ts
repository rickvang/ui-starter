import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatDiagnosticsWithColorAndContext, getPreEmitDiagnostics, parseJsonConfigFileContent, readConfigFile, sys, createProgram } from "typescript";
import * as copyableSnippets from "../.storybook/copyable-snippets";
import * as storySnippets from "../.storybook/story-snippets";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const validationRoot = path.join(packageRoot, "validation");
const configPath = path.join(packageRoot, "tsconfig.json");
const configRead = readConfigFile(configPath, sys.readFile);
const diagnosticHost = {
    getCurrentDirectory: sys.getCurrentDirectory,
    getCanonicalFileName: (fileName: string) => fileName,
    getNewLine: () => sys.newLine,
};

if (configRead.error) {
    console.error(formatDiagnosticsWithColorAndContext([configRead.error], diagnosticHost));
    process.exitCode = 1;
} else {
    const config = parseJsonConfigFileContent(configRead.config, sys, packageRoot, undefined, configPath);
    const samples = new Map<string, string[]>();

    for (const [name, source] of Object.entries({ ...copyableSnippets, ...storySnippets })) {
        if (!name.endsWith("Snippet") || typeof source !== "string") continue;
        samples.set(source, [...(samples.get(source) ?? []), name]);
    }

    const scratch = mkdtempSync(path.join(validationRoot, ".snippet-check-"));

    try {
        const generatedFiles: string[] = [];
        const namesByFile = new Map<string, string[]>();
        let index = 0;
        for (const [source, names] of samples) {
            const generatedFile = path.join(scratch, `snippet-${index++}.tsx`);
            writeFileSync(generatedFile, `// Storybook exports: ${names.join(", ")}\n${source}`);
            generatedFiles.push(generatedFile);
            namesByFile.set(path.resolve(generatedFile), names);
        }

        const program = createProgram([...config.fileNames, ...generatedFiles], config.options);
        const generated = new Set(generatedFiles.map((file) => path.resolve(file)));
        const diagnostics = getPreEmitDiagnostics(program).filter(
            (diagnostic) => diagnostic.file && generated.has(path.resolve(diagnostic.file.fileName)),
        );

        if (diagnostics.length > 0) {
            for (const file of new Set(diagnostics.flatMap((diagnostic) => diagnostic.file ? [path.resolve(diagnostic.file.fileName)] : []))) {
                console.error(`\n${namesByFile.get(file)?.join(", ") ?? file}`);
            }
            console.error(formatDiagnosticsWithColorAndContext(diagnostics, diagnosticHost));
            process.exitCode = 1;
        } else {
            console.log(`Typechecked ${samples.size} unique copyable snippets against @ui-starter/ui.`);
        }
    } finally {
        rmSync(scratch, { recursive: true, force: true });
    }
}
