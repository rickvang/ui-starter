import { catalogSetupSnippet } from "./copyable-snippets";

export const comboboxSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { Combobox } from "@ui-starter/ui";

export function RoleCombobox() {
    const [role, setRole] = useState<string | null>(null);

    return (
        <Combobox
            label="Role"
            name="role"
            required
            options={[
                { value: "owner", label: "Owner" },
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
            ]}
            value={role}
            onValueChange={setRole}
        />
    );
}`;
export const valueTokensSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { ValueTokens, type ValueTokenItem } from "@ui-starter/ui";

export function SelectedPeople() {
    const [people, setPeople] = useState<ValueTokenItem[]>([
        { value: "alex", label: "Alex Kim" },
        { value: "jordan", label: "Jordan Lee" },
    ]);

    return (
        <ValueTokens
            label="Selected people"
            items={people}
            onRemove={(value) => setPeople((current) => current.filter((person) => person.value !== value))}
        />
    );
}`;

export const filterChipSnippet = `${catalogSetupSnippet}
import { useState } from "react";
import { FilterChip } from "@ui-starter/ui";

export function ActiveFilter() {
    const [activeOnly, setActiveOnly] = useState(true);
    return <FilterChip label="Active" selected={activeOnly} onSelectedChange={setActiveOnly} />;
}`;

export const recipientPickerSnippet = `${catalogSetupSnippet}
import { useRef, useState } from "react";
import { Combobox, type ComboboxOption, ValueTokens, type ValueTokenItem } from "@ui-starter/ui";

const people: ComboboxOption[] = [
    { value: "alex", label: "Alex Kim" },
    { value: "jordan", label: "Jordan Lee" },
    { value: "sam", label: "Sam Patel" },
];

// Composition example — the caller owns IDs and selected values.
// This updates local state only; it does not send a message.
export function LocalRecipientSelection() {
    const [selected, setSelected] = useState<ValueTokenItem[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    const available = people.filter((person) => !selected.some((item) => item.value === person.value));

    return (
        <div className="flex max-w-md flex-col gap-spacing-03">
            <Combobox
                label="Recipients"
                options={available}
                value={null}
                onValueChange={(value) => {
                    const person = people.find((item) => item.value === value);
                    if (person && !selected.some((item) => item.value === value)) setSelected((current) => [...current, person]);
                }}
                placeholder="Search people"
                inputRef={inputRef}
            />
            <ValueTokens
                label="Selected recipients"
                items={selected}
                onRemove={(value) => {
                    setSelected((current) => current.filter((item) => item.value !== value));
                    inputRef.current?.focus();
                }}
            />
        </div>
    );
}`;
