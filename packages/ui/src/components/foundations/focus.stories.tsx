import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@ui-starter/ui";
import { docsFromSnippet, focusRingSnippet } from "../../../.storybook/story-snippets";
import { FoundationPage } from "./catalog";

const meta = { title: "Foundations/Keyboard focus" } satisfies Meta;
export default meta;

export const FocusRing: StoryObj<typeof meta> = {
    ...docsFromSnippet(focusRingSnippet),
    render: () => (
        <FoundationPage title="Keyboard focus" intro="Tab between the controls. The outline uses the theme’s focus color, width and offset.">
            <div className="flex flex-wrap items-center gap-spacing-05">
                <Button variant="secondary">Review changes</Button>
                <a href="#tokens" className="focus-visible:focus-ring text-accent underline">Focus tokens</a>
            </div>
            <dl id="tokens" className="grid max-w-md grid-cols-2 gap-spacing-03 text-sm">
                <dt>Color</dt><dd><code>--focus</code></dd>
                <dt>Width</dt><dd><code>--focus-ring-width</code></dd>
                <dt>Offset</dt><dd><code>--focus-ring-offset</code></dd>
            </dl>
        </FoundationPage>
    ),
};
