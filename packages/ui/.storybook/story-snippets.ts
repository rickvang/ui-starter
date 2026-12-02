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

export { catalogSetupSnippet, compositionNote, drawerCompositionSnippet, libraryExportNote, membersTableSnippet } from "./copyable-snippets";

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
import { Button, Steps, TextField } from "@ui-starter/ui";

export function CreateProjectWizard() {
    const [current, setCurrent] = useState(0);

    return (
        <section className="flex max-w-md flex-col gap-spacing-04">
            <Steps current={current} items={["Project", "Members"]} />
            {current === 0 ? <TextField label="Project name" /> : <p>Choose the project members.</p>}
            <Button onClick={() => setCurrent((step) => Math.min(step + 1, 1))} disabled={current === 1}>
                Continue
            </Button>
        </section>
    );
}`;

export const onboardingSnippet = wizardSnippet;

export const taskManagementSnippet = patternSnippet(
    "Table, type TableColumn, type TableItem",
    `<>{(() => {
    const columns: TableColumn[] = [
    { id: "name", header: "Name", kind: "name" },
    { id: "status", header: "Status", kind: "status" },
];
const tasks: TableItem[] = [
    { id: "1", name: "Review", status: "Open", statusVariant: "warning" },
];

return <Table label="Tasks" items={tasks} columns={columns} />;
})()}</>`,
    "TaskBoardTable",
);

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

export const visualizationPageSnippet = patternSnippet(
    "Menu, Shell",
    `<Shell
    frame="side-header"
    product={<span>North</span>}
    navigation={<Menu items={[{ value: "insights", label: "Insights" }]} defaultValue="insights" />}
    settings={<button type="button">Settings</button>}
    header={<header>North insights</header>}
    help={null}
    user={null}
>
    <main className="p-spacing-05">Charts and project trends</main>
</Shell>`,
    "InsightsPage",
);

export const navigatingDomainsSnippet = shellSnippet;

export const switchingOrganizationsSnippet = shellSnippet;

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
