import type { InputHTMLAttributes, Ref } from "react";
import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cx } from "../../utils/cx";
import { type Density, useDensity } from "./density";
import { Field, fieldDescribedBy } from "./field";

export type ComboboxOption = {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
};

export type ComboboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> & {
    label: string;
    options: readonly ComboboxOption[];
    value: string | null;
    onValueChange: (value: string) => void;
    /** Supply both props to control the query (for example while loading remote suggestions). */
    query?: string;
    onQueryChange?: (query: string) => void;
    loading?: boolean;
    loadingMessage?: string;
    noOptionsMessage?: string;
    suggestionError?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    density?: Density;
    inputRef?: Ref<HTMLInputElement>;
};

export function Combobox({
    label, options, value, onValueChange, query: queryProp, onQueryChange, loading = false, loadingMessage = "Loading suggestions…", noOptionsMessage = "No matching options.", suggestionError, hint, error, required, density, inputRef, id, className, disabled, name, form,
    onCompositionStart, onCompositionEnd, ...inputProps
}: ComboboxProps) {
    const resolved = useDensity(density);
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listboxId = `${inputId}-options`;
    const [rememberedOption, setRememberedOption] = useState<ComboboxOption | null>(null);
    const selected = options.find((option) => option.value === value) ?? (rememberedOption?.value === value ? rememberedOption : undefined);
    const [internalQuery, setInternalQuery] = useState("");
    const query = queryProp ?? internalQuery;
    const [editing, setEditing] = useState(false);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const activeRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(inputRef, () => searchRef.current!, []);
    useLayoutEffect(() => {
        searchRef.current?.setCustomValidity(required && !value ? "Choose an option from the list." : "");
    }, [required, value]);
    const [composing, setComposing] = useState(false);
    const displayedValue = editing ? query : selected?.label || "";
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const filteredOptions = options.filter((option) => `${option.label} ${option.description ?? ""}`.toLocaleLowerCase().includes(normalizedQuery));
    const activeOption = !loading && !suggestionError ? filteredOptions[activeIndex] : undefined;

    useEffect(() => {
        if (open) activeRef.current?.scrollIntoView({ block: "nearest" });
    }, [open, activeIndex, query]);

    const resetSearch = () => {
        setOpen(false);
        setInternalQuery("");
        onQueryChange?.("");
        setEditing(false);
        setActiveIndex(-1);
    };

    const choose = (option: ComboboxOption) => {
        if (option.disabled) return;
        setRememberedOption(option);
        onValueChange(option.value);
        resetSearch();
    };

    const moveActive = (direction: 1 | -1) => {
        if (filteredOptions.length === 0 || loading || suggestionError) return;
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
                {name && <input type="hidden" form={form} name={name} value={value ?? ""} disabled={disabled} />}
                <input
                    {...inputProps}
                    form={form}
                    ref={searchRef}
                    id={inputId}
                    type="text"
                    role="combobox"
                    autoComplete="off"
                    disabled={disabled}
                    required={required && !value}
                    aria-required={required || undefined}
                    value={displayedValue}
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls={open && !loading && !suggestionError && filteredOptions.length > 0 ? listboxId : undefined}
                    aria-activedescendant={open && activeOption && !activeOption.disabled ? `${listboxId}-${activeOption.value}` : undefined}
                    aria-describedby={fieldDescribedBy(inputId, hint, error)}
                    aria-invalid={error ? true : undefined}
                    className={cx(
                        "w-full min-w-0 rounded-md border bg-surface text-ink outline-none placeholder:text-muted focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
                        { dense: "h-control-dense px-spacing-03 text-xs", standard: "h-control-standard px-spacing-03 text-sm", wide: "h-control-wide px-spacing-04 text-sm" }[resolved],
                        error ? "border-danger" : "border-line",
                    )}
                    onClick={(event) => {
                        inputProps.onClick?.(event);
                        if (!event.defaultPrevented) setOpen(true);
                    }}
                    onChange={(event) => {
                        setEditing(true);
                        if (queryProp === undefined) setInternalQuery(event.currentTarget.value);
                        onQueryChange?.(event.currentTarget.value);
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
                        if (event.defaultPrevented || composing || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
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
                    <div className="absolute z-20 mt-spacing-01 max-h-60 w-full overflow-auto rounded-md border border-line bg-surface p-spacing-01 shadow-lg">
                        {loading ? <p role="status" className="px-spacing-03 py-spacing-02 text-sm text-muted">{loadingMessage}</p> : suggestionError ? <p role="alert" className="px-spacing-03 py-spacing-02 text-sm text-danger">{suggestionError}</p> : filteredOptions.length > 0 ? (
                            <div id={listboxId} role="listbox" aria-label={`${label} options`}>
                                {filteredOptions.map((option, index) => (
                                    <div
                                        key={option.value}
                                        id={`${listboxId}-${option.value}`}
                                        ref={index === activeIndex ? activeRef : undefined}
                                        role="option"
                                        aria-selected={option.value === value}
                                        aria-disabled={option.disabled || undefined}
                                        className={cx(
                                            "cursor-pointer rounded-sm px-spacing-03 py-spacing-02 text-sm text-ink",
                                            index === activeIndex && !option.disabled ? "bg-selected" : undefined,
                                            option.disabled ? "cursor-not-allowed opacity-50" : "",
                                        )}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onMouseMove={() => { if (!option.disabled) setActiveIndex(index); }}
                                        onClick={() => choose(option)}
                                    >
                                        <span className="block">{option.label}</span>
                                        {option.description ? <span className="block text-xs text-muted">{option.description}</span> : null}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p role="status" className="px-spacing-03 py-spacing-02 text-sm text-muted">{noOptionsMessage}</p>
                        )}
                    </div>
                ) : null}
            </div>
        </Field>
    );
}
