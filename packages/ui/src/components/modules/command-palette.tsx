import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";

export type CommandPaletteCommand = {
    id: string;
    label: string;
    description?: string;
    keywords?: readonly string[];
    disabled?: boolean;
    onSelect: () => void;
};

export type CommandPaletteProps = {
    commands: readonly CommandPaletteCommand[];
    triggerLabel?: string;
    dialogLabel?: string;
    placeholder?: string;
    emptyMessage?: string;
    className?: string;
};

function firstEnabledIndex(commands: readonly CommandPaletteCommand[]): number {
    return commands.findIndex((command) => !command.disabled);
}

function nextEnabledIndex(commands: readonly CommandPaletteCommand[], from: number, direction: 1 | -1): number {
    if (!commands.length) return -1;
    const start = from < 0 ? (direction === 1 ? -1 : 0) : from;
    for (let offset = 1; offset <= commands.length; offset += 1) {
        const index = (start + direction * offset + commands.length) % commands.length;
        if (!commands[index].disabled) return index;
    }
    return -1;
}

export function CommandPalette({
    commands,
    triggerLabel = "Commands",
    dialogLabel = "Command palette",
    placeholder = "Search commands…",
    emptyMessage = "No commands found.",
    className,
}: CommandPaletteProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(-1);
    const instanceId = useId();
    const dialogLabelId = `${instanceId}-title`;
    const searchId = `${instanceId}-search`;
    const listboxId = `${instanceId}-options`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const wasOpen = useRef(false);

    const filteredCommands = useMemo(() => {
        const search = query.trim().toLocaleLowerCase();
        if (!search) return commands;
        return commands.filter((command) => [command.label, command.description ?? "", ...(command.keywords ?? [])].join(" ").toLocaleLowerCase().includes(search));
    }, [commands, query]);
    const activeCommand = filteredCommands[activeIndex];

    useEffect(() => {
        if (open) {
            wasOpen.current = true;
            setQuery("");
            setActiveIndex(firstEnabledIndex(commands));
            const frame = requestAnimationFrame(() => inputRef.current?.focus());
            return () => cancelAnimationFrame(frame);
        }
        if (wasOpen.current) {
            wasOpen.current = false;
            const trigger = triggerRef.current;
            if (trigger?.isConnected && !trigger.disabled && !trigger.closest("[inert]")) trigger.focus();
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;
        if (!activeCommand || activeCommand.disabled) setActiveIndex(firstEnabledIndex(filteredCommands));
    }, [open, filteredCommands, activeCommand]);

    function close() {
        setOpen(false);
    }

    function runCommand(command: CommandPaletteCommand | undefined) {
        if (!command || command.disabled) return;
        command.onSelect();
        close();
    }

    function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Escape") {
            event.preventDefault();
            close();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(nextEnabledIndex(filteredCommands, activeIndex, event.key === "ArrowDown" ? 1 : -1));
        } else if (event.key === "Home") {
            event.preventDefault();
            setActiveIndex(firstEnabledIndex(filteredCommands));
        } else if (event.key === "End") {
            event.preventDefault();
            setActiveIndex(nextEnabledIndex(filteredCommands, 0, -1));
        } else if (event.key === "Enter") {
            event.preventDefault();
            runCommand(activeCommand);
        }
    }

    function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === "Escape") {
            event.preventDefault();
            close();
            return;
        }
        if (event.key === "Tab") {
            event.preventDefault();
            if (document.activeElement === closeRef.current) inputRef.current?.focus();
            else closeRef.current?.focus();
        }
    }

    return (
        <>
            <Button
                ref={triggerRef}
                variant="secondary"
                className={className}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
            >
                {triggerLabel}
            </Button>
            {open ? createPortal(
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-overlay/50 px-spacing-04 py-[12vh]" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={dialogLabelId}
                        onKeyDown={onDialogKeyDown}
                        className="flex max-h-[76vh] w-[min(38rem,100%)] flex-col overflow-hidden rounded-md border border-line bg-surface shadow-xl"
                    >
                        <div className="flex items-center justify-between gap-spacing-03 border-b border-line px-spacing-04 py-spacing-03">
                            <h2 id={dialogLabelId} className="text-sm font-semibold text-ink">{dialogLabel}</h2>
                            <Button ref={closeRef} variant="ghost" size="dense" aria-label="Close commands" onClick={close}>×</Button>
                        </div>
                        <div className="flex flex-col gap-spacing-03 p-spacing-04">
                            <div className="flex flex-col gap-spacing-02">
                                <label htmlFor={searchId} className="text-sm font-medium text-ink">Search commands</label>
                                <input
                                    ref={inputRef}
                                    id={searchId}
                                    type="search"
                                    role="combobox"
                                    aria-autocomplete="list"
                                    aria-haspopup="listbox"
                                    aria-controls={listboxId}
                                    aria-expanded="true"
                                    aria-activedescendant={activeCommand && !activeCommand.disabled ? `${instanceId}-option-${activeCommand.id}` : undefined}
                                    autoComplete="off"
                                    placeholder={placeholder}
                                    value={query}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        const nextResults = commands.filter((command) => [command.label, command.description ?? "", ...(command.keywords ?? [])].join(" ").toLocaleLowerCase().includes(value.trim().toLocaleLowerCase()));
                                        setQuery(value);
                                        setActiveIndex(firstEnabledIndex(nextResults));
                                    }}
                                    onKeyDown={onSearchKeyDown}
                                    className="h-spacing-07 w-full min-w-0 rounded-md border border-line bg-surface px-spacing-03 text-sm text-ink outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-spacing-01 focus-visible:outline-focus"
                                />
                            </div>
                            <p role="status" aria-live="polite" className="text-xs text-muted">
                                {filteredCommands.length ? `${filteredCommands.length} command${filteredCommands.length === 1 ? "" : "s"}` : emptyMessage}
                            </p>
                            <div id={listboxId} role="listbox" aria-label="Commands" className="flex max-h-[50vh] flex-col gap-spacing-01 overflow-y-auto">
                                {filteredCommands.map((command, index) => {
                                    const active = index === activeIndex && !command.disabled;
                                    return (
                                        <div
                                            key={command.id}
                                            id={`${instanceId}-option-${command.id}`}
                                            role="option"
                                            aria-selected={active}
                                            aria-disabled={command.disabled || undefined}
                                            onMouseMove={() => { if (!command.disabled) setActiveIndex(index); }}
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={() => runCommand(command)}
                                            className={cx(
                                                "flex cursor-pointer flex-col gap-spacing-01 rounded-sm px-spacing-03 py-spacing-02 text-sm text-ink",
                                                active ? "bg-selected" : "hover:bg-canvas",
                                                command.disabled ? "cursor-not-allowed opacity-50" : undefined,
                                            )}
                                        >
                                            <span className="font-medium">{command.label}</span>
                                            {command.description ? <span className="text-xs text-muted">{command.description}</span> : null}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body,
            ) : null}
        </>
    );
}
