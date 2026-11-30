import type { Meta, StoryObj } from "@storybook/react-vite";
import { libraryExportNote } from "../../../../../.storybook/story-snippets";
import { DocCodeSection, DocDemo, DocPage, DocSection } from "../../../templates/doc";
import { Table } from "../table";
import type { TableColumn, TableItem } from "../types";
import { tableStoryMeta } from "./meta";

const meta = { ...tableStoryMeta, title: "Modules/Table" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const inventoryColumns: readonly TableColumn[] = [
    { id: "name", header: "Name", kind: "name" },
    { id: "supplier", header: "Supplier", kind: "text" },
];

const inventory: readonly TableItem[] = [
    { id: "packing-tape", name: "Kraft packing tape", status: "In stock", statusVariant: "success", values: { supplier: "Northstar Packaging" } },
    { id: "shipping-box", name: "Small shipping box", status: "Low stock", statusVariant: "warning", values: { supplier: "Cedar Ridge Supply" } },
    { id: "label-roll", name: "Thermal label roll", status: "In stock", statusVariant: "success", values: { supplier: "Papertrail Wholesale" } },
];

export const Inventory: Story = {
    name: "Inventory",
    render: () => (
        <DocPage title="Inventory" intro="Open Columns to choose which inventory fields appear. Escape discards your changes and OK applies them. Item names stay visible.">
            <DocCodeSection note={libraryExportNote} code={`<Table label="Inventory" items={inventory} columns={inventoryColumns} columnSettings />`} />
            <DocSection title="Example">
                <DocDemo>
                    <Table label="Inventory" items={inventory} columns={inventoryColumns} columnSettings />
                </DocDemo>
            </DocSection>
        </DocPage>
    ),
};
