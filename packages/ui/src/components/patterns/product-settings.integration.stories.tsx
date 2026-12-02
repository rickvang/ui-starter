import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Menu, SettingsScreen, Shell, ShellBar } from "@ui-starter/ui";

const meta = {
    title: "Patterns/Product settings integration",
    component: SettingsScreen,
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component: "Public export `SettingsScreen` from `@ui-starter/ui`. This example keeps product settings inside `Shell`; the app supplies current facts and persistence callbacks. The full interactive preview remains at `patterns-product-settings--product-settings`.",
            },
        },
    },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const ProductSettingsInShell: Story = {
    name: "Product settings in the shell",
    args: {
        facts: { name: "North", description: "The open work for this product.", invite: "owners", membersCanCreate: false },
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
            header={<ShellBar title="Settings" helpTitle="Product settings" helpBody="Change product details and access." name="Alex Kim" />}
            help={null}
            user={null}
        >
            <SettingsScreen
                facts={{ name: "North", description: "The open work for this product.", invite: "owners", membersCanCreate: false }}
                removed={false}
                onChange={() => undefined}
                onRemove={() => undefined}
            />
        </Shell>
    ),
};
