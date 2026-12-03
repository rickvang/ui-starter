import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Calendar, type DateRange } from "@ui-starter/ui";
import { boundedInitialCalendarSnippet, calendarSnippet, docsFromSnippet, multipleCalendarSnippet, rtlCalendarSnippet, singleCalendarSnippet , frenchWeekSnippet, persianDatesSnippet, boundedWeekSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Modules/Calendar", component: Calendar } satisfies Meta<typeof Calendar>;
export default meta;

type Story = Omit<StoryObj<typeof meta>, "args">;

export const RangeSelection: Story = {
    ...docsFromSnippet(calendarSnippet),
    render: function RangeSelection() {
        const [value, setValue] = useState<DateRange>({ start: "2024-02-28", end: "" });
        return <Calendar label="Choose availability" locale="en-US" initialMonth="2024-02-01" selectionMode="range" value={value} onChange={setValue} minDate="2024-02-01" maxDate="2024-03-31" disabledDates={["2024-03-04"]} />;
    },
};

export const SingleSelection: Story = {
    ...docsFromSnippet(singleCalendarSnippet),
    render: function SingleSelection() {
        const [value, setValue] = useState("2024-01-31");
        return <Calendar label="Review date" initialMonth="2024-01-01" value={value} onChange={setValue} minDate="2024-01-01" />;
    },
};

export const MultipleSelection: Story = {
    ...docsFromSnippet(multipleCalendarSnippet),
    render: function MultipleSelection() {
        const [value, setValue] = useState<string[]>(["2024-02-29"]);
        return <Calendar label="Review days" locale="en-GB" initialMonth="2024-02-01" selectionMode="multiple" value={value} onChange={setValue} disabledDates={["2024-02-14"]} />;
    },
};

function LocalReviewDate({ label, locale, initialValue, minDate, maxDate }: { label: string; locale: string; initialValue: string; minDate?: string; maxDate?: string }) {
    const [value, setValue] = useState(initialValue);
    return <Calendar label={label} locale={locale} value={value} onChange={setValue} minDate={minDate} maxDate={maxDate} />;
}

export const LocaleWeekStart: Story = {
    ...docsFromSnippet(frenchWeekSnippet),
    render: () => <LocalReviewDate label="Dates in France" locale="fr-FR" initialValue="2024-03-01" />,
};

export const PersianLocaleGregorianDates: Story = {
    name: "Persian locale, Gregorian dates",
    ...docsFromSnippet(persianDatesSnippet),
    render: () => <LocalReviewDate label="Persian locale Gregorian dates" locale="fa-IR" initialValue="2024-03-01" />,
};

export const BoundedWeekHomeEnd: Story = {
    name: "Home and End within bounded week",
    ...docsFromSnippet(boundedWeekSnippet),
    render: () => <LocalReviewDate label="Bounded week navigation" locale="en-US" initialValue="2024-02-14" minDate="2024-02-13" maxDate="2024-02-15" />,
};

function RtlUnavailableMonthDemo() {
    const [selected, setSelected] = useState("2024-02-15");
    const [marchUnavailable, setMarchUnavailable] = useState(false);
    return (
        <div className="flex flex-col items-start gap-spacing-03">
            <Button variant="secondary" onClick={() => setMarchUnavailable((closed) => !closed)}>
                {marchUnavailable ? "Restore March availability" : "Make March unavailable"}
            </Button>
            <Calendar label="RTL availability" locale="ar-SA" initialMonth="2024-02-01" value={selected} onChange={setSelected}
                minDate="2024-01-01" maxDate="2024-04-30"
                isDateDisabled={(date) => date.startsWith("2024-02") || (marchUnavailable && date.startsWith("2024-03"))} />
        </div>
    );
}

export const RtlAndUnavailableMonth: Story = {
    name: "RTL and unavailable month",
    render: () => <RtlUnavailableMonthDemo />,
    ...docsFromSnippet(rtlCalendarSnippet),
};

export const OutOfRangeInitialDate: Story = {
    name: "Initial date outside bounds",
    render: () => <Calendar label="Bounded review date" initialMonth="2023-12-15" value="2023-12-15" onChange={() => undefined} minDate="2024-01-15" maxDate="2024-03-31" />,
    ...docsFromSnippet(boundedInitialCalendarSnippet),
};
