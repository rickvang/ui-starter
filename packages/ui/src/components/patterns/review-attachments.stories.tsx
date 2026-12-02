import type { Meta, StoryObj } from "@storybook/react-vite";
import { compositionNote, reviewAttachmentsSnippet } from "../../../.storybook/story-snippets";
import { DocCodeSection, DocDemo, DocPage, DocSection } from "../templates/doc";
import { MediaGallery } from "../modules/media-gallery";
import type { MediaGalleryItem } from "../modules/media-gallery";

const attachments: MediaGalleryItem[] = [
    {
        id: "shipping-label",
        kind: "content",
        label: "Shipping label",
        caption: "Priority parcel label for order 4182.",
        content: (
            <article aria-label="Shipping label for order 4182" className="w-full max-w-lg rounded-md border border-line bg-surface p-spacing-05 text-ink">
                <p className="text-xs font-medium uppercase tracking-widest text-muted">Northline Parcel</p>
                <h3 className="mt-spacing-03 text-lg font-semibold">Priority · 2 day</h3>
                <p className="mt-spacing-04 border-y border-dashed border-line py-spacing-03 font-mono text-base font-semibold">NPL-4821-9013</p>
                <div className="mt-spacing-04 grid grid-cols-2 gap-spacing-04 text-sm">
                    <p><span className="block text-xs text-muted">From</span>Northline Supply<br />44 West Harbor Road</p>
                    <p><span className="block text-xs text-muted">Ship to</span>Alex Morgan<br />18 Cedar Street</p>
                </div>
            </article>
        ),
        thumbnail: <span className="text-xs font-semibold">SHIP LABEL</span>,
    },
    {
        id: "signed-receipt",
        kind: "content",
        label: "Signed receipt",
        caption: "Signed delivery receipt, dated October 14.",
        content: (
            <article aria-label="Signed receipt for order 4182" className="w-full max-w-lg rounded-md border border-line bg-surface p-spacing-05 text-ink">
                <p className="text-xs font-medium uppercase tracking-widest text-muted">Delivery confirmation</p>
                <h3 className="mt-spacing-03 text-lg font-semibold">Order 4182</h3>
                <div className="mt-spacing-04 flex justify-between border-y border-line py-spacing-03 text-sm"><span>Received by</span><strong>Morgan Chen</strong></div>
                <p className="mt-spacing-04 text-xs text-muted">Signature</p>
                <p className="mt-spacing-01 border-b border-line pb-spacing-02 font-serif text-lg italic">Morgan Chen</p>
                <p className="mt-spacing-03 text-sm">Delivered October 14 · 10:42 AM</p>
            </article>
        ),
        thumbnail: <span className="text-xs font-semibold">RECEIPT</span>,
    },
];

const meta = {
    title: "Patterns/Review attachments",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const ReviewAttachments: Story = {
    name: "Review attachments",
    render: () => (
        <DocPage title="Review attachments" intro="Inspect a named attachment at a readable size, open the expanded viewer when details matter, and return to the list without losing your place.">
            <DocSection title="Code example">
                <DocCodeSection note={`${compositionNote} Keep attachment content local to the consuming app and supply meaningful labels and image alternative text.`} code={reviewAttachmentsSnippet} />
            </DocSection>
            <DocSection title="Order 4182">
                <DocDemo className="max-w-3xl">
                    <MediaGallery label="Order attachments" items={attachments} />
                </DocDemo>
            </DocSection>
        </DocPage>
    ),
};
