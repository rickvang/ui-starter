import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { cx } from "../../utils/cx";
import { type Density, useDensity } from "./density";
import { Field, fieldDescribedBy } from "./field";

export type FileFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue"> & {
    label: string;
    hint?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    density?: Density;
    layout?: "stacked" | "horizontal";
};

const fileClass: Record<Density, string> = {
    dense: "h-control-dense w-full min-w-0 rounded-md border border-line bg-surface text-xs text-ink file:mr-spacing-03 file:h-control-dense file:border-0 file:bg-selected file:px-spacing-03 file:text-xs file:font-medium file:text-ink focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
    standard: "h-control-standard w-full min-w-0 rounded-md border border-line bg-surface text-sm text-ink file:mr-spacing-03 file:h-control-standard file:border-0 file:bg-selected file:px-spacing-03 file:text-sm file:font-medium file:text-ink focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
    wide: "h-control-wide w-full min-w-0 rounded-md border border-line bg-surface text-sm text-ink file:mr-spacing-04 file:h-control-wide file:border-0 file:bg-selected file:px-spacing-04 file:text-sm file:font-medium file:text-ink focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
};

/** A native file input with the shared Field label, hint, error, and required behavior. */
export function FileField({ label, hint, error, required, density, layout = "stacked", id, className, ...props }: FileFieldProps) {
    const resolved = useDensity(density);
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
        <Field label={label} hint={hint} error={error} required={required} htmlFor={fieldId} layout={layout} density={resolved} className={className}>
            <input
                type="file"
                className={cx(fileClass[resolved], error ? "border-danger" : undefined)}
                {...props}
                id={fieldId}
                aria-describedby={fieldDescribedBy(fieldId, hint, error)}
                aria-invalid={error ? true : undefined}
                required={required || undefined}
            />
        </Field>
    );
}
