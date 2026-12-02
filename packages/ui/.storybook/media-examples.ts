import { catalogSetupSnippet, librarySnippet } from "./copyable-snippets";

const packingSlipExampleSource = `${catalogSetupSnippet}
import { MediaGallery, type MediaGalleryItem } from "@ui-starter/ui";

const attachments: MediaGalleryItem[] = [
    {
        id: "packing-slip",
        kind: "content",
        label: "Packing slip",
        caption: "Packing slip for order 4182.",
        content: (
            <article aria-label="Packing slip for order 4182" className="w-full max-w-lg rounded-md border border-line bg-surface p-spacing-05 text-ink">
                <p className="text-xs font-medium uppercase tracking-widest text-muted">Northline Supply</p>
                <h2 className="mt-spacing-03 text-lg font-semibold">Packing slip</h2>
                <p className="mt-spacing-02 text-sm">Order 4182 · 2 items</p>
                <p className="mt-spacing-04 border-t border-line pt-spacing-03 text-sm">Ship to: Alex Morgan, 18 Cedar Street</p>
            </article>
        ),
        thumbnail: <span className="text-xs font-semibold">PACKING SLIP</span>,
    },
];`;

export const mediaGallerySnippet = `${packingSlipExampleSource}

export function AttachmentGallery() {
    return <MediaGallery label="Order attachments" items={attachments} allowExpand />;
}`;

export const reviewAttachmentsSnippet = `${catalogSetupSnippet}
import { MediaGallery, type MediaGalleryItem } from "@ui-starter/ui";

const attachments: MediaGalleryItem[] = [
    {
        id: "shipping-label",
        kind: "content",
        label: "Shipping label",
        caption: "Priority parcel label for order 4182.",
        content: (
            <article aria-label="Shipping label for order 4182" className="w-full max-w-lg rounded-md border border-line bg-surface p-spacing-05 text-ink">
                <p className="text-xs font-medium uppercase tracking-widest text-muted">Northline Parcel</p>
                <h2 className="mt-spacing-03 text-lg font-semibold">Priority · 2 day</h2>
                <p className="mt-spacing-04 border-y border-dashed border-line py-spacing-03 font-mono text-base font-semibold">NPL-4821-9013</p>
                <p className="mt-spacing-03 text-sm">Ship to: Alex Morgan, 18 Cedar Street</p>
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
                <h2 className="mt-spacing-03 text-lg font-semibold">Order 4182</h2>
                <div className="mt-spacing-04 flex justify-between border-y border-line py-spacing-03 text-sm"><span>Received by</span><strong>Morgan Chen</strong></div>
                <p className="mt-spacing-04 text-xs text-muted">Signature</p>
                <p className="mt-spacing-01 border-b border-line pb-spacing-02 font-serif text-lg italic">Morgan Chen</p>
                <p className="mt-spacing-03 text-sm">Delivered October 14 · 10:42 AM</p>
            </article>
        ),
        thumbnail: <span className="text-xs font-semibold">RECEIPT</span>,
    },
];

export function ReviewAttachments() {
    return <MediaGallery label="Order attachments" items={attachments} allowExpand />;
}`;

export const emptyMediaGallerySnippet = librarySnippet("MediaGallery", '<MediaGallery label="Order attachments" items={[]} />', "EmptyAttachments");

export const singleMediaGallerySnippet = `${packingSlipExampleSource}

export function SinglePackingSlip() {
    return <MediaGallery label="Order attachments" items={attachments} allowExpand={false} />;
}`;
