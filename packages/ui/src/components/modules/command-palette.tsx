import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/cx";
import { Button } from "../base/button";

export type CommandPaletteCommand = {
    id: string;
    label: string;
    description?: string;
    keywords?: readonly string[];
    group?: string;
    disabled?: boolean;
    onSelect: () => void;
};

export type CommandPaletteProps = {
    commands: readonly CommandPaletteCommand[];
    triggerLabel?: string;
    dialogLabel?: string;
    placeholder?: string;
    emptyMessage?: string;
    footer?: ReactNode;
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

function filterCommands(commands: readonly CommandPaletteCommand[], query: string): readonly CommandPaletteCommand[] {
    const search = query.trim().toLocaleLowerCase();
    if (!search) return commands;
    return commands.filter((command) => [command.label, command.description ?? "", ...(command.keywords ?? [])].join(" ").toLocaleLowerCase().includes(search));
}

export function CommandPalette({
    commands,
    triggerLabel = "Commands",
    dialogLabel = "Command palette",
    placeholder = "Search commands…",
    emptyMessage = "No commands found.",
    footer,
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
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const activeOptionRef = useRef<HTMLDivElement>(null);
    const composing = useRef(false);

    const filteredCommands = useMemo(() => filterCommands(commands, query), [commands, query]);
    const groupedCommands = useMemo(() => {
        const groups = new Map<string, CommandPaletteCommand[]>();
        for (const command of filteredCommands) {
            const label = command.group?.trim() || "Commands";
            groups.set(label, [...(groups.get(label) ?? []), command]);
        }
        return [...groups];
    }, [filteredCommands]);
    const activeCommand = filteredCommands[activeIndex];

    useLayoutEffect(() => {
        if (open) {
            const dialog = dialogRef.current;
            if (dialog && !dialog.open) dialog.showModal();
            inputRef.current?.focus();
        } else if (dialogRef.current?.open) {
            dialogRef.current.close();
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;
        if (!activeCommand || activeCommand.disabled) setActiveIndex(firstEnabledIndex(filteredCommands));
    }, [open, filteredCommands, activeCommand]);

    useEffect(() => {
        activeOptionRef.current?.scrollIntoView({ block: "nearest" });
    }, [activeIndex, filteredCommands]);

    function openPalette() {
        setQuery("");
        setActiveIndex(firstEnabledIndex(commands));
        setOpen(true);
    }

    function close() {
        if (dialogRef.current?.open) dialogRef.current.close();
        setOpen(false);
    }

    function runCommand(command: CommandPaletteCommand | undefined) {
        if (!command || command.disabled) return;
        command.onSelect();
        close();
    }

    function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || composing.current) {
            if (event.key === "Escape") event.preventDefault();
            return;
        }
        if (event.key === "Escape") {
            event.preventDefault();
            close();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(nextEnabledIndex(filteredCommands, activeIndex, event.key === "ArrowDown" ? 1 : -1));
        } else if (event.key === "Enter") {
            event.preventDefault();
            runCommand(activeCommand);
        }
    }

    function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || composing.current) {
            if (event.key === "Escape") event.preventDefault();
            return;
        }
        if (event.key === "Escape") {
            event.preventDefault();
            close();
            return;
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
                onClick={() => (open ? close() : openPalette())}
            >
                {triggerLabel}
            </Button>
            {createPortal(
                <dialog
                    ref={dialogRef}
                    aria-labelledby={dialogLabelId}
                    aria-modal="true"
                    onCancel={(event) => {
                        if (composing.current) event.preventDefault();
                    }}
                    onClose={() => setOpen(false)}
                    onClick={(event) => { if (event.target === event.currentTarget) close(); }}
                    className="fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none overflow-y-auto bg-transparent p-0 text-ink backdrop:bg-overlay/50"
                >
                    <div className="mx-auto flex min-h-full w-full max-w-[38rem] items-start justify-center px-spacing-04 py-[12vh]" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
                        <div
                            onKeyDown={onDialogKeyDown}
                            className="flex max-h-[76vh] w-full flex-col overflow-hidden rounded-md border border-line bg-surface shadow-xl"
                        >
                            <div className="flex items-center justify-between gap-spacing-03 border-b border-line px-spacing-04 py-spacing-03">
                                <h2 id={dialogLabelId} className="text-sm font-semibold text-ink">{dialogLabel}</h2>
                                <Button variant="ghost" size="dense" aria-label="Close commands" onClick={close}>×</Button>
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
                                        onCompositionStart={() => { composing.current = true; }}
                                        onCompositionEnd={() => { composing.current = false; }}
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            const nextResults = filterCommands(commands, value);
                                            setQuery(value);
                                            setActiveIndex(firstEnabledIndex(nextResults));
                                        }}
                                        onKeyDown={onSearchKeyDown}
                                        className="h-control-standard w-full min-w-0 rounded-md border border-line bg-surface px-spacing-03 text-sm text-ink outline-none placeholder:text-muted focus-visible:focus-ring"
                                    />
                                </div>
                                <p role="status" aria-live="polite" className="text-xs text-muted">
                                    {filteredCommands.length ? `${filteredCommands.length} command${filteredCommands.length === 1 ? "" : "s"}` : emptyMessage}
                                </p>
                                <div id={listboxId} role="listbox" aria-label="Commands" className="flex max-h-[50vh] flex-col gap-spacing-02 overflow-y-auto">
                                    {groupedCommands.map(([group, groupCommands]) => (
                                        <div key={group} role="group" aria-label={group} className="flex flex-col gap-spacing-01">
                                            {groupedCommands.length > 1 || group !== "Commands" ? <span aria-hidden="true" className="px-spacing-03 pt-spacing-02 text-xs font-medium text-muted">{group}</span> : null}
                                            {groupCommands.map((command) => {
                                                const index = filteredCommands.indexOf(command);
                                                const active = index === activeIndex && !command.disabled;
                                                return (
                                                    <div
                                                        key={command.id}
                                                        id={`${instanceId}-option-${command.id}`}
                                                        ref={active ? activeOptionRef : undefined}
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
                                    ))}
                                </div>
                                {footer ? <div className="border-t border-line px-spacing-04 py-spacing-03 text-xs text-muted">{footer}</div> : null}
                            </div>
                        </div>
                    </div>
                </dialog>,
                document.body,
            )}
        </>
    );
}
