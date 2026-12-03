import type { Meta, StoryObj } from "@storybook/react-vite";
import { Timer } from "@ui-starter/ui";
import { deadlineTimerSnippet, docsFromSnippet, timerSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Modules/Timer", component: Timer } satisfies Meta<typeof Timer>;
export default meta;

type Story = Omit<StoryObj<typeof meta>, "args">;

export const Elapsed: Story = {
    ...docsFromSnippet(timerSnippet),
    render: () => <Timer label="Preparation time" mode="elapsed" startedAt={Date.now() - 75_000} warningAtMs={60_000} warningMessage="More than one minute has elapsed." />,
};

export const Deadline: Story = {
    ...docsFromSnippet(deadlineTimerSnippet),
    render: () => <Timer label="Time until appointment" mode="countdown" deadline={Date.now() + 4 * 60_000} warningAtMs={60_000} />,
};

export const Expired: Story = {
    ...docsFromSnippet(deadlineTimerSnippet),
    render: () => <Timer label="Appointment countdown" mode="countdown" deadline={Date.now() - 1} expiredMessage="The appointment window has passed." />,
};
