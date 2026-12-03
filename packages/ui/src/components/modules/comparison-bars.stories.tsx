import type { Meta, StoryObj } from "@storybook/react-vite";
import { ComparisonBars } from "@ui-starter/ui";
import { comparisonBarsSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";
const meta = {
    title: "Modules/Comparison bars", component: ComparisonBars,
    args: { title: "Change in open shipments", series: ["North", "South"], rows: [
        { id: "delayed", label: "Delayed", values: [-3, 2] },
        { id: "waiting", label: "Waiting for collection", values: [0, null] },
    ] },
} satisfies Meta<typeof ComparisonBars>;
export default meta;
export const SignedCounts: StoryObj<typeof meta> = { ...docsFromSnippet(comparisonBarsSnippet) };
