import type { Meta, StoryObj } from "@storybook/react-vite";
import { libraryExportNote, templatesOverviewSnippet } from "../../../.storybook/story-snippets";
import { DocCodeSection, DocList, DocPage, DocSection } from "./doc";

const meta = {
    title: "Patterns/Overview",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Overview: Story = {
    render: () => (
        <DocPage title="Overview" intro="A module is a group of components that behaves as one unit. A pattern is a workflow that uses those units to finish a job. The shell is the module that stays put. Navigating domains changes the page inside it.">
            <DocCodeSection note={libraryExportNote} code={templatesOverviewSnippet} />
            <DocSection title="What to read">
                <DocList
                    items={[
                        {
                            title: "Modules",
                            body: "Shell, settings, account, forms, detail, and table. Each one has its own interaction.",
                        },
                        {
                            title: "Workflows",
                            body: "Navigating domains, switching organizations, product settings, account information, create a record, modifying a record, wizard, onboarding, and task management. Inline edit is a later way to change one fact. A workflow ends in a result, or explains why it cannot continue.",
                        },
                        {
                            title: "Navigating domains",
                            body: "Choosing a domain in the shell changes the page. Settings, help, and the account stay.",
                        },
                    ]}
                />
            </DocSection>
            <DocSection title="How to choose a workflow">
                <DocList
                    items={[
                        { title: "Another part of the product", body: "Use navigating domains. The shell stays, and the page inside changes." },
                        { title: "Another organization", body: "Use switching organizations. Pick it in the product slot. The domain menu stays, and the page shows that organization." },
                        { title: "The product's settings", body: "Use product settings. The screen holds the product, who can invite, and removing the product. The domain menu stays." },
                        { title: "The person's account", body: "Use account information. The screen holds the profile, the password, notices, and removing the account. The domain and the organization stay." },
                        { title: "One object", body: "Use create a record to make it. Use modifying a record to change it. Use a wizard when a later answer depends on an earlier one." },
                        { title: "First run", body: "Use onboarding to name the workspace and offer one invite." },
                        { title: "An exception in a shipment report", body: "Use Shipment investigation to narrow the grid by route and status, check its filtered total, and mark selected shipments for review." },
                        { title: "Files and folders", body: "Use Document Library to find a document and move it. Use Publication board when an editor needs to see the work in each status and move a card between columns." },
                        { title: "A repository report", body: "Use Repository Review to browse a hierarchy, compare latest-descendant revisions, prune branches by search, and inspect a selected file." },
                        { title: "Several carrier offers", body: "Use Carrier offer comparison to compare grouped criteria across carriers, add or reorder offers, and mark tied or missing values clearly." },
                        { title: "A queue", body: "Use task management to see status, open one item, and return." },
                        { title: "A set of numbers", body: "Use Compare shipment backlog for two series on a shared scale, including negative or unavailable measurements. Use the data table for precise values." },
                        { title: "Aging dispatch cohorts", body: "Use Dispatch health to read shipment age bands against booking cohorts, with each count shown against its cohort denominator." },
                        { title: "A file to import", body: "Use File intake to select, review, cancel, and retry. The application supplies upload or processing." },
                        { title: "People to include", body: "Use Recipient selection to search names, add them once, and remove them before sending." },
                        { title: "Evidence to inspect", body: "Use Review attachments to step through a shipment’s documents. Use Reading content for a report with cited evidence and a delivery log." },
                        { title: "Inspect a configuration file", body: "Use Configuration review for a file tree, read-only source, resizable desktop pane and a disclosure for metadata." },
                        { title: "Position a label on an artboard", body: "Use Dock label layout for individually positioned layers, a selection inspector and zoom." },
                        { title: "Triage an incident", body: "Use Incident triage to filter the queue and inspect a selected incident beside it or in a mobile sheet." },
                        { title: "A support handoff", body: "Use Support handoff to edit and preview a formatted note, review an attachment, or confirm a dictated draft before sending." },
                        { title: "A support reply", body: "Use Support conversation for a transcript, multiline reply, and local examples of stopping, failing, and retrying a response." },
                        { title: "Workspace administration", body: "Use grouped side destinations and featured links to reach real settings sections on desktop and mobile." },
                        { title: "A support guide", body: "Use Page guide authoring to add, select, edit, reorder, and preview content blocks. Markdown editing is available through the optional rich-content entry." },
                        { title: "A message inbox", body: "Use Message inbox to keep a selectable thread list beside the reading pane and preserve a separate reply draft for each conversation." },
                        { title: "A reporting window", body: "Use Reporting period to filter deliveries between two inclusive calendar dates." },
                        { title: "An appointment window", body: "Use Appointment window to choose local dates and wall-clock times, confirm a snapshot, then start an app-owned timer. Later edits remain a draft until confirmed." },
                        { title: "Find a workshop and plan study time", body: "Use Workshop planning for a searchable course catalog, a syllabus, a start date, weekly pace and a saved finish date." },
                        { title: "Frequent workspace destinations", body: "Use Workspace navigation for a mobile destination bar and a desktop side navigation that preserve real links." },
                        { title: "A path and the work it implies", body: "Use planning. A journey names friction. A story map slices the first release." },
                    ]}
                />
            </DocSection>
        </DocPage>
    ),
};
