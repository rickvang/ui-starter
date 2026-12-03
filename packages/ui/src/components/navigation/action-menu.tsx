import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";

type ActionMenuItemBase = {
    id: string;
    label: string;
    disabled?: boolean;
};

type ActionMenuAction = ActionMenuItemBase & { kind: "action"; onSelect: () => void };
type ActionMenuCheckable = ActionMenuItemBase & { kind: "checkable"; checked: boolean; onCheckedChange: (checked: boolean) => void };
type ActionMenuRadio = ActionMenuItemBase & { kind: "radio"; checked: boolean; onSelect: () => void };
type ActionMenuSeparator = { id: string; kind: "separator" };
type ActionMenuGroup = { id: string; kind: "group"; label: string; items: readonly ActionMenuItem[] };
type ActionMenuSubmenu = ActionMenuItemBase & { kind: "submenu"; items: readonly ActionMenuItem[] };

/** Menu actions remain caller-owned; callbacks do not imply persistence or service work. */
export type ActionMenuItem =
    | ActionMenuAction
    | ActionMenuCheckable
    | ActionMenuRadio
    | ActionMenuSeparator
    | ActionMenuGroup
    | ActionMenuSubmenu;

export type ActionMenuProps = {
    label: string;
    items: readonly ActionMenuItem[];
    className?: string;
    triggerClassName?: string;
    triggerTabIndex?: number;
    onTriggerFocus?: () => void;
    align?: "start" | "end";
    /** Add an attached action trigger to a focusable context area. */
    contextMenuEnabled?: boolean;
    contextLabel?: string;
    /** Content that receives pointer and keyboard context-menu activation. */
    children?: ReactNode;
};

type Entry = { item: ActionMenuItem; path: string };

function entries(items: readonly ActionMenuItem[], prefix = ""): Entry[] {
    return items.flatMap((item, index) => {
        const path = prefix ? `${prefix}/${index}` : String(index);
        if (item.kind === "group") return entries(item.items, path);
        if (item.kind === "separator" || item.disabled) return [];
        return [{ item, path }];
    });
}

function pathIsWithin(path: string, ancestor: string) {
    return path === ancestor || path.startsWith(`${ancestor}/`);
}

export function ActionMenu({
    label,
    items,
    className,
    triggerClassName,
    triggerTabIndex,
    onTriggerFocus,
    align = "start",
    contextMenuEnabled = false,
    contextLabel,
    children,
}: ActionMenuProps) {
    const [open, setOpen] = useState(false);
    const [activePath, setActivePath] = useState("");
    const [openSubmenus, setOpenSubmenus] = useState<string[]>([]);
    const [contextPosition, setContextPosition] = useState<{ x: number; y: number }>();
    const menuId = useId();
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef(new Map<string, HTMLButtonElement>());
    const rootRef = useRef<HTMLDivElement>(null);
    const [submenuPositions, setSubmenuPositions] = useState<Record<string, { left: number; top: number }>>({});
    const [rootMenuPosition, setRootMenuPosition] = useState<{ left: number; top: number; maxHeight: number }>();

    function getSubmenuPosition(path: string) {
        const anchor = itemRefs.current.get(path);
        if (!anchor) return undefined;
        const rect = anchor.getBoundingClientRect();
        const width = Math.min(208, window.innerWidth - 16);
        const placeLeft = window.innerWidth - rect.right < width + 8;
        return {
            left: placeLeft ? Math.max(8, rect.left - width) : Math.min(rect.right, window.innerWidth - width - 8),
            top: Math.max(8, Math.min(rect.top, window.innerHeight - 264)),
        };
    }

    function updateSubmenuPositions(paths = openSubmenus) {
        const next: Record<string, { left: number; top: number }> = {};
        for (const path of paths) {
            const position = getSubmenuPosition(path);
            if (position) next[path] = position;
        }
        setSubmenuPositions(next);
    }

    function updateRootMenuPosition() {
        if (contextPosition || !triggerRef.current || !menuRef.current) return;
        const trigger = triggerRef.current.getBoundingClientRect();
        const menu = menuRef.current.getBoundingClientRect();
        const maxHeight = Math.max(96, window.innerHeight - 16);
        const width = Math.min(menu.width, window.innerWidth - 16);
        const preferredLeft = align === "end" ? trigger.right - width : trigger.left;
        const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - width - 8));
        const preferredTop = trigger.bottom + 8;
        const top = preferredTop + Math.min(menu.height, maxHeight) > window.innerHeight - 8 && trigger.top - menu.height - 8 >= 8
            ? trigger.top - menu.height - 8
            : Math.max(8, Math.min(preferredTop, window.innerHeight - Math.min(menu.height, maxHeight) - 8));
        setRootMenuPosition((previous) => previous?.left === left && previous.top === top && previous.maxHeight === maxHeight
            ? previous
            : { left, top, maxHeight });
    }

    function focusPath(path: string) {
        setActivePath(path);
        requestAnimationFrame(() => itemRefs.current.get(path)?.focus());
    }

    function close(restoreFocus: boolean) {
        setOpen(false);
        setOpenSubmenus([]);
        setSubmenuPositions({});
        setRootMenuPosition(undefined);
        setContextPosition(undefined);
        if (restoreFocus && triggerRef.current?.isConnected && !triggerRef.current.disabled) triggerRef.current.focus();
    }

    function openAt(entry: Entry | undefined, position?: { x: number; y: number }) {
        const first = entry ?? entries(items)[0];
        setActivePath(first?.path ?? "");
        setOpenSubmenus([]);
        setSubmenuPositions({});
        setRootMenuPosition(undefined);
        setContextPosition(position);
        setOpen(true);
    }

    function openSubmenu(path: string, submenuItems: readonly ActionMenuItem[]) {
        const next = openSubmenus.filter((existing) => pathIsWithin(path, existing));
        next.push(path);
        setOpenSubmenus(next);
        const position = getSubmenuPosition(path);
        if (position) setSubmenuPositions((previous) => ({ ...previous, [path]: position }));
        const first = entries(submenuItems, path)[0];
        if (first) focusPath(first.path);
    }

    useEffect(() => {
        if (!open) return;
        const frame = requestAnimationFrame(() => {
            if (activePath) itemRefs.current.get(activePath)?.focus();
            else menuRef.current?.focus();
        });

        function dismissOutside(event: PointerEvent) {
            const target = event.target;
            if (!(target instanceof Node) || rootRef.current?.contains(target)) return;
            if (target instanceof Element && target.closest(`[data-action-menu-portal="${menuId}"]`)) return;
            close(false);
        }

        document.addEventListener("pointerdown", dismissOutside);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("pointerdown", dismissOutside);
        };
    }, [open, menuId]);

    useEffect(() => {
        if (!open || !openSubmenus.length) return;
        const update = () => updateSubmenuPositions();
        document.addEventListener("scroll", update, true);
        window.addEventListener("resize", update);
        update();
        return () => {
            document.removeEventListener("scroll", update, true);
            window.removeEventListener("resize", update);
        };
    }, [open, openSubmenus]);

    useLayoutEffect(() => {
        if (!open || contextPosition) return;
        const update = () => updateRootMenuPosition();
        update();
        document.addEventListener("scroll", update, true);
        window.addEventListener("resize", update);
        return () => {
            document.removeEventListener("scroll", update, true);
            window.removeEventListener("resize", update);
        };
    }, [open, contextPosition, align]);

    function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>, branchPath: string) {
        event.stopPropagation();
        const candidates = entries(itemsAtPath(branchPath), branchPath);
        const current = candidates.findIndex((entry) => entry.path === activePath);
        if (event.key === "Escape") {
            event.preventDefault();
            close(true);
        } else if (event.key === "Tab") {
            close(true);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            const target = event.target as HTMLElement;
            const path = target.dataset.menuPath;
            const entry = candidates.find((candidate) => candidate.path === path);
            if (entry?.item.kind === "submenu" && event.key === "ArrowDown") {
                event.preventDefault();
                openSubmenu(entry.path, entry.item.items);
                return;
            }
            event.preventDefault();
            if (!candidates.length) return;
            const start = current < 0 ? (event.key === "ArrowDown" ? -1 : 0) : current;
            const direction = event.key === "ArrowDown" ? 1 : -1;
            focusPath(candidates[(start + direction + candidates.length) % candidates.length].path);
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            const entry = event.key === "Home" ? candidates[0] : candidates[candidates.length - 1];
            if (entry) focusPath(entry.path);
        } else if (event.key === "ArrowRight") {
            const target = event.target as HTMLElement;
            const entry = candidates.find((candidate) => candidate.path === target.dataset.menuPath);
            if (entry?.item.kind === "submenu") {
                event.preventDefault();
                openSubmenu(entry.path, entry.item.items);
            }
        } else if (event.key === "ArrowLeft" && branchPath) {
            event.preventDefault();
            setOpenSubmenus((previous) => previous.filter((path) => path !== branchPath && !pathIsWithin(path, branchPath)));
            focusPath(branchPath);
        }
    }

    function itemsAtPath(path: string): readonly ActionMenuItem[] {
        if (!path) return items;
        let level = items;
        for (const segment of path.split("/")) {
            const item = level[Number(segment)];
            if (item?.kind !== "submenu" && item?.kind !== "group") return [];
            level = item.items;
        }
        return level;
    }

    function handleContextMenu(event: React.MouseEvent<HTMLElement>) {
        if (!contextMenuEnabled) return;
        event.preventDefault();
        openAt(undefined, { x: Math.max(8, Math.min(event.clientX, window.innerWidth - 240)), y: Math.max(8, Math.min(event.clientY, window.innerHeight - 280)) });
    }

    function handleContextKey(event: KeyboardEvent<HTMLElement>) {
        if (!contextMenuEnabled || !(event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        openAt(undefined, { x: Math.max(8, Math.min(rect.left, window.innerWidth - 240)), y: Math.max(8, Math.min(rect.bottom, window.innerHeight - 280)) });
    }

    function renderItems(list: readonly ActionMenuItem[], prefix = ""): ReactNode {
        return list.map((item, index) => {
            const path = prefix ? `${prefix}/${index}` : String(index);
            if (item.kind === "separator") return <div key={path} role="separator" className="my-spacing-01 border-t border-line" />;
            if (item.kind === "group") {
                return (
                    <div key={path} role="group" aria-label={item.label} className="flex flex-col gap-spacing-01">
                        {item.label ? <div className="px-spacing-03 pt-spacing-02 text-xs font-semibold text-muted">{item.label}</div> : null}
                        {renderItems(item.items, path)}
                    </div>
                );
            }

            const submenuOpen = item.kind === "submenu" && openSubmenus.includes(path);
            const checked = item.kind === "checkable" || item.kind === "radio";
            const role = item.kind === "checkable" ? "menuitemcheckbox" : item.kind === "radio" ? "menuitemradio" : "menuitem";
            const button = (
                <button
                    key={path}
                    ref={(element) => {
                        if (element) itemRefs.current.set(path, element);
                        else itemRefs.current.delete(path);
                    }}
                    type="button"
                    role={role}
                    aria-checked={checked ? item.checked : undefined}
                    aria-haspopup={item.kind === "submenu" ? "menu" : undefined}
                    aria-expanded={item.kind === "submenu" ? submenuOpen : undefined}
                    aria-disabled={item.disabled || undefined}
                    disabled={item.disabled}
                    data-menu-path={path}
                    tabIndex={path === activePath && !item.disabled ? 0 : -1}
                    className="flex min-h-spacing-08 w-full items-center gap-spacing-03 rounded-sm px-spacing-03 text-left text-sm text-ink hover:bg-canvas focus-visible:bg-canvas focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50"
                    onFocus={() => setActivePath(path)}
                    onPointerEnter={() => {
                        if (item.kind === "submenu" && !item.disabled) {
                            const ancestors = openSubmenus.filter((existing) => pathIsWithin(path, existing));
                            if (!ancestors.includes(path)) {
                                setOpenSubmenus([...ancestors, path]);
                                const position = getSubmenuPosition(path);
                                if (position) setSubmenuPositions((previous) => ({ ...previous, [path]: position }));
                            }
                        }
                    }}
                    onClick={() => {
                        if (item.disabled) return;
                        if (item.kind === "checkable") item.onCheckedChange(!item.checked);
                        else if (item.kind === "radio") item.onSelect();
                        else if (item.kind === "submenu") {
                            if (submenuOpen) {
                                setOpenSubmenus((previous) => previous.filter((entry) => !pathIsWithin(entry, path)));
                                setSubmenuPositions((previous) => Object.fromEntries(Object.entries(previous).filter(([entry]) => !pathIsWithin(entry, path))));
                            }
                            else openSubmenu(path, item.items);
                        } else {
                            item.onSelect();
                            close(true);
                        }
                    }}
                >
                    {checked ? <span aria-hidden="true" className="inline-block w-spacing-04">{item.checked ? "✓" : ""}</span> : null}
                    <span className="min-w-0 flex-1">{item.label}</span>
                    {item.kind === "submenu" ? <span aria-hidden="true">›</span> : null}
                </button>
            );

            if (item.kind !== "submenu") return button;
            const position = submenuPositions[path] ?? getSubmenuPosition(path);
            return (
                <div key={path}>
                    {button}
                    {submenuOpen && position ? createPortal(
                        <div data-action-menu-portal={menuId} style={{ position: "fixed", left: position.left, top: position.top, width: "min(13rem, calc(100vw - 1rem))", zIndex: 40 }} className="rounded-md border border-line bg-surface p-spacing-02 shadow-lg">
                            <div role="menu" aria-label={item.label} aria-orientation="vertical" onKeyDown={(event) => onMenuKeyDown(event, path)} className="flex max-h-64 min-w-48 flex-col gap-spacing-01 overflow-y-auto">
                                {renderItems(item.items, path)}
                            </div>
                        </div>,
                        document.body,
                    ) : null}
                </div>
            );
        });
    }

    const menuStyle = contextPosition
        ? { position: "fixed" as const, left: contextPosition.x, top: contextPosition.y, maxHeight: Math.max(96, window.innerHeight - 16) }
        : rootMenuPosition
            ? { position: "fixed" as const, left: rootMenuPosition.left, top: rootMenuPosition.top, maxHeight: rootMenuPosition.maxHeight }
            : { position: "fixed" as const, visibility: "hidden" as const };

    return (
        <div ref={rootRef} className={cx("relative inline-flex flex-col items-start gap-spacing-02", className)}>
            {children ? (
                <div
                    role={contextMenuEnabled ? "group" : undefined}
                    aria-label={contextMenuEnabled ? contextLabel ?? `${label} context actions` : undefined}
                    tabIndex={contextMenuEnabled ? 0 : undefined}
                    className="outline-none"
                    onContextMenu={handleContextMenu}
                    onKeyDown={handleContextKey}
                >
                    {children}
                </div>
            ) : null}
            <div className="relative inline-flex">
            <Button
                ref={triggerRef}
                variant="secondary"
                className={triggerClassName}
                tabIndex={triggerTabIndex}
                onFocus={onTriggerFocus}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => (open ? close(true) : openAt(undefined))}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                        event.preventDefault();
                        openAt(entries(items)[0]);
                    } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        openAt(entries(items).at(-1));
                    } else if (contextMenuEnabled && (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))) {
                        event.preventDefault();
                        const rect = event.currentTarget.getBoundingClientRect();
                        openAt(undefined, { x: Math.max(8, Math.min(rect.left, window.innerWidth - 240)), y: Math.max(8, Math.min(rect.bottom, window.innerHeight - 280)) });
                    }
                }}
            >
                {label}
            </Button>
            {open ? (
                <div
                    ref={menuRef}
                    id={menuId}
                    role="menu"
                    aria-label={label}
                    aria-orientation="vertical"
                    tabIndex={-1}
                    style={menuStyle}
                    onKeyDown={(event) => onMenuKeyDown(event, "")}
                    className={cx(
                        "z-30 flex max-h-80 min-w-48 flex-col gap-spacing-01 overflow-y-auto rounded-md border border-line bg-surface p-spacing-02 shadow-lg focus-visible:focus-ring",
                    )}
                >
                    {items.length ? renderItems(items) : <p className="px-spacing-03 py-spacing-02 text-sm text-muted">No actions available.</p>}
                </div>
            ) : null}
            </div>
        </div>
    );
}
