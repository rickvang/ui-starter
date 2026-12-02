import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils/cx";

export interface Destination {
    href: string;
    label: string;
}

export type DestinationNavProps = Omit<ComponentPropsWithoutRef<"nav">, "children"> & {
    label: string;
    destinations: readonly Destination[];
    currentHref: string;
};

/** Route selection stays with the application. Links retain normal browser navigation. */
export function DestinationNav({ label, destinations, currentHref, className, ...props }: DestinationNavProps) {
    return (
        <nav {...props} aria-label={label} className={cx(
            "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface px-spacing-02 pb-[env(safe-area-inset-bottom)] sm:static sm:border-0 sm:bg-transparent sm:p-0",
            className,
        )}>
            <ul className="flex min-w-0 list-none overflow-x-auto sm:flex-col">
                {destinations.map(({ href, label: text }) => (
                    <li key={href} className="flex min-w-0 flex-1 sm:flex-none">
                        <a
                            href={href}
                            aria-current={href === currentHref ? "page" : undefined}
                            className="focus-visible:focus-ring m-spacing-01 flex min-h-11 flex-1 items-center justify-center rounded-md px-spacing-03 text-center text-sm text-muted hover:bg-selected aria-[current=page]:bg-selected aria-[current=page]:font-semibold aria-[current=page]:text-ink sm:justify-start sm:text-left"
                        >
                            {text}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
