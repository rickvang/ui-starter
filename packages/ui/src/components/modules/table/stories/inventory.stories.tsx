import type { Meta, StoryObj } from "@storybook/react-vite";
import { libraryExportNote } from "../../../../../.storybook/story-snippets";
import { DocCodeSection, DocDemo, DocPage, DocSection, DocWhenAvoid } from "../../../templates/doc";
import { Table } from "../table";
import type { TableColumn, TableItem } from "../types";
import { tableStoryMeta } from "./meta";

const meta = { ...tableStoryMeta, title: "Modules/Table" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const inventoryColumns: readonly TableColumn[] = [
    { id: "name", header: "Name", kind: "name" },
    { id: "sku", header: "SKU", kind: "text" },
    { id: "supplier", header: "Supplier", kind: "text" },
    { id: "onHand", header: "On hand", kind: "number" },
    { id: "status", header: "Status", kind: "status" },
];

const inventory: readonly TableItem[] = [
    { id: "packing-tape", name: "Kraft packing tape", status: "In stock", statusVariant: "success", values: { sku: "PKG-104", supplier: "Northstar Packaging", onHand: "84" } },
    { id: "shipping-box", name: "Small shipping box", status: "Low stock", statusVariant: "warning", values: { sku: "PKG-218", supplier: "Cedar Ridge Supply", onHand: "12" } },
    { id: "label-roll", name: "Thermal label roll", status: "In stock", statusVariant: "success", values: { sku: "LBL-032", supplier: "Papertrail Wholesale", onHand: "46" } },
];

export const Inventory: Story = {
    name: "Inventory",
    render: () => (
        <DocPage title="Inventory" intro="Keep stock names in view while choosing which supporting fields the team needs.">
            <DocCodeSection note={libraryExportNote} code={`<Table label="Inventory" items={inventory} columns={inventoryColumns} columnSettings />`} />
            <DocSection title="Example">
                <DocWhenAvoid
                    when="Use the table's Columns control when people need to temporarily choose which fields to see. Name stays visible; OK applies a draft and Escape discards it."
                    avoid="Do not add separate visibility state when the table already owns the column chooser."
                />
                <DocDemo>
                    <Table label="Inventory" items={inventory} columns={inventoryColumns} columnSettings />
                </DocDemo>
            </DocSection>
        </DocPage>
    ),
};
