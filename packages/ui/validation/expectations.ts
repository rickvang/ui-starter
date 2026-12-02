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
        evidence: ["src/components/base/select.tsx", "src/components/base/select.stories.tsx"],
        explanation: "The native select commits one option as the form value.",
    },
    "ui-002": {
        pattern: "action-menu",
        components: ["ActionMenu"],
        evidence: ["src/components/navigation/action-menu.tsx", "src/components/navigation/action-menu.stories.tsx"],
        explanation: "Choose a command with the keyboard and invoke its callback.",
    },
    "ui-003": {
        pattern: "command-palette",
        components: ["CommandPalette"],
        evidence: ["src/components/modules/command-palette.tsx", "src/components/modules/command-palette.stories.tsx"],
        explanation: "Filter a command list, move the active result and invoke it or dismiss the dialog.",
    },
    "ui-004": {
        pattern: "text-entry",
        components: ["TextField"],
        evidence: ["src/components/base/text-field.tsx", "src/components/base/text-field.stories.tsx"],
        explanation: "TextField is a labeled native input and supports required, hint, and error states.",
    },
    "ui-005": {
        pattern: "long-text-entry",
        components: ["TextArea"],
        evidence: ["src/components/base/text-area.tsx", "src/components/base/text-area.stories.tsx"],
        explanation: "TextArea renders a labeled native textarea with the requested hint and error support.",
    },
    "ui-006": {
        pattern: "radio-group",
        components: ["RadioGroup"],
        evidence: ["src/components/base/radio.tsx", "src/components/base/radio.stories.tsx"],
        explanation: "RadioGroup uses named native radio inputs in a fieldset with one legend.",
    },
    "ui-007": {
        pattern: "checkbox",
        components: ["Checkbox"],
        evidence: ["src/components/base/checkbox.tsx", "src/components/base/checkbox.stories.tsx"],
        explanation: "Checkbox is a labeled, independently checked native checkbox and accepts disabled and required states.",
    },
    "ui-008": {
        pattern: "switch",
        components: ["Switch"],
        evidence: ["src/components/base/switch.tsx", "src/components/base/switch.stories.tsx"],
        explanation: "Switch exposes role=switch and aria-checked and reports each toggled boolean.",
    },
    "ui-009": {
        pattern: "form-group",
        components: ["FormGroup", "Fieldset"],
        evidence: ["src/components/modules/form-group.tsx", "src/components/base/fieldset.tsx", "src/components/modules/form-group.stories.tsx"],
        explanation: "FormGroup is a direct wrapper of Fieldset; both provide a legend, shared density, and a group-level alert.",
    },
    "ui-010": {
        pattern: "form",
        components: ["Form"],
        evidence: ["src/components/base/form.tsx", "src/components/base/form.stories.tsx"],
        explanation: "Form accepts pending and error props, exposes aria-busy and a form-level alert, and prevents browser submission while calling its handler.",
    },
    "ui-011": {
        pattern: "button",
        components: ["Button"],
        evidence: ["src/components/base/button.tsx", "src/components/base/button.stories.tsx"],
        explanation: "Button is a native keyboard-operable button with primary, secondary, ghost, danger, and disabled variants.",
    },
    "ui-012": {
        pattern: "status-badge",
        components: ["Badge"],
        evidence: ["src/components/base/badge.tsx", "src/components/base/badge.stories.tsx"],
        explanation: "Badge is a noninteractive span with neutral, success, warning, and danger treatments.",
    },
    "ui-013": {
        pattern: "inline-message",
        components: ["Message"],
        evidence: ["src/components/base/message.tsx", "src/components/base/message.stories.tsx"],
        explanation: "Message places titled supporting copy in the normal page flow and accepts a feedback tone.",
    },
    "ui-014": {
        pattern: "page-banner",
        components: ["Banner"],
        evidence: ["src/components/base/banner.tsx", "src/components/base/banner.stories.tsx"],
        explanation: "Banner announces danger as an alert, other tones as status, and shows a dismiss control when given a callback.",
    },
    "ui-015": {
        pattern: "toast",
        components: ["Toast"],
        evidence: ["src/components/base/toast.tsx", "src/components/base/toast.stories.tsx"],
        explanation: "Toast portals a controlled, placed status notice and exposes a close action; the caller owns its open lifetime.",
    },
    "ui-016": {
        pattern: "loading-indicator",
        components: ["Loader"],
        evidence: ["src/components/base/loader.tsx", "src/components/base/loader.stories.tsx"],
        explanation: "Loader exposes a labeled status region and the requested record, text, media, and circle shapes.",
    },
    "ui-017": {
        pattern: "empty-state",
        components: ["EmptyState"],
        evidence: ["src/components/base/empty-state.tsx", "src/components/base/empty-state.stories.tsx"],
        explanation: "EmptyState presents a title, explanatory body, and optional caller-provided action.",
    },
    "ui-018": {
        pattern: "modal-confirmation",
        components: ["Dialog"],
        evidence: ["src/components/layout/dialog.tsx", "src/components/layout/overlay-overview.stories.tsx"],
        explanation: "Dialog provides modal semantics, cancel/confirm callbacks, Escape and backdrop cancellation, initial Cancel focus, and focus return.",
    },
    "ui-019": {
        pattern: "side-drawer",
        components: ["Drawer"],
        evidence: ["src/components/layout/drawer.tsx", "src/components/layout/drawer.stories.tsx"],
        explanation: "Drawer is a full-height modal side panel with an Escape/Close route and opener focus restoration.",
    },
    "ui-020": {
        pattern: "slide-in-panel",
        components: ["SlideIn"],
        evidence: ["src/components/layout/slide-in.tsx", "src/components/layout/slide-in.stories.tsx"],
        explanation: "SlideIn keeps its panel bounded near the top-right, gives the body its own scrolling, and handles Close and Escape.",
    },
    "ui-021": {
        pattern: "bottom-sheet",
        components: ["BottomSheet"],
        evidence: ["src/components/layout/bottom-sheet.tsx", "src/components/layout/overlay-overview.stories.tsx"],
        explanation: "BottomSheet is a bottom-anchored modal with a capped, scrollable body and a close control.",
    },
    "ui-022": {
        pattern: "popover",
        components: ["Popover"],
        evidence: ["src/components/layout/popover.tsx", "src/components/layout/popover.stories.tsx"],
        explanation: "Popover anchors caller-supplied content to a trigger and asks to close on outside click or Escape without making the panel modal.",
    },
    "ui-023": {
        pattern: "tooltip",
        components: ["Tooltip"],
        evidence: ["src/components/layout/tooltip.tsx", "src/components/layout/tooltip.stories.tsx"],
        explanation: "Tooltip shows a visual label in a role=tooltip element on hover or focus and positions it within the viewport; aria-describedby is attached to a wrapper, so no trigger association is claimed.",
    },
    "ui-024": {
        pattern: "expandable-content",
        components: ["Expandable"],
        evidence: ["src/components/layout/expandable.tsx", "src/components/modules/expandable.stories.tsx"],
        explanation: "Expandable animates caller-controlled content and honors reduced motion; its surrounding button owns the state.",
    },
    "ui-025": {
        pattern: "wizard",
        components: [],
        evidence: ["src/components/patterns/wizard.stories.tsx", "src/components/navigation/steps.tsx", "src/index.ts"],
        watchExports: ["Wizard", "FormWizard"],
        explanation: "The Wizard story is a composition. Steps only displays progress; no exported control owns validation, retained answers, back/next, or final submission.",
    },
    "ui-026": {
        pattern: "tabs",
        components: ["Tabs"],
        evidence: ["src/components/navigation/tabs.tsx", "src/components/navigation/tabs.stories.tsx"],
        explanation: "Tabs exposes a tablist, selected tab state, and the matching content panel for peer sections on one surface.",
    },
    "ui-027": {
        pattern: "navigation-menu",
        components: ["Menu"],
        evidence: ["src/components/navigation/menu.tsx", "src/components/navigation/menu.stories.tsx"],
        explanation: "Menu renders destination buttons, marks the selected destination as current, and reports selection changes.",
    },
    "ui-028": {
        pattern: "breadcrumbs",
        components: ["Breadcrumb"],
        evidence: ["src/components/navigation/breadcrumb.tsx", "src/components/navigation/breadcrumb.stories.tsx"],
        explanation: "Breadcrumb labels the navigation landmark, links earlier locations, and renders the final location as text.",
    },
    "ui-029": {
        pattern: "in-page-navigation",
        components: ["Anchor"],
        evidence: ["src/components/navigation/anchor.tsx", "src/components/navigation/anchor.stories.tsx"],
        explanation: "Anchor renders a navigation list of href links suitable for jumping to page sections.",
    },
    "ui-030": {
        pattern: "pagination",
        components: ["Pagination"],
        evidence: ["src/components/navigation/pagination.tsx", "src/components/navigation/pagination.stories.tsx"],
        explanation: "Pagination renders current and numbered pages, disables boundary controls, and reports bounded page changes.",
    },
    "ui-031": {
        pattern: "form-submit",
        components: ["FormSubmit"],
        evidence: ["src/components/base/form.tsx", "src/components/base/form.stories.tsx"],
        explanation: "FormSubmit consumes the surrounding Form pending context and renders a submit button disabled while that context is pending.",
    },
    "ui-032": {
        pattern: "description-list",
        components: ["DescriptionList"],
        evidence: ["src/components/base/description-list.tsx", "src/components/base/description-list.stories.tsx"],
        explanation: "DescriptionList renders semantic dt/dd label-value pairs with stacked or horizontal layout and selectable alignment.",
    },
    "ui-033": {
        pattern: "detail-card",
        components: ["DetailCard"],
        evidence: ["src/components/modules/detail-card.tsx", "src/components/modules/detail-card.stories.tsx"],
        explanation: "DetailCard supplies the bounded record card, title, status badge, optional action slot, and body slot.",
    },
    "ui-034": {
        pattern: "data-table",
        components: ["Table"],
        evidence: ["src/components/modules/table/table.tsx", "src/components/modules/table/stories/overview.stories.tsx"],
        explanation: "Table aligns shared read-only record fields in columns, displays status cells, and supports selectable rows.",
    },
    "ui-035": {
        pattern: "table-find",
        components: ["Table"],
        evidence: ["src/components/modules/table/table.tsx", "src/components/modules/table/stories/find.stories.tsx"],
        explanation: "Table's searchable, filterable, sortable, and columnSettings flags provide the complete directory narrowing workflow.",
    },
    "ui-036": {
        pattern: "table-selection-actions",
        components: ["Table"],
        evidence: ["src/components/modules/table/table.tsx", "src/components/modules/table/table-parts.tsx", "src/components/modules/table/stories/select-and-act.stories.tsx"],
        explanation: "Table combines multi-select checkboxes, keyboard-operable row action menus, and bulk callbacks with the selected IDs.",
    },
    "ui-037": {
        pattern: "table-expansion",
        components: ["Table"],
        evidence: ["src/components/modules/table/table.tsx", "src/components/modules/table/stories/expand.stories.tsx", "src/components/modules/table/stories/wide-and-sticky.stories.tsx"],
        explanation: "Table can reveal row details and nested children, page long directories, and keep its header or name column sticky.",
    },
    "ui-038": {
        pattern: "app-shell",
        components: ["Shell"],
        evidence: ["src/components/modules/shell.tsx", "src/components/modules/shell.stories.tsx"],
        explanation: "Shell arranges caller-owned product, navigation, settings, header, help, account, and page content in four selectable frames.",
    },
    "ui-039": {
        pattern: "settings-screen",
        components: ["SettingsScreen"],
        evidence: ["src/components/modules/settings-screen.tsx", "src/components/modules/settings-screen.stories.tsx"],
        explanation: "SettingsScreen implements product/access editing, validation, and a name-confirmed onRemove callback. The caller supplies state and any persistence effect; Shell and navigation are separate.",
    },
    "ui-040": {
        pattern: "account-screen",
        components: ["AccountScreen"],
        evidence: ["src/components/modules/account-screen.tsx", "src/components/modules/account-screen.stories.tsx"],
        explanation: "AccountScreen implements profile, sign-in, notices, and name-confirmed removal flows through caller props and callbacks. It does not establish backend persistence.",
    },
    "ui-041": {
        pattern: "avatar",
        components: ["Avatar"],
        evidence: ["src/components/base/avatar.tsx", "src/components/base/avatar.stories.tsx"],
        explanation: "Avatar derives up to two uppercase initials from the name and renders them in a circular marker.",
    },
    "ui-042": {
        pattern: "filter-chip",
        components: ["FilterChip"],
        evidence: ["src/components/base/filter-chip.tsx", "src/components/base/filter-chip.stories.tsx"],
        explanation: "Each pill exposes its own pressed state and reports an independent filter change.",
    },
    "ui-043": {
        pattern: "removable-token",
        components: ["ValueTokens"],
        evidence: ["src/components/base/value-tokens.tsx", "src/components/base/value-tokens.stories.tsx"],
        explanation: "Each recipient has a named keyboard-operable remove action that reports its identity.",
    },
    "ui-044": {
        pattern: "split-button",
        components: ["SplitButton"],
        evidence: ["src/components/navigation/split-button.tsx", "src/components/navigation/split-button.stories.tsx"],
        explanation: "The primary operation and the menu trigger have separate targets, keyboard access and callbacks.",
    },
    "ui-045": {
        pattern: "mobile-destination-bar",
        components: ["DestinationNav"],
        evidence: ["src/components/navigation/destination-nav.tsx", "src/components/navigation/destination-nav.stories.tsx"],
        explanation: "Native links expose the current route, fixing the group to the bottom at mobile widths.",
    },
    "ui-046": {
        pattern: "table-view-options",
        components: ["Table"],
        evidence: ["src/components/modules/table/table.tsx", "src/components/modules/table/table-toolbar.tsx", "src/components/modules/table/table-menu.tsx", "src/components/modules/table/stories/find.stories.tsx"],
        explanation: "Table's columnSettings flag opens its staged checkbox menu for optional columns, with Apply, Reset, and outside/Escape dismissal. This chooser is table-specific, not a standalone generic menu export.",
    },
    "ui-047": {
        pattern: "roving-tabs",
        components: ["Tabs"],
        evidence: ["src/components/navigation/tabs.tsx", "src/components/navigation/tabs.stories.tsx"],
        explanation: "One tab is in the tab order. Left, Right, Home and End move selection and focus with a labelled panel.",
    },
    "ui-048": {
        pattern: "checkable-menu",
        components: ["ActionMenu"],
        evidence: ["src/components/navigation/action-menu.tsx", "src/components/navigation/action-menu.stories.tsx"],
        explanation: "Checked commands expose their independent states. Escape closes the standalone menu and returns focus.",
    },
    "ui-049": {
        pattern: "file-selection",
        components: ["FileField"],
        evidence: ["src/components/base/file-field.tsx", "src/components/base/file-field.stories.tsx"],
        explanation: "FileField composes Field with an uncontrolled native file input. The consumer receives the FileList.",
    },
    "ui-050": {
        pattern: "measured-progress",
        components: ["ProgressBar"],
        evidence: ["src/components/base/progress-bar.tsx", "src/components/base/progress-bar.stories.tsx"],
        explanation: "The native progress element can be indeterminate or expose a measured value and maximum.",
    },
    "ui-051": {
        pattern: "range-slider",
        components: ["Slider"],
        evidence: ["src/components/base/slider.tsx", "src/components/base/slider.stories.tsx"],
        explanation: "Slider uses a labelled native range input with min, max and step.",
    },
    "ui-052": {
        pattern: "date-range",
        components: ["DateRangeField"],
        evidence: ["src/components/modules/date-range-field.tsx", "src/components/modules/date-range-field.stories.tsx"],
        explanation: "The paired native date inputs enforce inclusive limits and show an ordering error without converting dates to instants.",
    },
    "ui-053": {
        pattern: "resize-panes",
        components: ["Splitter"],
        evidence: ["src/components/layout/splitter.tsx", "src/components/layout/splitter.stories.tsx"],
        explanation: "Splitter’s optional resize configuration adds a labelled, focusable separator with bounded pointer and keyboard adjustments.",
    },
    "ui-054": {
        pattern: "searchable-value",
        components: ["Combobox"],
        evidence: ["src/components/base/combobox.tsx", "src/components/base/combobox.stories.tsx"],
        explanation: "The combobox filters value suggestions, exposes the active option and reports the committed value.",
    },
    "ui-055": {
        pattern: "attachment-review",
        components: ["MediaGallery"],
        evidence: ["src/components/modules/media-gallery.tsx","src/components/patterns/review-attachments.stories.tsx"],
        explanation: "MediaGallery names and counts attachments, bounds navigation, and restores focus after the native enlarged view closes.",
    },
    "ui-056": {
        pattern: "segmented-setting",
        components: ["RadioGroup"],
        evidence: ["src/components/base/radio.tsx","src/components/base/radio.stories.tsx"],
        explanation: "RadioGroup with segmented appearance keeps one named native radio group with arrow keys and disabled options.",
    },
    "ui-057": {
        pattern: "conversation",
        components: ["Conversation"],
        evidence: ["src/components/modules/conversation.tsx","src/components/patterns/support-conversation.stories.tsx"],
        explanation: "Conversation provides the transcript, draft composer and status actions. The caller owns messages, delivery, errors and retry, as demonstrated in the local support pattern.",
    },
    "ui-075": {
        pattern: "edit-markdown-note",
        components: ["@ui-starter/ui/rich-content#MarkdownNoteEditor"],
        evidence: ["src/optional/rich-content/index.ts","src/optional/rich-content/markdown-note-editor.tsx","src/components/patterns/support-handoff.stories.tsx"],
        explanation: "The optional editor preserves the source draft, wraps the selected text, validates links and offers a separate reading preview.",
    },
    "ui-076": {
        pattern: "read-markdown-note",
        components: ["@ui-starter/ui/rich-content#MarkdownNote"],
        evidence: ["src/optional/rich-content/index.ts","src/optional/rich-content/markdown-note.tsx","src/optional/rich-content/note.stories.tsx"],
        explanation: "Import the reader from the optional rich-content entry point. It renders Markdown and uses the library’s syntax roles for JSON.",
    },
} satisfies Record<CaseId, Expectation>;
