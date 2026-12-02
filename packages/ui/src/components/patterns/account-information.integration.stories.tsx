import type { Meta, StoryObj } from "@storybook/react-vite";
import { AccountScreen, Button, Menu, Shell, ShellBar } from "@ui-starter/ui";

const meta = {
    title: "Patterns/Account information integration",
    component: AccountScreen,
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: "Public export `AccountScreen` from `@ui-starter/ui`. This example opens the person-scoped account screen within `Shell`; the app supplies current facts and persistence callbacks. The full interactive preview remains at `patterns-account-information--account-information`.",
            },
        },
    },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const AccountInformationInShell: Story = {
    name: "Account information in the shell",
    args: {
        facts: { name: "Alex Kim", email: "alex@north.example", emailNotices: true, language: "english" },
        removed: false,
        onChange: () => undefined,
        onRemove: () => undefined,
    },
    render: () => (
        <Shell
            frame="side-header"
            product={<span>North</span>}
            navigation={<Menu items={[{ value: "projects", label: "Projects" }, { value: "members", label: "Members" }]} defaultValue="projects" />}
            settings={<Button variant="ghost">Settings</Button>}
            header={
                <ShellBar
                    title="Account"
                    helpTitle="Account"
                    helpBody="Profile and preferences that belong to the person."
                    name="Alex Kim"
                    accountCurrent
                />
            }
            help={null}
            user={null}
        >
            <AccountScreen
                facts={{ name: "Alex Kim", email: "alex@north.example", emailNotices: true, language: "english" }}
                removed={false}
                onChange={() => undefined}
                onRemove={() => undefined}
            />
        </Shell>
    ),
};
