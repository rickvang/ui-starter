/** Curated copy-paste examples keyed by Storybook area. Keep aligned with default stories. */

import {
    catalogSetupSnippet,
    copyableDocs,
    libraryExportNote,
    librarySnippet,
    membersTableSnippet,
    moduleSnippet,
    patternSnippet,
    projectFormSnippet,
} from "./copyable-snippets";

export { appointmentWindowNote, appointmentWindowSnippet, boundedInitialCalendarSnippet, calendarSnippet, deadlineTimerSnippet, multipleCalendarSnippet, rtlCalendarSnippet, singleCalendarSnippet, timerSnippet } from "./date-time-examples";

export { emptyMediaGallerySnippet, mediaGallerySnippet, reviewAttachmentsSnippet, singleMediaGallerySnippet } from "./media-examples";

export { catalogSetupSnippet, compositionNote, copyableDocs, drawerCompositionSnippet, libraryExportNote, membersTableSnippet } from "./copyable-snippets";

export function docsFromSnippet(code: string) {
    return {
        parameters: {
            docs: copyableDocs(code, libraryExportNote),
        },
    };
}

export const avatarSnippet = librarySnippet("Avatar", '<Avatar name="Alex Kim" />', "MemberAvatar");

export const badgeSnippet = librarySnippet('Badge', '<Badge variant="success">Active</Badge>', "StatusBadge");

export const checkboxSnippet = librarySnippet(
    "Checkbox",
    '<Checkbox label="Email me when someone joins" defaultChecked />',
    "NotifyCheckbox",
);

export const descriptionListSnippet = librarySnippet(
    "DescriptionList",
    `<DescriptionList
    items={[
        { label: "Owner", value: "Alex Kim" },
        { label: "Region", value: "North America" },
    ]}
/>`,
    "ProjectFacts",
);

export const detailGroupSnippet = librarySnippet(
    "DescriptionList, DetailGroup",
    `<DetailGroup title="Profile">
    <DescriptionList
        items={[
            { label: "Role", value: "Owner" },
            { label: "Lives in", value: "Hangzhou" },
        ]}
        layout="horizontal"
        align="start"
    />
</DetailGroup>`,
    "ProfileDetailGroup",
);

export const fieldSnippet = librarySnippet(
    "Field",
    `<Field label="Project name" hint="Shown on the project home." htmlFor="project-name">
    <input id="project-name" className="rounded-md border border-line bg-canvas px-spacing-03 py-spacing-02 text-sm" />
</Field>`,
    "ProjectNameField",
);

export const fieldsetSnippet = librarySnippet(
    "Fieldset, TextField",
    `<Fieldset title="Project" className="w-full max-w-md">
    <TextField label="Project name" defaultValue="Studio" />
</Fieldset>`,
    "ProjectFieldset",
);

export const loaderSnippet = librarySnippet('Loader', '<Loader label="Loading members" />', "MembersLoader");

export const emptyStateSnippet = librarySnippet(
    "EmptyState, Button",
    `<EmptyState title="No members yet" action={<Button>Invite</Button>}>
    Invite someone to get started.
</EmptyState>`,
    "EmptyMembers",
);

export const messageSnippet = librarySnippet(
    "Message",
    `<Message tone="success" title="Product saved">
    The name and description are kept.
</Message>`,
    "SaveMessage",
);

export const bannerSnippet = librarySnippet(
    "Banner",
    `<Banner title="Scheduled maintenance">
    The catalog will pause on Saturday from 2 to 4.
</Banner>`,
    "MaintenanceBanner",
);

export const toastSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Toast } from "@ui-starter/ui";

export function SavedToast() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Save</Button>
      <Toast open={open} title="Product saved" tone="success" onDismiss={() => setOpen(false)}>
        The name and description are kept.
      </Toast>
    </>
  );
}`;

export const radioSnippet = librarySnippet(
    "RadioGroup",
    `<RadioGroup
    label="Default role"
    defaultValue="member"
    options={[
        { value: "member", label: "Member" },
        { value: "admin", label: "Admin" },
    ]}
/>`,
    "DefaultRoleRadio",
);

export const selectSnippet = librarySnippet(
    "Select",
    `<Select
    label="Region"
    defaultValue="north"
    options={[
        { value: "north", label: "North" },
        { value: "south", label: "South" },
    ]}
/>`,
    "RegionSelect",
);

export const switchSnippet = librarySnippet(
    "Switch",
    '<Switch label="Allow invites" defaultChecked />',
    "InvitesSwitch",
);

export const textAreaSnippet = librarySnippet(
    "TextArea",
    '<TextArea label="Description" defaultValue="The design system for North." />',
    "ProjectDescription",
);

export const textFieldSnippet = librarySnippet(
    "TextField",
    '<TextField label="Project name" hint="Shown on the project home screen." />',
    "ProjectName",
);

export const progressBarSnippet = librarySnippet(
    "ProgressBar",
    '<>\n    <ProgressBar label="Importing members" />\n    <ProgressBar label="Processing records" value={42} />\n</>',
    "ImportProgress",
);

export const requiredFileFieldSnippet = librarySnippet(
    "FileField",
    '<FileField label="Choose a source file" accept=".csv,text/csv" required error="Select a file to continue." hint="CSV files up to 10 MB." />',
    "RequiredSourceFile",
);

export const frequencySliderSnippet = librarySnippet(
    "Slider",
    '<Slider label="Notification frequency" min={1} max={10} defaultValue={4} hint="Choose a value from 1 to 10." />',
    "NotificationFrequency",
);

export const sliderSnippet = librarySnippet(
    "Slider",
    '<Slider label="Volume" min={0} max={100} defaultValue={65} />',
    "VolumeControl",
);

export const fileFieldSnippet = librarySnippet(
    "FileField",
    '<FileField label="Choose a CSV file" accept=".csv,text/csv" hint="CSV files up to 10 MB." />',
    "CsvUploadField",
);

export const fileIntakeSnippet = `${catalogSetupSnippet}
import { useEffect, useRef, useState } from "react";
import { Badge, Button, FileField, ProgressBar } from "@ui-starter/ui";

// Pattern composition — this example simulates local processing only.
export function FileIntake() {
    const [file, setFile] = useState<File | null>(null);
    const [progress, setProgress] = useState<number | undefined>();
    const [status, setStatus] = useState<"idle" | "running" | "cancelled" | "complete">("idle");
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearInterval(timer.current), []);

    function start() {
        if (!file) return;
        window.clearInterval(timer.current);
        setProgress(0);
        setStatus("running");
        let next = 0;
        timer.current = window.setInterval(() => {
            next += 25;
            setProgress(next);
            if (next >= 100) {
                window.clearInterval(timer.current);
                setStatus("complete");
            }
        }, 250);
    }

    function cancel() {
        window.clearInterval(timer.current);
        setStatus("cancelled");
    }

    return (
        <div className="flex max-w-xl flex-col gap-spacing-05">
            <FileField label="Choose a file" accept=".csv,text/csv" onChange={(event) => { window.clearInterval(timer.current); setFile(event.currentTarget.files?.[0] ?? null); setProgress(undefined); setStatus("idle"); }} />
            {file && <p className="text-sm text-ink">Selected: {file.name}</p>}
            {status === "running" && <ProgressBar label="Importing file" value={progress} />}
            {status === "complete" && <Badge variant="success">File imported locally</Badge>}
            {status === "cancelled" && <p role="status" className="text-sm text-muted">Import cancelled. You can try again.</p>}
            <div className="flex flex-wrap gap-spacing-03">
                <Button disabled={!file || status === "running"} onClick={start}>{status === "cancelled" ? "Retry import" : "Start import"}</Button>
                {status === "running" && <Button variant="secondary" onClick={cancel}>Cancel import</Button>}
            </div>
        </div>
    );
}`;

export const anchorSnippet = librarySnippet(
    "Anchor",
    `<Anchor
    items={[
        { href: "#overview", label: "Overview" },
        { href: "#members", label: "Members" },
    ]}
/>`,
    "SectionAnchor",
);

export const breadcrumbSnippet = librarySnippet(
    "Breadcrumb",
    `<Breadcrumb
    items={[
        { label: "North", href: "/" },
        { label: "Members", href: "/members" },
    ]}
/>`,
    "MembersBreadcrumb",
);

export const dropdownSnippet = librarySnippet(
    "Dropdown",
    `<Dropdown label="Actions" items={["Edit", "Remove"]} />`,
    "RowActionsDropdown",
);

export const actionMenuSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { ActionMenu } from "@ui-starter/ui";

export function ProjectActions() {
    const [showLabels, setShowLabels] = useState(false);
    const [result, setResult] = useState("Choose an action.");

    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <ActionMenu
                label="Project actions"
                items={[
                    { kind: "action", id: "rename", label: "Rename", onSelect: () => setResult("Rename project") },
                    { kind: "action", id: "duplicate", label: "Duplicate", onSelect: () => setResult("Duplicate project") },
                    { kind: "checkable", id: "labels", label: "Show labels", checked: showLabels, onCheckedChange: setShowLabels },
                ]}
            />
            <p role="status" className="text-sm text-muted">{showLabels ? "Labels are visible." : result}</p>
        </div>
    );
}`;

export const commandPaletteSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { CommandPalette } from "@ui-starter/ui";

export function WorkspaceCommands() {
    const [result, setResult] = useState("No command has run.");
    const commands = [
        { id: "create-project", label: "Create project", onSelect: () => setResult("Create project") },
        { id: "invite-member", label: "Invite member", keywords: ["people"], onSelect: () => setResult("Invite member") },
    ];

    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <CommandPalette commands={commands} />
            <p role="status" className="text-sm text-muted">{result}</p>
        </div>
    );
}`;

export const menuSnippet = librarySnippet(
    "Menu",
    `<nav aria-label="Account">
    <Menu items={[
        { value: "profile", label: "Profile" },
        { value: "sign-out", label: "Sign out" },
    ]} />
</nav>`,
    "AccountMenu",
);

export const paginationSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Pagination } from "@ui-starter/ui";

export function MembersPagination() {
    const [page, setPage] = useState(2);

    return <Pagination total={8} page={page} onPageChange={setPage} />;
}`;

export const stepsSnippet = librarySnippet(
    "Steps",
    `<Steps
    current={1}
    items={[
        "Project",
        "Members",
        "Review",
    ]}
/>`,
    "OnboardingSteps",
);

export const tabsSnippet = librarySnippet(
    "Tabs",
    `<Tabs
    defaultValue="members"
    items={[
        { value: "members", label: "Members", content: "Alex Kim, Jordan Lee" },
        { value: "settings", label: "Settings", content: "Project name and access." },
    ]}
/>`,
    "ProjectTabs",
);

export const drawerSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Drawer } from "@ui-starter/ui";

export function MemberDrawer() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Open</Button>
      <Drawer open={open} title="Alex Kim" onClose={() => setOpen(false)}>
        <p className="text-sm text-ink">Role, access, and the last visit.</p>
      </Drawer>
    </>
  );
}`;

export const bottomSheetSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, BottomSheet } from "@ui-starter/ui";

export function StatusSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Filters</Button>
      <BottomSheet open={open} title="Status" onClose={() => setOpen(false)}>
        <p className="text-sm text-ink">Active and invited stay in the list.</p>
      </BottomSheet>
    </>
  );
}`;

export const popoverSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Popover } from "@ui-starter/ui";

export function StatusPopover() {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      open={open}
      title="Status"
      trigger={<Button variant="secondary" onClick={() => setOpen((current) => !current)}>Filter</Button>}
      onClose={() => setOpen(false)}
    >
      <p className="text-sm text-ink">Active and invited stay in the list.</p>
    </Popover>
  );
}`;

export const tooltipSnippet = librarySnippet(
    "Button, Tooltip",
    `<Tooltip label="Shown on the project home.">
    <Button variant="ghost">Why we ask</Button>
</Tooltip>`,
    "FieldHint",
);

export const expandableSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, DetailCard, Expandable } from "@ui-starter/ui";

export function MemberMore() {
  const [open, setOpen] = useState(false);

  return (
    <DetailCard
      title="Alex Kim"
      status="Active"
      statusVariant="success"
      action={<Button variant="secondary" onClick={() => setOpen((current) => !current)}>{open ? "Less" : "More"}</Button>}
    >
      <p>Owner</p>
      <Expandable open={open}>
        <p className="pt-spacing-03">Last visit was today. Can invite members. North team.</p>
      </Expandable>
    </DetailCard>
  );
}`;

export const placeholderSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Loader, Placeholder } from "@ui-starter/ui";

export function MemberResult() {
  const [ready, setReady] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setReady(true)} disabled={ready}>Show content</Button>
      <Placeholder ready={ready} placeholder={<Loader label="Loading member" />}>
        <p>Alex Kim, owner. Last visit today.</p>
      </Placeholder>
    </>
  );
}`;

export const dialogSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Dialog } from "@ui-starter/ui";

export function RemoveProductDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Remove</Button>
      <Dialog
        open={open}
        title="Remove North"
        confirmLabel="Remove"
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      >
        Removing the product deletes its projects. This cannot be undone.
      </Dialog>
    </>
  );
}`;

export const dividerSnippet = librarySnippet("Divider", '<Divider />', "SectionDivider");

export const flexSnippet = librarySnippet(
    "Badge, Button, Flex",
    `<Flex gap="md">
    <Badge variant="success">Active</Badge>
    <Button variant="secondary">Edit</Button>
</Flex>`,
    "StatusRow",
);

export const gridSnippet = librarySnippet(
    "Badge, Grid",
    `<Grid columns={3}>
    <Badge variant="neutral">Draft</Badge>
    <Badge variant="success">Active</Badge>
    <Badge variant="warning">Review</Badge>
</Grid>`,
    "StatusGrid",
);

export const masonrySnippet = librarySnippet(
    "Masonry, Message",
    `<Masonry>
    <Message title="Saved" tone="success">North saved your changes.</Message>
    <Message title="Review required" tone="danger">A review is needed before publishing.</Message>
</Masonry>`,
    "NoticeMasonry",
);

export const spaceSnippet = librarySnippet(
    "Button, Space",
    `<Space gap="md">
    <Button>Save</Button>
    <Button variant="secondary">Cancel</Button>
</Space>`,
    "FormActionsSpace",
);

export const splitterSnippet = librarySnippet(
    "Splitter",
    `<Splitter
    start={<div>Members</div>}
    end={<div>Details</div>}
/>`,
    "MembersSplitter",
);

export const cardSnippet = librarySnippet(
    "Card",
    `<Card>
    <h2 className="text-sm font-semibold">North team</h2>
    <p className="text-sm text-muted">Three members. Last visit today.</p>
</Card>`,
    "TeamCard",
);

export const panelSnippet = patternSnippet(
    "Card",
    `<Card>
    <h2 className="text-sm font-semibold">North</h2>
    <Card variant="quiet">
        <p className="text-sm font-medium">Alex Kim</p>
        <p className="text-sm text-muted">Owner</p>
    </Card>
</Card>`,
    "NorthPanel",
);

export const emptyContainerSnippet = patternSnippet(
    "Card, EmptyState, Button",
    `<Card>
    <EmptyState title="No members yet" action={<Button>Invite</Button>}>
        Invite someone to get started.
    </EmptyState>
</Card>`,
    "EmptyMembersPanel",
);

export const metricsSnippet = patternSnippet(
    "Card",
    `<Card>
    <Card variant="quiet">
        <p className="text-xs text-muted">Active</p>
        <p className="text-lg font-semibold">24</p>
    </Card>
    <Card variant="quiet">
        <p className="text-xs text-muted">Overdue</p>
        <p className="text-lg font-semibold">4</p>
    </Card>
</Card>`,
    "VisitsPanel",
);

export const keyValueSnippet = patternSnippet(
    "Card, DescriptionList",
    `<Card>
    <DescriptionList
        items={[
            { label: "Owner", value: "Alex Kim" },
            { label: "Region", value: "North America" },
        ]}
    />
</Card>`,
    "NorthFacts",
);

export const articleRowSnippet = patternSnippet(
    "Card",
    `<Card>
    <div className="flex gap-spacing-04">
        <Card>Note</Card>
        <Card>Update</Card>
        <Card>Post</Card>
    </div>
</Card>`,
    "NotesRow",
);

export const articleGridSnippet = patternSnippet(
    "Card",
    `<Card>
    <div className="grid gap-spacing-04 sm:grid-cols-2">
        <Card>Note</Card>
        <Card>Update</Card>
        <Card>Post</Card>
        <Card>Brief</Card>
    </div>
</Card>`,
    "NotesGrid",
);

export const stackSnippet = librarySnippet(
    "Stack, TextField",
    `<Stack gap="md">
    <TextField label="Project name" />
    <TextField label="Region" />
</Stack>`,
    "ProjectStack",
);

export const layoutSnippet = `${catalogSetupSnippet}
import { Layout } from "@ui-starter/ui";

// Layout frames are exported; fill header, sider, and children for your shell.
export function AppLayout() {
  return (
    <Layout header={<header>North</header>} sider={<nav>Menu</nav>}>
      <main className="p-spacing-05">Page content</main>
    </Layout>
  );
}`;

export const formSummarySnippet = projectFormSnippet;

export const formPendingSnippet = librarySnippet(
    "Fieldset, Form, FormSubmit, TextField",
    `<Form label="Project" onSubmit={() => undefined} pending>
    <Fieldset title="Project" className="w-full max-w-md">
        <TextField label="Project name" defaultValue="Studio" />
        <FormSubmit>Save</FormSubmit>
    </Fieldset>
</Form>`,
    "SavingProjectForm",
);

export const slideInSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, SlideIn, TextField } from "@ui-starter/ui";

export function InviteSlideIn() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Invite</Button>
      <SlideIn open={open} title="Invite" onClose={() => setOpen(false)}>
        <TextField label="Email" type="email" />
        <Button>Send</Button>
      </SlideIn>
    </>
  );
}`;

export const detailCardSnippet = moduleSnippet(
    "Button, DetailCard",
    `<DetailCard
    title="North"
    status="Active"
    statusVariant="success"
    action={<Button variant="secondary">Edit</Button>}
>
    <p>Open projects and members.</p>
</DetailCard>`,
    "ProductDetailCard",
);

export const formGroupModuleSnippet = moduleSnippet(
    "Button, FormGroup, TextField",
    `<FormGroup title="Project">
    <TextField label="Project name" defaultValue="Studio" />
    <div className="flex gap-spacing-03">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
    </div>
</FormGroup>`,
    "ProjectFormGroup",
);

export const shellSnippet = moduleSnippet(
    "Menu, Shell",
    `<Shell
    frame="side-header"
    product={<span>North</span>}
    navigation={<Menu items={[{ value: "members", label: "Members" }]} defaultValue="members" />}
    settings={<button type="button">Settings</button>}
    header={<header>Members</header>}
    help={null}
    user={null}
>
    <main className="p-spacing-05">Member directory</main>
</Shell>`,
    "MembersShell",
);

export const settingsScreenSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { SettingsScreen, type SettingsFacts } from "@ui-starter/ui";

export function ProductSettingsScreen() {
    const [facts, setFacts] = useState<SettingsFacts>({
        name: "North",
        description: "The open work for this product.",
        invite: "owners",
        membersCanCreate: false,
    });
    const [removed, setRemoved] = useState(false);

    return (
        <SettingsScreen
            facts={facts}
            removed={removed}
            onChange={setFacts}
            onRemove={() => setRemoved(true)}
        />
    );
}`;

export const accountScreenSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { AccountScreen, type AccountFacts } from "@ui-starter/ui";

export function PersonAccount() {
    const [facts, setFacts] = useState<AccountFacts>({
        name: "Alex Kim",
        email: "alex@north.example",
        emailNotices: true,
        language: "english",
    });
    const [removed, setRemoved] = useState(false);

    return (
        <AccountScreen
            facts={facts}
            removed={removed}
            onChange={setFacts}
            onRemove={() => setRemoved(true)}
        />
    );
}`;

export const tableFindSnippet = `${membersTableSnippet}

// Add search, filters, and sort props when the workflow needs them.`;

export const tableExpandSnippet = `${membersTableSnippet.replace(
    "return <Table label=\"Members\" items={members} columns={columns} defaultValue=\"alex\" />;",
    "return (\n        <Table\n            label=\"Members\"\n            items={members}\n            columns={columns}\n            defaultValue=\"alex\"\n            renderDetail={() => <p className=\"p-spacing-04 text-sm text-muted\">Extra fields under the row.</p>}\n        />\n    );",
)}`;

export const tableSelectActSnippet = membersTableSnippet.replace(
    "defaultValue=\"alex\"",
    'selectable="multiple" defaultValue="alex"',
);

export const tableStatesSnippet = membersTableSnippet.replace(
    'items={members}',
    "items={members} loading",
);

export const tableLongListSnippet = membersTableSnippet.replace(
    'items={members}',
    "items={members} virtualize",
);

export const tableWideStickySnippet = membersTableSnippet.replace(
    'items={members}',
    "items={members} stickyHeader stickyColumn",
);

export const patternsOverviewSnippet = patternSnippet(
    "Button, FormGroup, TextField",
    `<FormGroup title="Project">
    <TextField label="Project name" />
    <Button>Save</Button>
</FormGroup>`,
    "PatternExample",
);

export const modifyingRecordSnippet = patternSnippet(
    "Form, FormSubmit, TextField",
    `<Form label="Project" onSubmit={() => undefined}>
    <TextField label="Project name" defaultValue="Studio" />
    <FormSubmit>Save</FormSubmit>
</Form>`,
    "EditProjectRecord",
);

export const inlineEditSnippet = patternSnippet(
    "TextField",
    '<TextField label="Project name" defaultValue="Studio" layout="horizontal" className="max-w-md" />',
    "InlineProjectName",
);

export const wizardSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Select, Steps, TextField } from "@ui-starter/ui";

const steps = ["Name", "Access", "Review"] as const;

export function CreateProjectWizard() {
    const [step, setStep] = useState(0);
    const [name, setName] = useState("Studio");
    const [access, setAccess] = useState("owners");

    return (
        <div className="flex max-w-md flex-col gap-spacing-05">
            <Steps items={steps} current={step} />
            {step === 0 ? (
                <TextField label="Project name" value={name} onChange={(event) => setName(event.currentTarget.value)} />
            ) : step === 1 ? (
                <Select label="Who can open it" value={access} onChange={(event) => setAccess(event.currentTarget.value)} options={[{ value: "owners", label: "Owners" }, { value: "members", label: "Members" }]} />
            ) : (
                <p className="text-sm text-ink">{name} is visible to {access}.</p>
            )}
            <div className="flex gap-spacing-03">
                <Button variant="secondary" disabled={step === 0} onClick={() => setStep((current) => Math.max(current - 1, 0))}>
                    Back
                </Button>
                <Button disabled={step === 2 || !name.trim()} onClick={() => setStep((current) => Math.min(current + 1, 2))}>
                    Next
                </Button>
            </div>
        </div>
    );
}`;

export const onboardingSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Steps, TextField } from "@ui-starter/ui";

const steps = ["Workspace", "Invite", "Done"] as const;

export function WorkspaceOnboarding() {
    const [step, setStep] = useState(0);

    return (
        <div className="flex max-w-md flex-col gap-spacing-05">
            <Steps items={steps} current={step} />
            {step === 0 ? (
                <TextField label="Workspace name" defaultValue="North" hint="People see this name when they join." />
            ) : step === 1 ? (
                <TextField label="Email" placeholder="name@north.com" hint="You can skip this and invite someone later." />
            ) : (
                <p className="text-sm text-ink">North is ready. Open the workspace, or go back to send an invite.</p>
            )}
            <div className="flex gap-spacing-03">
                {step === 0 ? null : <Button variant="secondary" onClick={() => setStep((current) => Math.max(current - 1, 0))}>Back</Button>}
                {step === 2 ? (
                    <Button onClick={() => setStep(0)}>Start again</Button>
                ) : (
                    <Button onClick={() => setStep((current) => Math.min(current + 1, 2))}>{step === 1 ? "Finish" : "Next"}</Button>
                )}
            </div>
        </div>
    );
}`;

export const taskManagementSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Badge, Button, DetailCard, Layout, Menu, Table, type TableItem } from "@ui-starter/ui";

const tasks: readonly TableItem[] = [
    { id: "alex", name: "Alex Kim needs a review", status: "Review", statusVariant: "warning" },
    { id: "jordan", name: "Jordan Lee accepted the invite", status: "Active", statusVariant: "success" },
    { id: "billing", name: "Billing access", status: "Blocked", statusVariant: "danger" },
];

export function TaskQueue() {
    const [task, setTask] = useState("alex");

    return (
        <Layout
            header={<span className="font-semibold text-ink">Studio</span>}
            sider={<Menu className="w-full" items={[{ value: "projects", label: "Projects" }, { value: "members", label: "Members" }]} defaultValue="projects" />}
            siderPlacement="full-height"
        >
            <div className="flex flex-col gap-spacing-04">
                <div className="flex gap-spacing-03">
                    <Badge variant="success">3 active</Badge>
                    <Badge variant="warning">1 review</Badge>
                </div>
                <Table label="Tasks" items={tasks} value={task} onValueChange={setTask} />
                {task === "billing" ? (
                    <div className="flex max-w-sm flex-col items-start gap-spacing-03">
                        <h3 className="text-sm font-semibold text-ink">You do not have access</h3>
                        <p className="text-sm text-muted">Ask an owner to add you to billing.</p>
                        <Button variant="secondary" onClick={() => setTask("alex")}>Back to the queue</Button>
                    </div>
                ) : (
                    <DetailCard title={task === "jordan" ? "Jordan Lee" : "Alex Kim"} status={task === "jordan" ? "Active" : "Review"} statusVariant={task === "jordan" ? "success" : "warning"} action={<Button>Open</Button>}>
                        <p className="text-sm text-ink">{task === "jordan" ? "The invite was accepted." : "This review is waiting on an owner."}</p>
                    </DetailCard>
                )}
            </div>
        </Layout>
    );
}`;

export const planningSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { TextArea } from "@ui-starter/ui";

export function PlanningSource() {
    const [sourceText, setSourceText] = useState('{"name":"North"}');

    return (
        <TextArea
            label="Source"
            hint="Edit the JSON source for this planning example."
            value={sourceText}
            onChange={(event) => setSourceText(event.target.value)}
        />
    );
}`;

export const visualizationPageSnippet = `${catalogSetupSnippet}
import { Layout, Select } from "@ui-starter/ui";

const week = [
    { label: "Mon", height: "h-spacing-07" },
    { label: "Tue", height: "h-spacing-09" },
    { label: "Wed", height: "h-spacing-11" },
    { label: "Thu", height: "h-spacing-08" },
    { label: "Fri", height: "h-spacing-10" },
] as const;

export function MembersVisualizationPage() {
    return (
        <Layout header={<span className="font-semibold text-ink">Members</span>}>
            <div className="flex flex-col gap-spacing-04">
                <div className="grid grid-cols-3 gap-spacing-03">
                    <div className="rounded-lg border border-line bg-surface p-spacing-04">
                        <p className="text-xs text-muted">Active</p>
                        <p className="text-lg font-semibold text-ink">24</p>
                    </div>
                    <div className="rounded-lg border border-line bg-surface p-spacing-04">
                        <p className="text-xs text-muted">In review</p>
                        <p className="text-lg font-semibold text-ink">3</p>
                    </div>
                    <div className="rounded-lg border border-line bg-surface p-spacing-04">
                        <p className="text-xs text-muted">Invited</p>
                        <p className="text-lg font-semibold text-ink">8</p>
                    </div>
                </div>
                <Select label="Range" defaultValue="week" options={[{ value: "week", label: "This week" }, { value: "month", label: "This month" }]} />
                <div className="rounded-lg border border-line bg-surface p-spacing-04">
                    <div className="flex h-spacing-11 items-end gap-spacing-03">
                        {week.map((day) => (
                            <div key={day.label} className="flex flex-col items-center gap-spacing-02">
                                <div className={"w-spacing-07 bg-accent " + day.height} />
                                <span className="text-xs text-muted">{day.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
}`;

export const navigatingDomainsSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Badge, Button, Menu, Shell, ShellBar, shellDomainHelp } from "@ui-starter/ui";

const domains = [
    { value: "projects", label: "Projects" },
    { value: "members", label: "Members" },
    { value: "billing", label: "Billing" },
] as const;
type Domain = (typeof domains)[number]["value"];

function isDomain(value: string): value is Domain {
    return value === "projects" || value === "members" || value === "billing";
}

export function NavigatingDomains() {
    const [domain, setDomain] = useState<Domain>("projects");
    const current = domains.find((item) => item.value === domain)?.label ?? "Projects";
    const help = shellDomainHelp(domain);

    return (
        <Shell
            product={<span className="px-spacing-04 font-semibold text-ink">North</span>}
            navigation={<Menu items={domains} value={domain} onValueChange={(value) => { if (isDomain(value)) setDomain(value); }} />}
            settings={<Button variant="ghost">Settings</Button>}
            header={<ShellBar title={current} helpTitle={help.title} helpBody={help.body} name="Alex Kim" />}
            help={null}
            user={null}
        >
            {domain === "projects" ? (
                <div className="flex max-w-md flex-col items-start gap-spacing-03">
                    <h2 className="text-lg font-semibold text-ink">Studio</h2>
                    <p className="text-sm text-ink">One open project. Invite the people who work on it.</p>
                </div>
            ) : domain === "members" ? (
                <div className="flex max-w-md items-center justify-between gap-spacing-03 rounded-sm bg-selected px-spacing-03 py-spacing-02">
                    <span className="font-medium text-ink">Alex Kim</span>
                    <Badge variant="success">Active</Badge>
                </div>
            ) : (
                <div className="flex max-w-md flex-col items-start gap-spacing-03">
                    <h2 className="text-lg font-semibold text-ink">Plan</h2>
                    <Badge variant="success">Pro</Badge>
                </div>
            )}
        </Shell>
    );
}`;

export const switchingOrganizationsSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Menu, Shell, ShellBar, shellDomainHelp } from "@ui-starter/ui";

const organizations = [
    { value: "north", label: "North" },
    { value: "harbor", label: "Harbor" },
    { value: "field", label: "Field" },
] as const;
const domains = [
    { value: "projects", label: "Projects" },
    { value: "members", label: "Members" },
    { value: "billing", label: "Billing" },
] as const;
type Organization = (typeof organizations)[number]["value"];
type Domain = (typeof domains)[number]["value"];

function isOrganization(value: string): value is Organization {
    return value === "north" || value === "harbor" || value === "field";
}

function isDomain(value: string): value is Domain {
    return value === "projects" || value === "members" || value === "billing";
}

export function SwitchingOrganizations() {
    const [organization, setOrganization] = useState<Organization>("north");
    const [domain, setDomain] = useState<Domain>("projects");
    const current = domains.find((item) => item.value === domain)?.label ?? "Projects";
    const help = shellDomainHelp(domain);

    return (
        <Shell
            product={(
                <label className="flex flex-col gap-spacing-01 text-xs text-muted">
                    Organization
                    <select value={organization} onChange={(event) => { if (isOrganization(event.target.value)) setOrganization(event.target.value); }}>
                        {organizations.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    </select>
                </label>
            )}
            navigation={<Menu items={domains} value={domain} onValueChange={(value) => { if (isDomain(value)) setDomain(value); }} />}
            settings={<Button variant="ghost">Settings</Button>}
            header={<ShellBar title={current} helpTitle={help.title} helpBody={help.body} name="Alex Kim" />}
            help={null}
            user={null}
        >
            <main className="flex max-w-md flex-col gap-spacing-03">
                <h2 className="text-lg font-semibold text-ink">{organization}</h2>
                <p className="text-sm text-ink">{domain === "projects" ? "Open projects in this organization." : domain === "members" ? "Members in this organization." : "This organization's plan."}</p>
            </main>
        </Shell>
    );
}`;

export const productSettingsSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Button, Menu, SettingsScreen, Shell, ShellBar, type SettingsFacts } from "@ui-starter/ui";

const domains = [
    { value: "projects", label: "Projects" },
    { value: "members", label: "Members" },
];

export function ProductSettings() {
    const [facts, setFacts] = useState<SettingsFacts>({
        name: "North",
        description: "The open work for this product.",
        invite: "owners",
        membersCanCreate: false,
    });
    const [removed, setRemoved] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <Shell
            frame="side-header"
            product={<span>North</span>}
            navigation={<Menu items={domains} defaultValue="projects" />}
            settings={<Button variant="ghost" onClick={() => setSettingsOpen((open) => !open)}>Settings</Button>}
            header={<ShellBar title={settingsOpen ? "Settings" : "Projects"} helpTitle="Projects" helpBody="Open work in this organization." name="Alex Kim" />}
            help={null}
            user={null}
        >
            {settingsOpen ? (
                <SettingsScreen facts={facts} removed={removed} onChange={setFacts} onRemove={() => setRemoved(true)} />
            ) : (
                <main>Project page</main>
            )}
        </Shell>
    );
}`;

export const accountInformationSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { AccountScreen, Button, Menu, Shell, ShellBar, type AccountFacts } from "@ui-starter/ui";

const domains = [
    { value: "projects", label: "Projects" },
    { value: "members", label: "Members" },
];

export function AccountInformation() {
    const [facts, setFacts] = useState<AccountFacts>({
        name: "Alex Kim",
        email: "alex@north.example",
        emailNotices: true,
        language: "english",
    });
    const [removed, setRemoved] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);

    return (
        <Shell
            frame="side-header"
            product={<span>North</span>}
            navigation={<Menu items={domains} defaultValue="projects" />}
            settings={<Button variant="ghost">Settings</Button>}
            header={
                <ShellBar
                    title={accountOpen ? "Account" : "Projects"}
                    helpTitle="Projects"
                    helpBody="Open work in this organization."
                    name={facts.name}
                    accountCurrent={accountOpen}
                    onAccount={() => setAccountOpen((open) => !open)}
                />
            }
            help={null}
            user={null}
        >
            {accountOpen ? (
                <AccountScreen facts={facts} removed={removed} onChange={setFacts} onRemove={() => setRemoved(true)} />
            ) : (
                <main>Project page</main>
            )}
        </Shell>
    );
}`;

export const templatesOverviewSnippet = `${catalogSetupSnippet}
import { Button, TextField } from "@ui-starter/ui";

// Start from library exports; compose patterns in the app.
export function StarterForm() {
  return (
    <form className="flex max-w-md flex-col gap-spacing-04">
      <TextField label="Project name" />
      <Button>Save</Button>
    </form>
  );
}`;

export const destinationNavSnippet = `import { DestinationNav } from "@ui-starter/ui";

export function WorkspaceDestinations({ currentHref }: { currentHref: string }) {
    return <DestinationNav label="Workspace" currentHref={currentHref} destinations={[
        { href: "/inbox", label: "Inbox" }, { href: "/review", label: "Review" },
    ]} />;
}`;

export const workspaceNavSnippet = `import { DestinationNav, Tabs } from "@ui-starter/ui";

export function ReviewPage({ currentHref }: { currentHref: string }) {
    return (
        <div className="grid gap-4 pb-24 sm:grid-cols-[10rem_minmax(0,1fr)] sm:pb-0">
            <DestinationNav label="Workspace" currentHref={currentHref} destinations={[
                { href: "/inbox", label: "Inbox" }, { href: "/review", label: "Review" },
            ]} />
            <main>
                <h1>Review</h1>
                <Tabs label="Review queue" items={[
                    { value: "assigned", label: "Assigned to me", content: "Review the purchasing policy." },
                    { value: "team", label: "Team queue", content: "Three team requests." },
                ]} />
            </main>
        </div>
    );
}`;

export const adjustableSplitterSnippet = `import { Splitter } from "@ui-starter/ui";

export function DocumentPreview() {
    return <Splitter
        start={<h2>Documents</h2>}
        end={<article><h2>Purchase request</h2><p>Approval is due on Friday.</p></article>}
        resize={{ label: "Documents", defaultValue: 35, min: 20, max: 70 }}
    />;
}`;

export const dateRangeSnippet = `import { useState } from "react";
import { DateRangeField, type DateRange } from "@ui-starter/ui";

export function ReportingPeriod() {
    const [value, setValue] = useState<DateRange>({ start: "", end: "" });
    return <DateRangeField label="Reporting period" required
        startName="start" endName="end" value={value} onChange={setValue} />;
}`;

export const reportingPeriodSnippet = `import { useState } from "react";
import { Button, DateRangeField, type DateRange } from "@ui-starter/ui";

export function ReportFilters({ initial, onApply }: { initial: DateRange; onApply: (range: DateRange) => void }) {
    const [draft, setDraft] = useState(initial);
    return <form onSubmit={(event) => { event.preventDefault(); onApply(draft); }}>
        <DateRangeField label="Reporting period" value={draft} onChange={setDraft} required />
        <Button type="submit">Apply dates</Button>
    </form>;
}`;

export const splitActionSnippet = `import { SplitButton } from "@ui-starter/ui";

export function ReportExport({ onExport }: { onExport: (format: "csv" | "json") => void }) {
    return <SplitButton label="Export CSV" menuLabel="Other formats" onAction={() => onExport("csv")}
        items={[{ id: "json", kind: "action", label: "Export JSON", onSelect: () => onExport("json") }]} />;
}`;

export const readingReportSnippet = `import { Badge } from "@ui-starter/ui";

export function IncidentSummary() {
    return <article className="space-y-4 text-ink">
        <Badge variant="success">Resolved</Badge>
        <h1 className="text-xl font-semibold">Delayed delivery notifications</h1>
        <p>Closed <time dateTime="2026-12-02">December 2</time>.</p>
        <blockquote><p>Three updates arrived late.</p><cite><a href="#note">Dispatch handoff</a></cite></blockquote>
        <section id="note"><h2>Evidence</h2><details><summary>View delivery log</summary>
            <pre><code>pending=0</code></pre>
        </details></section>
    </article>;
}`;

export { comboboxSnippet, filterChipSnippet, recipientPickerSnippet, valueTokensSnippet } from "./selection-examples";

export const segmentedRadioSnippet = `import { RadioGroup } from "@ui-starter/ui";

export function DispatchPeriod() {
  return <RadioGroup label="Dispatch period" name="period" appearance="segmented"
    defaultValue="week" options={[
      { value: "week", label: "Week" }, { value: "closed", label: "Closed", disabled: true },
      { value: "month", label: "Month" },
    ]} />;
}`;

export { conversationSnippet } from "./conversation-examples";
export { treeSnippet, toolbarSnippet, overflowTabsSnippet, documentLibrarySnippet } from "./document-navigation-examples";

export { asyncRouteComboboxSnippet, groupedShipmentCommandsSnippet, shipmentInvestigationSnippet } from "./structured-search-examples";

export const focusRingSnippet = librarySnippet(
    "Button",
    `<div className="flex gap-spacing-04">
    <Button variant="secondary">Review changes</Button>
    <a href="#notes" className="focus-visible:focus-ring text-accent underline">Review notes</a>
    <p id="notes">Payment terms updated.</p>
</div>`,
    "KeyboardFocus",
);

export const controlHeightsSnippet = librarySnippet(
    "Button, Select, TextField",
    `<div className="grid gap-spacing-04">
    {(["dense", "standard", "wide"] as const).map((density) => (
        <fieldset key={density} className="flex flex-wrap items-end gap-spacing-03">
            <legend>{density}</legend>
            <Button size={density}>Review</Button>
            <TextField density={density} label="Name" />
            <Select density={density} label="Status" options={[{ value: "open", label: "Open" }]} />
        </fieldset>
    ))}
</div>`,
    "ControlHeights",
);

export { carrierOfferComparisonSnippet, comparisonBarsSnippet, shipmentComparisonSnippet } from "./comparison-examples";

export { dispatchHealthSnippet } from "./comparison-examples";
export { noteReadingSnippet, noteEditingSnippet, supportToolsSnippet } from "./note-examples";

export { dockLabelLayoutSnippet, configurationReviewSnippet, incidentTriageSnippet } from "./workbench-examples";

export { avatarCoverageSnippet, confirmReleaseSnippet } from "./reviewer-examples";

export { buttonGroupSnippet, groupedDestinationNavSnippet, hoverCardSnippet, nestedActionMenuSnippet, workspaceAdminSnippet } from "./navigation-examples";
export { publicationBoardSnippet } from "./publication-examples";
export { frenchWeekSnippet, persianDatesSnippet, boundedWeekSnippet } from "./date-time-examples";
export { repositoryReviewSnippet } from "./repository-review-examples";
export { teamEstimateSnippet, workshopPlannerSnippet } from "./workshop-planner-example";
export { pageGuideSnippet, messageInboxSnippet } from "./rich-workflow-examples";
