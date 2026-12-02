import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";
import { cx } from "../../utils/cx";
import { type Density, useDensity } from "./density";
import { Field, fieldDescribedBy } from "./field";

export type SliderProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> & {
    label: string;
    hint?: ReactNode;
    error?: ReactNode;
    required?: boolean;
    density?: Density;
};

const sliderClass: Record<Density, string> = {
    dense: "h-spacing-05 w-full cursor-pointer accent-accent focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
    standard: "h-spacing-06 w-full cursor-pointer accent-accent focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
    wide: "h-spacing-07 w-full cursor-pointer accent-accent focus-visible:focus-ring disabled:cursor-not-allowed disabled:opacity-50",
};

export function Slider({ label, hint, error, required, density, id, className, ...props }: SliderProps) {
    const resolved = useDensity(density);
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
        <Field label={label} hint={hint} error={error} required={required} htmlFor={fieldId} density={resolved} className={className}>
            <input
                type="range"
                className={cx(sliderClass[resolved], error ? "accent-danger" : undefined)}
                {...props}
                id={fieldId}
                aria-describedby={fieldDescribedBy(fieldId, hint, error)}
                aria-invalid={error ? true : undefined}
                required={required || undefined}
            />
        </Field>
    );
}
