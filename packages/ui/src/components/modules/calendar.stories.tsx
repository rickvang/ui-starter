import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Calendar, type DateRange } from "@ui-starter/ui";
import { calendarSnippet, docsFromSnippet, multipleCalendarSnippet, singleCalendarSnippet } from "../../../.storybook/story-snippets";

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

export const LocaleWeekStart: Story = {
    ...docsFromSnippet(singleCalendarSnippet),
    render: () => <Calendar label="Dates in France" locale="fr-FR" initialMonth="2024-03-01" value="2024-03-01" onChange={() => undefined} />,
};
