import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";

export type MediaGalleryImageItem = {
    id: string;
    kind: "image";
    label: string;
    src: string;
    alt: string;
    caption?: ReactNode;
    thumbnail?: ReactNode;
};

export type MediaGalleryContentItem = {
    id: string;
    kind: "content";
    label: string;
    content: ReactNode;
    thumbnail: ReactNode;
    caption?: ReactNode;
};

export type MediaGalleryItem = MediaGalleryImageItem | MediaGalleryContentItem;

export type MediaGalleryProps = {
    /** Accessible name for the gallery section. */
    label: string;
    /** Items are shown in this order. Image items require caller-supplied alternative text. */
    items: readonly MediaGalleryItem[];
    /** Show a native modal viewer with keyboard navigation. Defaults to true. */
    allowExpand?: boolean;
    emptyMessage?: string;
    className?: string;
};

function GalleryItemContent({ item }: { item: MediaGalleryItem }) {
    if (item.kind === "image") {
        return <img src={item.src} alt={item.alt} className="max-h-[min(60vh,40rem)] max-w-full rounded-sm object-contain" />;
    }
    return <>{item.content}</>;
}

function ThumbnailContent({ item }: { item: MediaGalleryItem }) {
    if (item.kind === "image") {
        return item.thumbnail ?? <img src={item.src} alt="" className="h-full w-full object-cover" />;
    }
    return <>{item.thumbnail}</>;
}

function PositionAnnouncement({ index, total, label }: { index: number; total: number; label: string }) {
    return (
        <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted">
            {index + 1} of {total}: {label}
        </p>
    );
}

function ViewerContent({ item }: { item: MediaGalleryItem }) {
    return (
        <figure className="flex min-h-0 flex-col gap-spacing-03">
            <div className="flex min-h-[16rem] items-center justify-center overflow-auto rounded-md border border-line bg-canvas p-spacing-04">
                <GalleryItemContent item={item} />
            </div>
            {item.caption ? <figcaption className="text-sm text-muted">{item.caption}</figcaption> : null}
        </figure>
    );
}

function NavigationControls({
    index,
    total,
    onPrevious,
    onNext,
}: {
    index: number;
    total: number;
    onPrevious: () => void;
    onNext: () => void;
}) {
    return (
        <div className="flex items-center gap-spacing-03">
            <Button variant="secondary" size="dense" onClick={onPrevious} disabled={index === 0} aria-label="Previous attachment">
                Previous
            </Button>
            <Button variant="secondary" size="dense" onClick={onNext} disabled={index >= total - 1} aria-label="Next attachment">
                Next
            </Button>
        </div>
    );
}

/** A captioned, manually navigated gallery with an optional native modal viewer. */
export function MediaGallery({ label, items, allowExpand = true, emptyMessage = "No attachments to review.", className }: MediaGalleryProps) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const openerRef = useRef<HTMLButtonElement>(null);
    const headingId = useId();
    const dialogTitleId = useId();

    useEffect(() => {
        if (items.length === 0 && selectedIndex !== 0) {
            setSelectedIndex(0);
        } else if (items.length > 0 && selectedIndex >= items.length) {
            setSelectedIndex(items.length - 1);
        }
    }, [items.length, selectedIndex]);

    useLayoutEffect(() => {
        if (!allowExpand || !items.length) {
            if (expanded) setExpanded(false);
            return;
        }
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (expanded && !dialog.open) dialog.showModal();
        if (!expanded && dialog.open) dialog.close();
    }, [allowExpand, expanded, items.length]);

    if (items.length === 0) {
        return (
            <section aria-labelledby={headingId} className={cx("flex w-full flex-col gap-spacing-04", className)}>
                <h2 id={headingId} className="text-base font-semibold text-ink">{label}</h2>
                <p role="status" className="rounded-md border border-line bg-surface p-spacing-04 text-sm text-muted">{emptyMessage}</p>
            </section>
        );
    }

    const index = Math.min(selectedIndex, items.length - 1);
    const current = items[index];

    function previous() {
        setSelectedIndex((value) => Math.max(0, value - 1));
    }

    function next() {
        setSelectedIndex((value) => Math.min(items.length - 1, value + 1));
    }

    function openViewer(event: MouseEvent<HTMLButtonElement>) {
        openerRef.current = event.currentTarget;
        setExpanded(true);
    }

    function closeViewer() {
        if (dialogRef.current?.open) dialogRef.current.close();
        setExpanded(false);
        window.requestAnimationFrame(() => openerRef.current?.focus());
    }

    function handleDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
        const target = event.target as HTMLElement;
        if (event.defaultPrevented || target.closest('input, textarea, select, [contenteditable="true"], [role="slider"]')) return;
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            previous();
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            next();
        }
    }

    return (
        <section aria-labelledby={headingId} className={cx("flex w-full flex-col gap-spacing-04", className)}>
            <h2 id={headingId} className="text-base font-semibold text-ink">{label}</h2>
            <div className="flex flex-col gap-spacing-03">
                {!expanded && <ViewerContent item={current} />}
                <div className="flex flex-wrap items-center justify-between gap-spacing-03">
                    <PositionAnnouncement index={index} total={items.length} label={current.label} />
                    <NavigationControls index={index} total={items.length} onPrevious={previous} onNext={next} />
                </div>
                {allowExpand ? (
                    <Button variant="secondary" size="dense" onClick={openViewer} aria-label={`Expand viewer for ${current.label}`}>
                        Expand viewer
                    </Button>
                ) : null}
            </div>
            <div role="group" aria-label="Attachment thumbnails" className="flex flex-wrap gap-spacing-03">
                {items.map((item, itemIndex) => (
                    <button
                        key={item.id}
                        type="button"
                        aria-label={`View attachment: ${item.label}`}
                        aria-pressed={itemIndex === index}
                        onClick={() => setSelectedIndex(itemIndex)}
                        className={cx(
                            "flex w-spacing-13 flex-col items-start gap-spacing-02 rounded-md border p-spacing-02 text-left focus-visible:focus-ring",
                            itemIndex === index ? "border-accent bg-accent-subtle" : "border-line bg-surface hover:bg-canvas",
                        )}
                    >
                        <span aria-hidden="true" className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-sm bg-canvas text-xs text-muted">
                            <ThumbnailContent item={item} />
                        </span>
                        <span className="w-full truncate text-xs font-medium text-ink">{item.label}</span>
                    </button>
                ))}
            </div>
            {allowExpand ? (
                <dialog
                    ref={dialogRef}
                    aria-labelledby={dialogTitleId}
                    onCancel={(event) => {
                        event.preventDefault();
                        closeViewer();
                    }}
                    onClose={() => setExpanded(false)}
                    onKeyDown={handleDialogKeyDown}
                    className="fixed inset-0 m-auto max-h-[min(90vh,48rem)] w-[min(90vw,64rem)] max-w-none overflow-auto rounded-lg border border-line bg-surface p-spacing-05 text-ink shadow-xl backdrop:bg-overlay"
                >
                    <div className="flex flex-col gap-spacing-04">
                        <div className="flex items-start justify-between gap-spacing-04">
                            <div className="flex min-w-0 flex-col gap-spacing-02">
                                <h2 id={dialogTitleId} className="text-lg font-semibold text-ink">{current.label}</h2>
                                <PositionAnnouncement index={index} total={items.length} label={current.label} />
                            </div>
                            <Button variant="ghost" size="dense" onClick={closeViewer} aria-label="Close expanded viewer">Close</Button>
                        </div>
                        {expanded && <ViewerContent item={current} />}
                        <NavigationControls index={index} total={items.length} onPrevious={previous} onNext={next} />
                    </div>
                </dialog>
            ) : null}
        </section>
    );
}
