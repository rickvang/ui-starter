import ts from "typescript";
import * as copyable from "./copyable-snippets";
import * as curated from "./story-snippets";

const snippetModules: Record<string, Record<string, unknown>> = {
    "copyable-snippets": copyable,
    "story-snippets": curated,
};

/** Associate a consumer example with the CSF export that actually shows it. */
export function consumerExamples(file: ts.SourceFile): Map<string, string> {
    const bindings = new Map<string, string>();
    for (const statement of file.statements) {
        if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
        const path = statement.moduleSpecifier.text.match(/(?:^|\/)\.storybook\/(copyable-snippets|story-snippets)$/);
        const names = statement.importClause?.namedBindings;
        if (!path || !names || !ts.isNamedImports(names)) continue;
        for (const specifier of names.elements) {
            const code = snippetModules[path[1]][(specifier.propertyName ?? specifier.name).text];
            if (typeof code === "string") bindings.set(specifier.name.text, code);
        }
    }

    function readExample(node: ts.Node): string | undefined {
        if (ts.isJsxAttribute(node) && node.name.getText(file) === "code" && node.initializer && ts.isJsxExpression(node.initializer)) {
            const value = node.initializer.expression;
            if (value && ts.isIdentifier(value)) return bindings.get(value.text);
        }
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && ["docsFromSnippet", "copyableDocs"].includes(node.expression.text)) {
            const value = node.arguments[0];
            if (value && ts.isIdentifier(value)) return bindings.get(value.text);
        }
        return ts.forEachChild(node, readExample);
    }

    const examples = new Map<string, string>();
    for (const node of file.statements) {
        if (!ts.isVariableStatement(node) || !node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;
        for (const declaration of node.declarationList.declarations) {
            if (!ts.isIdentifier(declaration.name) || !declaration.initializer) continue;
            const example = readExample(declaration.initializer);
            if (example) examples.set(declaration.name.text, example);
        }
    }
    return examples;
}

/** Storybook can extract only the wrapper when a story renders a local example by name. */
export function localRenderSource(file: ts.SourceFile, snippet?: string): string | undefined {
    const match = snippet?.match(/=>\s*<([A-Z]\w*)\s*\/>;?\s*$/);
    if (!match) return;
    const implementation = file.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === match[1]);
    return implementation?.getText(file);
}
