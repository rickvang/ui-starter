import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils/cx";

export interface Destination {
    href: string;
    label: string;
}

export interface DestinationGroup {
    id: string;
    label: string;
    destinations: readonly Destination[];
}

export type DestinationNavProps = Omit<ComponentPropsWithoutRef<"nav">, "children"> & {
    label: string;
    destinations?: readonly Destination[];
    groups?: readonly DestinationGroup[];
    currentHref: string;
    layout?: "bar" | "sidebar";
};

/** Route selection stays with the application. Links retain normal browser navigation. */
export function DestinationNav({
    label,
    destinations = [],
    groups,
    currentHref,
    layout = "bar",
    className,
    ...props
}: DestinationNavProps) {
    const sidebar = layout === "sidebar";
    return (
        <nav
            {...props}
            aria-label={label}
            className={cx(
                sidebar ? "min-w-0" : "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-spacing-02 pb-[env(safe-area-inset-bottom)] sm:static sm:border-0 sm:bg-transparent sm:p-0",
                className,
            )}
        >
            {groups ? (
                <ul className={cx("flex min-w-0 list-none gap-spacing-03", sidebar ? "flex-col" : "overflow-x-auto sm:flex-col")}>
                    {groups.map((group) => {
                        const currentInGroup = group.destinations.some(({ href }) => href === currentHref);
                        return (
                            <li key={group.id} className="min-w-0">
                                <details open={currentInGroup} className="group">
                                    <summary className="flex min-h-control-standard cursor-pointer list-none items-center justify-between gap-spacing-03 rounded-md px-spacing-03 text-sm font-semibold text-ink marker:hidden focus-visible:focus-ring hover:bg-selected [&::-webkit-details-marker]:hidden">
                                        {group.label}
                                        <span aria-hidden="true" className="text-muted group-open:rotate-90">›</span>
                                    </summary>
                                    <ul className="mt-spacing-01 flex list-none flex-col border-l border-line pl-spacing-02">
                                        {group.destinations.map(({ href, label: text }) => (
                                            <li key={href}>
                                                <a
                                                    href={href}
                                                    target={href.startsWith("#") ? "_self" : undefined}
                                                    aria-current={href === currentHref ? "page" : undefined}
                                                    className="m-spacing-01 flex min-h-11 items-center rounded-md px-spacing-03 text-sm text-muted hover:bg-selected aria-[current=page]:bg-selected aria-[current=page]:font-semibold aria-[current=page]:text-ink focus-visible:focus-ring"
                                                >
                                                    {text}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <ul className={cx("flex min-w-0 list-none", sidebar ? "flex-col" : "overflow-x-auto sm:flex-col")}>
                    {destinations.map(({ href, label: text }) => (
                        <li key={href} className="flex min-w-0 flex-1 sm:flex-none">
                            <a
                                href={href}
                                target={href.startsWith("#") ? "_self" : undefined}
                                aria-current={href === currentHref ? "page" : undefined}
                                className="focus-visible:focus-ring m-spacing-01 flex min-h-11 flex-1 items-center justify-center rounded-md px-spacing-03 text-center text-sm text-muted hover:bg-selected aria-[current=page]:bg-selected aria-[current=page]:font-semibold aria-[current=page]:text-ink sm:justify-start sm:text-left"
                            >
                                {text}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </nav>
    );
}
