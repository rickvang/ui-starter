import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { autodocsComponentParameters } from "../../../.storybook/copyable-snippets";
import { docsFromSnippet, paginationSnippet } from "../../../.storybook/story-snippets";
import { DocDemo, DocPage, DocSection } from "../templates/doc";
import { Pagination } from "./pagination";

const meta = {
    tags: ["autodocs"],
    parameters: autodocsComponentParameters,
    title: "Components/Pagination",
    component: Pagination,
    args: {
        total: 3,
        defaultPage: 1,
    },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    ...docsFromSnippet(paginationSnippet),
};

const shipmentPages = [
    [
        { id: "SH-1041", destination: "Madison, WI", status: "In transit" },
        { id: "SH-1042", destination: "Des Moines, IA", status: "Delivered" },
    ],
    [
        { id: "SH-1043", destination: "Omaha, NE", status: "In transit" },
        { id: "SH-1044", destination: "St. Paul, MN", status: "Ready for pickup" },
    ],
    [
        { id: "SH-1045", destination: "Duluth, MN", status: "Delivered" },
        { id: "SH-1046", destination: "Cedar Rapids, IA", status: "In transit" },
    ],
] as const;

function ShipmentReview() {
    const [page, setPage] = useState(3);
    const shipments = shipmentPages[page - 1];

    return (
        <DocPage title="Shipment review" intro="Review the latest shipments. The final page has no later shipments to advance to.">
            <DocSection title="Shipments">
                <DocDemo>
                    <section aria-label={`Shipments, page ${page} of ${shipmentPages.length}`} className="flex flex-col gap-spacing-04">
                        <div className="flex flex-wrap items-center justify-between gap-spacing-02">
                            <p className="text-sm font-medium text-ink">Page {page} of {shipmentPages.length}</p>
                            {page === shipmentPages.length ? <span className="text-sm text-muted">Last page</span> : null}
                        </div>
                        <ul className="flex flex-col divide-y divide-line rounded-lg border border-line">
                            {shipments.map((shipment) => (
                                <li key={shipment.id} className="flex flex-wrap items-center justify-between gap-spacing-02 px-spacing-04 py-spacing-03">
                                    <div>
                                        <p className="text-sm font-medium text-ink">{shipment.id}</p>
                                        <p className="text-sm text-muted">{shipment.destination}</p>
                                    </div>
                                    <span className="text-sm text-muted">{shipment.status}</span>
                                </li>
                            ))}
                        </ul>
                        <Pagination total={shipmentPages.length} page={page} onPageChange={setPage} />
                    </section>
                </DocDemo>
            </DocSection>
        </DocPage>
    );
}

export const ShipmentReviewFinalPage: Story = {
    name: "Shipment review — final page",
    render: () => <ShipmentReview />,
};
