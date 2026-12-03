import { type HTMLAttributes, useId } from "react";
import { cx } from "../../utils/cx";

export type AvatarPresence = "available" | "away" | "offline";
export type AvatarProps = HTMLAttributes<HTMLSpanElement> & {
    name: string;
    presence?: AvatarPresence;
};

const presenceClass: Record<AvatarPresence, string> = {
    available: "bg-success", away: "bg-warning", offline: "bg-muted",
};

export function Avatar({ name, presence, className, ...props }: AvatarProps) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]?.toUpperCase() ?? "").join("");
    return <span role="img" aria-label={presence ? name + ", " + presence : name}
        className={cx("relative inline-flex size-spacing-07 shrink-0 items-center justify-center rounded-full bg-selected text-xs font-medium text-ink", className)}
        {...props}>
        {initials}
        {presence && <span aria-hidden="true" className={cx("absolute -bottom-px -end-px size-spacing-03 rounded-full border-2 border-surface", presenceClass[presence])} />}
    </span>;
}

export interface AvatarMember { id: string; name: string; presence?: AvatarPresence }

export function AvatarGroup({ label, members, maxVisible = 3 }: {
    label: string;
    members: readonly AvatarMember[];
    maxVisible?: number;
}) {
    const heading = useId();
    const limit = Number.isFinite(maxVisible) ? Math.max(0, Math.floor(maxVisible)) : 3;
    const remaining = members.slice(limit);
    return <div role="group" aria-labelledby={heading} className="min-w-0 space-y-spacing-02">
        <p id={heading} className="text-sm font-medium text-ink">{label}</p>
        <ul aria-label={label} className="flex flex-wrap items-center gap-spacing-02">
            {members.slice(0, limit).map(member => <li key={member.id}><Avatar name={member.name} presence={member.presence} /></li>)}
        </ul>
        {remaining.length > 0 && <details className="text-sm text-ink">
            <summary className="w-fit cursor-pointer rounded-sm focus-visible:focus-ring">{remaining.length} more {remaining.length === 1 ? "person" : "people"}</summary>
            <ul aria-label="Additional people" className="mt-spacing-02 space-y-spacing-02">
                {remaining.map(member => <li key={member.id} className="flex items-center gap-spacing-03"><Avatar name={member.name} presence={member.presence} aria-hidden="true" />
                    <span>{member.name}{member.presence ? ", " + member.presence : ""}</span></li>)}
            </ul>
        </details>}
    </div>;
}
