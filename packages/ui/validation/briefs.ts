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
    { id: "ui-004", task: "An edit form needs a labeled, single-line field for a project name. The field must accept normal text input and report a required-value error." },
    { id: "ui-005", task: "A form needs a labeled, multi-line field for a project description, with a hint and an inline validation error." },
    { id: "ui-006", task: "A person chooses exactly one access level from three labeled options. The options should be announced as one related choice group." },
    { id: "ui-007", task: "A person can independently agree to a policy. The labeled control must submit a checked value and support a disabled state." },
    { id: "ui-008", task: "A person turns email notices on or off immediately. The labeled control should expose its current on/off state and report changes." },
    { id: "ui-009", task: "An access form groups several related fields under one visible section title, applies one density to its contents, and can show a group-level error." },
    { id: "ui-010", task: "A settings form accepts caller-supplied pending and error state, reports pending submission accessibly, shows the supplied form-level error, and calls the submit handler. The caller supplies its own submit button." },
    { id: "ui-011", task: "A toolbar needs one keyboard-operable action with primary, secondary, quiet, and destructive visual treatments plus a disabled state." },
    { id: "ui-012", task: "A compact, noninteractive label marks each record as neutral, successful, warning, or dangerous. It is only a status indicator." },
    { id: "ui-013", task: "After saving a form, show a success message beside the work with a title and supporting text; it should remain in the page flow." },
    { id: "ui-014", task: "Show a page-level notice with a title and body, announce danger as an alert, and optionally let the person dismiss it." },
    { id: "ui-015", task: "After an action completes, show a brief screen-edge notice with a title, status announcement, placement choice, and a close callback. The caller controls when it opens and closes." },
    { id: "ui-016", task: "While records are loading, show a labeled status indicator and choose a record, text, media, or circular placeholder shape." },
    { id: "ui-017", task: "When a directory has no records yet, explain the empty state and optionally offer a caller-provided next action." },
    { id: "ui-018", task: "Before deleting a project, present a short modal confirmation with Cancel and a confirm action. Escape and backdrop clicks cancel; focus returns to the opener after closing." },
    { id: "ui-019", task: "Inspect a member's details beside the still-visible list in a full-height side panel. Close and Escape return focus to the opener." },
    { id: "ui-020", task: "Open a quick edit panel near the top-right without taking the full height. It has a title, scrollable body, close control, and Escape handling." },
    { id: "ui-021", task: "On a narrow screen, show a modal task panel that rises from the bottom, caps its height, and closes from its close control or Escape." },
    { id: "ui-022", task: "Attach a small filter panel to its trigger while keeping the page usable. Outside click and Escape request that the panel close." },
    { id: "ui-023", task: "Give a focused or hovered control a short, noninteractive visual hint with a tooltip role, placed within the viewport." },
    { id: "ui-024", task: "An existing accessible button already owns the open state. Animate its extra content between hidden and shown, with a reduced-motion option; the content should not implement its own trigger." },
    { id: "ui-025", task: "A project creation flow has dependent steps, validates each step before advancing, retains answers, supports Back and Next, and submits only after review. The request is for one ready-made exported control, not a story to copy." },
    { id: "ui-026", task: "Switch between peer sections on the same page. Each section has its own content, the active item is exposed as a tab, and the selected panel updates." },
    { id: "ui-027", task: "Choose among a few app destinations in a persistent vertical navigation area. Each item is keyboard operable, marks the current destination, and reports the chosen value." },
    { id: "ui-028", task: "Show the current location in a hierarchy such as Projects / North / Members. Earlier locations are links and the last location is plain current-page text." },
    { id: "ui-029", task: "Provide a compact list of links that jump to named sections within the current long page." },
    { id: "ui-030", task: "Move through a known number of result pages. Show the current page, disable Previous/Next at the ends, and report a page change to the caller." },
    { id: "ui-031", task: "Inside an existing package form, the submit control should use its pending state and disable itself while submission is in progress. The application supplies the button text." },
    { id: "ui-032", task: "Render the fields of one read-only record as semantic label/value pairs, with stacked or side-by-side layouts and a choice of value alignment." },
    { id: "ui-033", task: "Present one record in a bounded card with a title, status badge, optional header action, and caller-supplied body content." },
    { id: "ui-034", task: "A directory contains many records with the same fields. Show aligned columns, status cells, and a selectable row; record content stays read-only." },
    { id: "ui-035", task: "A directory needs live text search, an optional status filter with draft/apply/reset behavior, sortable columns, and optional column visibility settings." },
    { id: "ui-036", task: "A directory workflow needs checkboxes for multiple records, a page-level selection control, per-row keyboard-invokable actions, and bulk actions that receive the selected IDs." },
    { id: "ui-037", task: "Rows can have nested child records and reveal additional details beneath the parent. The directory is paged and may keep its header or first column sticky." },
    { id: "ui-038", task: "Place caller-owned product, navigation, settings, header, help, and account elements around changing page content in a reusable app frame. Choose the shell layout that puts navigation in a full-height side area." },
    { id: "ui-039", task: "Build a product-settings screen with supplied product facts, access controls, and a destructive removal flow that asks for the product name before invoking a caller callback. Do not imply backend persistence." },
    { id: "ui-040", task: "Build a personal account screen with supplied profile facts, sign-in password changes, notice preferences, and name-confirmed removal through a caller callback. Do not imply backend persistence." },
    { id: "ui-041", task: "Show a compact circular identity marker that derives up to two uppercase initials from a supplied person's name. No photo or upload behavior is required." },
    { id: "ui-042", task: "A filter row needs compact pill-shaped options that can each be selected independently, expose their current selected state, and allow several active filters." },
    { id: "ui-043", task: "Show a recipient as a compact token with a keyboard-reachable remove control that calls back with the specific recipient to remove." },
    { id: "ui-044", task: "A compact pill has a primary operation and a separate adjacent secondary-action trigger. Each operation has its own callback and keyboard access." },
    { id: "ui-045", task: "On a phone, keep a destination bar fixed to the bottom across route changes. Each item must be a real route link and expose which route is current." },
    { id: "ui-046", task: "In a records table, let people open a popup checklist for optional columns, stage several choices, Apply them, Reset to all columns, or dismiss without applying." },
    { id: "ui-047", task: "A tablist must keep one tab stop and use Left/Right Arrow to move focus and selection between tabs, following the roving-tabindex pattern." },
    { id: "ui-048", task: "On a map, a View options button opens a popup. Keyboard users can toggle two independent map layers, hear each item's checked state, and return focus to the trigger on Escape. The control must work without rendering a table." },
] as const;

export type CaseId = (typeof briefs)[number]["id"];
export const patternChoices: readonly string[] = [
    "action-menu", "command-palette", "single-select", "text-entry", "long-text-entry", "radio-group", "checkbox", "switch",
    "form-group", "form", "form-submit", "button", "status-badge", "inline-message", "page-banner", "toast", "loading-indicator",
    "empty-state", "modal-confirmation", "side-drawer", "slide-in-panel", "bottom-sheet", "popover", "tooltip",
    "expandable-content", "wizard", "tabs", "navigation-menu", "breadcrumbs", "in-page-navigation", "pagination",
    "description-list", "detail-card", "data-table", "table-find", "table-selection-actions",
    "table-expansion", "app-shell", "settings-screen", "account-screen", "avatar", "filter-chip",
    "removable-token", "split-button", "mobile-destination-bar", "table-view-options", "roving-tabs", "checkable-menu",
];
export const pilotIds: ReadonlySet<CaseId> = new Set(["ui-001", "ui-002", "ui-003"]);

export function getBriefs(pilot: boolean) {
    return pilot ? briefs.filter((brief) => pilotIds.has(brief.id)) : [...briefs];
}
