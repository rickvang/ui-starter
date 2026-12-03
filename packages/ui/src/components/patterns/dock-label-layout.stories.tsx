import type { Meta, StoryObj } from "@storybook/react-vite";
import { dockLabelLayoutSnippet } from "../../../.storybook/story-snippets";
import { copyableDocs, compositionNote } from "../../../.storybook/copyable-snippets";
import { useState } from "react";
import { Button, Select, Slider } from "@ui-starter/ui";

type Layer = { id: string; name: string; x: number; y: number };
const original: Layer[] = [
    { id: "aisle", name: "Aisle 4", x: 24, y: 18 },
    { id: "dock", name: "Dock B", x: 108, y: 78 },
];

function DockLabelLayout() {
    const [layers, setLayers] = useState(original);
    const [selectedId, setSelectedId] = useState("aisle");
    const [zoom, setZoom] = useState(1);
    const selected = layers.find(layer => layer.id === selectedId)!;
    function position(axis: "x" | "y", value: number) {
        setLayers(previous => previous.map(layer => layer.id === selectedId ? { ...layer, [axis]: value } : layer));
    }
    return <main className="mx-auto max-w-3xl space-y-spacing-04 p-spacing-05 text-ink">
        <h1 className="text-display-xs font-semibold">Dock label layout</h1>
        <Select label="Selected layer" value={selectedId} onChange={event => setSelectedId(event.currentTarget.value)}
            options={layers.map(layer => ({ value: layer.id, label: layer.name }))} />
        <Select label="Artboard zoom" value={String(zoom)} onChange={event => setZoom(Number(event.currentTarget.value))}
            options={[{ value: "1", label: "100%" }, { value: "1.5", label: "150%" }]} />
        <div role="region" aria-label="Dock label artboard" tabIndex={0} className="max-w-full overflow-auto rounded-md border border-line bg-canvas p-spacing-03 focus-visible:focus-ring">
            <div style={{ width: 240 * zoom, height: 132 * zoom }}>
                <div className="relative origin-top-left bg-surface" style={{ width: 240, height: 132, transform: "scale(" + zoom + ")" }}>
                    {layers.map(layer => <button key={layer.id} type="button" aria-pressed={layer.id === selectedId}
                        onClick={() => setSelectedId(layer.id)} style={{ left: layer.x, top: layer.y }}
                        className="absolute rounded-sm border border-line bg-surface px-spacing-02 text-sm text-ink aria-pressed:border-accent focus-visible:focus-ring">{layer.name}</button>)}
                </div>
            </div>
        </div>
        <fieldset className="grid gap-spacing-03 rounded-md border border-line p-spacing-03">
            <legend>{selected.name} position</legend>
            <Slider label="Horizontal position" min={0} max={168} step={1} value={selected.x} onChange={event => position("x", Number(event.currentTarget.value))} />
            <Slider label="Vertical position" min={0} max={100} step={1} value={selected.y} onChange={event => position("y", Number(event.currentTarget.value))} />
            <output>{selected.x} px from left, {selected.y} px from top</output>
        </fieldset>
        <Button variant="secondary" onClick={() => setLayers(original)}>Reset layout</Button>
    </main>;
}
const meta = { title: "Patterns/Editing/Dock label layout", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
export const PositionLayers: StoryObj<typeof meta> = { parameters: { docs: copyableDocs(dockLabelLayoutSnippet, compositionNote) }, render: () => <DockLabelLayout /> };
