import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../base/button";
import { Popover } from "./popover";

export type HoverCardProps = {
    label: string;
    title: string;
    children: ReactNode;
    className?: string;
    delayMs?: number;
};

/** An interactive hover card; use a Tooltip for text-only hints. */
export function HoverCard({ label, title, children, className, delayMs = 140 }: HoverCardProps) {
    const [open, setOpen] = useState(false);
    const regionRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const skipRestoredFocusRef = useRef(false);

    function clearClose() {
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    }

    function scheduleClose() {
        clearClose();
        closeTimerRef.current = setTimeout(() => {
            if (!regionRef.current?.contains(document.activeElement)) setOpen(false);
        }, delayMs);
    }

    useEffect(() => () => clearClose(), []);

    return (
        <div
            ref={regionRef}
            className={className}
            onPointerEnter={(event) => {
                clearClose();
                if (event.pointerType !== "touch") setOpen(true);
            }}
            onPointerLeave={scheduleClose}
            onFocusCapture={(event) => {
                clearClose();
                if (skipRestoredFocusRef.current && event.target instanceof Node && triggerRef.current?.contains(event.target)) {
                    skipRestoredFocusRef.current = false;
                    return;
                }
                setOpen(true);
            }}
            onBlurCapture={(event) => {
                const next = event.relatedTarget;
                if (next instanceof Node && regionRef.current?.contains(next)) return;
                queueMicrotask(() => {
                    if (!regionRef.current?.contains(document.activeElement)) setOpen(false);
                });
            }}
            onKeyDown={(event) => {
                if (event.key !== "Escape" || !open) return;
                event.preventDefault();
                event.stopPropagation();
                clearClose();
                setOpen(false);
                if (document.activeElement !== triggerRef.current) {
                    skipRestoredFocusRef.current = true;
                    triggerRef.current?.focus();
                }
            }}
        >
            <Popover
                open={open}
                title={title}
                onClose={() => setOpen(false)}
                trigger={
                    <Button
                        ref={triggerRef}
                        variant="secondary"
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        onClick={() => {
                            clearClose();
                            setOpen(true);
                        }}
                    >
                        {label}
                    </Button>
                }
            >
                <div onPointerEnter={clearClose} className="flex flex-col gap-spacing-03">
                    {children}
                </div>
            </Popover>
        </div>
    );
}
