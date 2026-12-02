import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { compositionNote, copyableDocs } from "../../../.storybook/copyable-snippets";
import { DocCodeSection, DocDemo, DocList, DocPage, DocSection } from "../templates/doc";
import { Combobox, type ComboboxOption } from "../base/combobox";
import { ValueTokens, type ValueTokenItem } from "../base/value-tokens";
import { recipientPickerSnippet } from "../../../.storybook/story-snippets";

const people: readonly ComboboxOption[] = [
    { value: "alex", label: "Alex Kim" },
    { value: "jordan", label: "Jordan Lee" },
    { value: "sam", label: "Sam Patel" },
    { value: "morgan", label: "Morgan Chen" },
];

const meta = {
    title: "Patterns/Recipient selection",
    parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function RecipientComposition({
    options,
    selected,
    onChange,
}: {
    options: readonly ComboboxOption[];
    selected: readonly ValueTokenItem[];
    onChange: (next: ValueTokenItem[]) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const available = options.filter((option) => !selected.some((item) => item.value === option.value));

    return (
        <div className="flex flex-col gap-spacing-03">
            <Combobox
                label="Recipients"
                options={available}
                value={null}
                onValueChange={(value) => {
                    const option = options.find((item) => item.value === value);
                    if (option && !selected.some((item) => item.value === value)) onChange([...selected, option]);
                }}
                placeholder="Search people"
                hint="Choose one or more people."
                inputRef={inputRef}
            />
            <ValueTokens
                label="Selected recipients"
                items={selected}
                onRemove={(value) => {
                    onChange(selected.filter((item) => item.value !== value));
                    inputRef.current?.focus();
                }}
            />
        </div>
    );
}

function LocalRecipientPreview() {
    const [selected, setSelected] = useState<ValueTokenItem[]>([people[0]!]);
    const result = selected.length ? `Recipients: ${selected.map((item) => item.label).join(", ")}` : "No recipients selected.";

    return (
        <DocPage title="Recipient selection" intro="Search people, add each person once, and remove a recipient without leaving the field.">
            <DocCodeSection note={compositionNote} code={recipientPickerSnippet} />
            <DocSection title="Local preview">
                <DocDemo className="max-w-md">
                    <RecipientComposition options={people} selected={selected} onChange={setSelected} />
                    <p role="status" className="mt-spacing-03 text-sm text-muted">{result}</p>
                    <p className="mt-spacing-02 text-xs text-muted">Local preview only. No message is sent.</p>
                </DocDemo>
            </DocSection>
            <DocSection title="Behavior">
                <DocList items={[
                    { title: "Caller-owned values", body: "The parent supplies stable person IDs and the selected recipient list." },
                    { title: "No duplicates", body: "Selected people disappear from suggestions and repeated values are ignored." },
                    { title: "Focus stays close", body: "Removing a person returns focus to the search field." },
                ]} />
            </DocSection>
        </DocPage>
    );
}

export const LocalPreview: Story = {
    name: "Local preview",
    parameters: { docs: copyableDocs(recipientPickerSnippet, compositionNote) },
    render: () => <LocalRecipientPreview />,
};
