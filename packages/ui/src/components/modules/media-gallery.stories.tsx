import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, mediaGallerySnippet, emptyMediaGallerySnippet, singleMediaGallerySnippet } from "../../../.storybook/story-snippets";
import { type MediaGalleryItem, MediaGallery } from "./media-gallery";

const galleryItems: MediaGalleryItem[] = [
    {
        id: "packing-slip",
        kind: "content",
        label: "Packing slip",
        caption: "Packing slip for order 4182.",
        content: (
            <article aria-label="Packing slip for order 4182" className="w-full max-w-lg rounded-md border border-line bg-surface p-spacing-05 text-ink">
                <p className="text-xs font-medium uppercase tracking-widest text-muted">Northline Supply</p>
                <h3 className="mt-spacing-03 text-lg font-semibold">Packing slip</h3>
                <p className="mt-spacing-02 text-sm">Order 4182 · 2 items</p>
                <p className="mt-spacing-04 border-t border-line pt-spacing-03 text-sm">Ship to: Alex Morgan, 18 Cedar Street</p>
            </article>
        ),
        thumbnail: <span className="text-xs font-semibold">PACKING SLIP</span>,
    },
];

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Modules/Media gallery",
    component: MediaGallery,
    args: { label: "Order attachments", items: galleryItems, allowExpand: true },
} satisfies Meta<typeof MediaGallery>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {
    ...docsFromSnippet(mediaGallerySnippet),
};

export const Empty: Story = {
    ...docsFromSnippet(emptyMediaGallerySnippet),
    args: { label: "Order attachments", items: [] },
};

export const Single: Story = {
    ...docsFromSnippet(singleMediaGallerySnippet),
    args: { label: "Order attachments", items: galleryItems, allowExpand: false },
};
