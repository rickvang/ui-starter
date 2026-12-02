import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DateRangeField, type DateRange } from "@ui-starter/ui";
import { dateRangeSnippet, docsFromSnippet } from "../../../.storybook/story-snippets";

const meta = { title: "Modules/Date range", component: DateRangeField } satisfies Meta;
export default meta;

type Story = Omit<StoryObj<typeof meta>, "args">;

export const CalendarDates: Story = {
    ...docsFromSnippet(dateRangeSnippet),
    render: function CalendarDates() {
        const [value, setValue] = useState<DateRange>({ start: "", end: "" });
        return <DateRangeField label="Reporting period" value={value} onChange={setValue} />;
    },
};
