import type { HTMLAttributes } from "react";
import { useEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { Badge } from "../base/badge";

type TimerBaseProps = HTMLAttributes<HTMLDivElement> & {
    label: string;
    warningAtMs?: number;
    warningMessage?: string;
    expiredMessage?: string;
    onExpire?: () => void;
};

export type TimerElapsedProps = TimerBaseProps & {
    mode: "elapsed";
    /** Epoch milliseconds from the consuming application. */
    startedAt: number;
    /** Optional app-owned deadline for the elapsed window. */
    deadline?: number;
};

export type TimerCountdownProps = TimerBaseProps & {
    mode: "countdown";
    /** Epoch milliseconds from the consuming application. */
    deadline: number;
    startedAt?: never;
};

export type TimerProps = TimerElapsedProps | TimerCountdownProps;

function formatDuration(milliseconds: number) {
    const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return hours > 0
        ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
        : `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function durationDateTime(milliseconds: number) {
    return `PT${Math.floor(Math.max(0, milliseconds) / 1000)}S`;
}

/** A display timer anchored to an application-owned elapsed start or deadline. */
export function Timer(timerProps: TimerProps) {
    const { label, mode, startedAt, deadline, warningAtMs, warningMessage, expiredMessage, onExpire, className, ...props } = timerProps;
    const [now, setNow] = useState(() => Date.now());
    const expirationNotified = useRef(false);
    useEffect(() => {
        const update = () => setNow(Date.now());
        update();
        const interval = window.setInterval(update, 1000);
        return () => window.clearInterval(interval);
    }, []);

    const remaining = mode === "countdown" ? deadline - now : undefined;
    const elapsed = mode === "elapsed" ? now - startedAt : undefined;
    const elapsedDeadline = mode === "elapsed" ? deadline : undefined;
    const duration = mode === "countdown" ? Math.max(0, remaining ?? 0) : Math.max(0, elapsed ?? 0);
    const expired = mode === "countdown" ? (remaining ?? 0) <= 0 : elapsedDeadline !== undefined && now >= elapsedDeadline;
    const threshold = warningAtMs ?? (mode === "countdown" ? 60_000 : undefined);
    const warning = !expired && threshold !== undefined && (mode === "countdown" ? (remaining ?? 0) <= threshold : (elapsed ?? 0) >= threshold);
    const phase = expired ? "expired" : warning ? "warning" : "normal";
    const statusText = expired
        ? expiredMessage ?? (mode === "countdown" ? "Countdown complete." : "Time window ended.")
        : warning
          ? warningMessage ?? (mode === "countdown" ? "Time is almost up." : "Elapsed time reached its threshold.")
          : undefined;

    useEffect(() => {
        if (phase === "expired" && !expirationNotified.current) {
            expirationNotified.current = true;
            onExpire?.();
        } else if (phase !== "expired") {
            expirationNotified.current = false;
        }
    }, [phase, onExpire]);

    return (
        <div className={cx("flex flex-col gap-spacing-02", className)} {...props}>
            <span className="text-sm font-medium text-ink">{label}</span>
            <time role="timer" aria-label={label} aria-live="off" dateTime={durationDateTime(duration)} className="font-mono text-2xl font-semibold tabular-nums text-ink">
                {formatDuration(duration)}
            </time>
            {statusText ? (
                <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted">
                    <Badge variant={phase === "expired" ? "danger" : "warning"} className={phase === "warning" ? "animate-pulse motion-reduce:animate-none" : undefined}>
                        {statusText}
                    </Badge>
                </p>
            ) : null}
        </div>
    );
}
