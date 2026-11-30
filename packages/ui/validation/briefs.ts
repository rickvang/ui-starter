/** Public evaluation prompts. Keep the grading key out of the briefs output. */
export const briefs = [
    {
        id: "ui-001",
        task: 'A request says “add a dropdown” to an edit form. The operator sets exactly one of six fixed statuses and saves that value.',
    },
    {
        id: "ui-002",
        task: 'A request says “add a dropdown” to the toolbar. Opening it must let a keyboard user focus and invoke either Rename or Duplicate.',
    },
    {
        id: "ui-003",
        task: 'A request says “add a dropdown” for dozens of commands. A user must type part of a command name, navigate the matches, and run one.',
    },
] as const;

export type CaseId = (typeof briefs)[number]["id"];
export const patternChoices: readonly string[] = ["action-menu", "command-palette", "single-select"];
export const pilotIds: ReadonlySet<CaseId> = new Set(["ui-001", "ui-002", "ui-003"]);

export function getBriefs(pilot: boolean) {
    return pilot ? briefs.filter((brief) => pilotIds.has(brief.id)) : [...briefs];
}
