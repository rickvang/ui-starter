import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { cx } from "../../utils/cx";
import { type Density, useDensity } from "./density";
import { Field, fieldDescribedBy } from "./field";

type TextFieldLayout = "stacked" | "horizontal";

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
    label: string;
    hint?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    layout?: TextFieldLayout;
    density?: Density;
};

const inputClass: Record<Density, string> = {
    dense: "h-control-dense w-full min-w-0 rounded-md bg-surface px-spacing-03 text-xs text-ink outline-none placeholder:text-muted focus-visible:focus-ring",
    standard: "h-control-standard w-full min-w-0 rounded-md bg-surface px-spacing-03 text-sm text-ink outline-none placeholder:text-muted focus-visible:focus-ring",
    wide: "h-control-wide w-full min-w-0 rounded-md bg-surface px-spacing-04 text-sm text-ink outline-none placeholder:text-muted focus-visible:focus-ring",
};

export function TextField({ label, hint, error, required, layout = "stacked", density, id, className, type, ...props }: TextFieldProps) {
    const resolved = useDensity(density);
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
        <Field label={label} hint={hint} error={error} required={required} htmlFor={fieldId} layout={layout} density={resolved} className={className}>
            <input
                className={cx(
                    inputClass[resolved],
                    error ? "border border-danger" : "border border-line",
                    type === "search" ? "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none" : undefined,
                )}
                {...props}
                type={type}
                id={fieldId}
                aria-describedby={fieldDescribedBy(fieldId, hint, error)}
                aria-invalid={error ? true : undefined}
                required={required || undefined}
            />
        </Field>
    );
}
