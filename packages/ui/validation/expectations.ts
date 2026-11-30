import type { CaseId } from "./briefs";

export interface Expectation {
    pattern: string;
    /** Ready-made package exports satisfying the complete brief. An empty list is a capability gap. */
    components: readonly string[];
    evidence: readonly string[];
    explanation: string;
    /** These review leads trigger a fresh behavior check if the package starts exporting one. */
    watchExports?: readonly string[];
}

export const expectations = {
    "ui-001": {
        pattern: "single-select",
        components: ["Select"],
        evidence: ["src/components/base/select.tsx"],
        explanation: "A native select commits one option as a form value.",
    },
    "ui-002": {
        pattern: "action-menu",
        components: [],
        evidence: ["src/components/navigation/dropdown.tsx", "src/components/navigation/menu.tsx"],
        watchExports: ["ActionMenu", "DropdownMenu", "MenuButton"],
        explanation: "Dropdown discloses text labels. Menu selects navigation destinations. Neither supplies an invokable keyboard action menu.",
    },
    "ui-003": {
        pattern: "command-palette",
        components: [],
        evidence: ["src/index.ts"],
        watchExports: ["CommandPalette", "CommandMenu"],
        explanation: "The public API has no ready-made searchable command surface.",
    },
} satisfies Record<CaseId, Expectation>;
