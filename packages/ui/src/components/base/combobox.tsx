import type { InputHTMLAttributes, Ref } from "react";
import { useId, useState } from "react";
import { cx } from "../../utils/cx";
import { type Density, useDensity } from "./density";
import { Field, fieldDescribedBy } from "./field";

export type ComboboxOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

export type ComboboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> & {
    label: string;
    options: readonly ComboboxOption[];
    value: string | null;
    onValueChange: (value: string) => void;
    hint?: string;
    error?: string;
    required?: boolean;
    density?: Density;
    inputRef?: Ref<HTMLInputElement>;
};

export function Combobox({
    label, options, value, onValueChange, hint, error, required, density, inputRef, id, className, disabled,
    onCompositionStart, onCompositionEnd, ...inputProps
}: ComboboxProps) {
    const resolved = useDensity(density);
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listboxId = `${inputId}-options`;
    const selected = options.find((option) => option.value === value);
    const [query, setQuery] = useState("");
    const [editing, setEditing] = useState(false);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [composing, setComposing] = useState(false);
    const displayedValue = editing ? query : selected?.label || "";
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const filteredOptions = options.filter((option) => option.label.toLocaleLowerCase().includes(normalizedQuery));
    const activeOption = filteredOptions[activeIndex];

    const setInputRef = (node: HTMLInputElement | null) => {
        if (typeof inputRef === "function") inputRef(node);
        else if (inputRef) inputRef.current = node;
    };

    const resetSearch = () => {
        setOpen(false);
        setQuery("");
        setEditing(false);
        setActiveIndex(-1);
    };

    const choose = (option: ComboboxOption) => {
        if (option.disabled) return;
        onValueChange(option.value);
        resetSearch();
    };

    const moveActive = (direction: 1 | -1) => {
        if (filteredOptions.length === 0) return;
        setOpen(true);
        let next = activeIndex < 0
            ? (direction === 1 ? 0 : filteredOptions.length - 1)
            : (activeIndex + direction + filteredOptions.length) % filteredOptions.length;
        for (let attempts = 0; attempts < filteredOptions.length; attempts += 1) {
            if (!filteredOptions[next]?.disabled) {
                setActiveIndex(next);
                return;
            }
            next = (next + direction + filteredOptions.length) % filteredOptions.length;
        }
    };

    return (
        <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId} density={resolved} className={className}>
            <div className="relative min-w-0" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) resetSearch();
            }}>
                <input
                    {...inputProps}
                    ref={setInputRef}
                    id={inputId}
                    type="text"
                    role="combobox"
                    autoComplete="off"
                    disabled={disabled}
                    required={required}
                    value={displayedValue}
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    aria-activedescendant={open && activeOption && !activeOption.disabled ? `${listboxId}-${activeOption.value}` : undefined}
                    aria-describedby={fieldDescribedBy(inputId, hint, error)}
                    aria-invalid={error ? true : undefined}
                    className={cx(
                        "h-spacing-07 w-full rounded-md border bg-surface px-spacing-03 text-sm text-ink outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-spacing-01 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
                        error ? "border-danger" : "border-line",
                    )}
                    onFocus={(event) => {
                        inputProps.onFocus?.(event);
                        setEditing(true);
                        setQuery("");
                        setActiveIndex(-1);
                        setOpen(true);
                    }}
                    onChange={(event) => {
                        setEditing(true);
                        setQuery(event.currentTarget.value);
                        setActiveIndex(-1);
                        setOpen(true);
                    }}
                    onCompositionStart={(event) => {
                        setComposing(true);
                        onCompositionStart?.(event);
                    }}
                    onCompositionEnd={(event) => {
                        setComposing(false);
                        onCompositionEnd?.(event);
                    }}
                    onKeyDown={(event) => {
                        inputProps.onKeyDown?.(event);
                        if (event.defaultPrevented || composing || event.nativeEvent.isComposing) return;
                        if (event.key === "ArrowDown") {
                            event.preventDefault();
                            moveActive(1);
                        } else if (event.key === "ArrowUp") {
                            event.preventDefault();
                            moveActive(-1);
                        } else if (event.key === "Enter" && open) {
                            event.preventDefault();
                            if (activeOption) choose(activeOption);
                        } else if (event.key === "Escape" && open) {
                            event.preventDefault();
                            resetSearch();
                        } else if (event.key === "Tab") {
                            resetSearch();
                        }
                    }}
                />
                {open ? (
                    <div id={listboxId} role="listbox" aria-label={`${label} options`} className="absolute z-20 mt-spacing-01 max-h-60 w-full overflow-auto rounded-md border border-line bg-surface p-spacing-01 shadow-lg">
                        {filteredOptions.length > 0 ? filteredOptions.map((option, index) => (
                            <div
                                key={option.value}
                                id={`${listboxId}-${option.value}`}
                                role="option"
                                aria-selected={option.value === value}
                                aria-disabled={option.disabled || undefined}
                                className={cx(
                                    "cursor-pointer rounded-sm px-spacing-03 py-spacing-02 text-sm text-ink",
                                    index === activeIndex && !option.disabled ? "bg-canvas" : undefined,
                                    option.disabled ? "cursor-not-allowed opacity-50" : "",
                                )}
                                onMouseDown={(event) => event.preventDefault()}
                                onMouseMove={() => { if (!option.disabled) setActiveIndex(index); }}
                                onClick={() => choose(option)}
                            >
                                {option.label}
                            </div>
                        )) : (
                            <p role="status" className="px-spacing-03 py-spacing-02 text-sm text-muted">No matching options.</p>
                        )}
                    </div>
                ) : null}
            </div>
        </Field>
    );
}
