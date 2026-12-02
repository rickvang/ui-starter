export const treeSnippet = `import { useState } from "react";
import { Button, Tree, type TreeNode } from "@ui-starter/ui";

const nodes: readonly TreeNode[] = [
  { id: "planning", label: "Planning", children: [
    { id: "roadmap", label: "Roadmap.docx" },
    { id: "budget", label: "Budget.xlsx" },
  ] },
];

export function DocumentIndex() {
  const [selected, setSelected] = useState<string | null>("roadmap");
  return <div className="max-w-sm space-y-3">
    <Tree label="Documents" nodes={nodes} defaultExpandedIds={["planning"]}
      value={selected} onValueChange={(next) => setSelected(next)} />
    <p role="status">{selected ? \`Selected \${selected}\` : "No document selected"}</p>
    <Button variant="secondary" onClick={() => setSelected(null)}>Clear selection</Button>
  </div>;
}`;

export const toolbarSnippet = `import { Toolbar } from "@ui-starter/ui";

export function SelectedDocumentActions({ onMove, onReview }: {
  onMove: () => void;
  onReview: () => void;
}) {
  return <Toolbar label="Document actions" actions={[
    { id: "move", label: "Move to Published", onSelect: onMove },
    { id: "review", label: "Mark reviewed", onSelect: onReview },
  ]} />;
}`;

export const overflowTabsSnippet = `import { Tabs } from "@ui-starter/ui";

export function DocumentDetails() {
  return <Tabs label="Document details" overflow items={[
    { value: "overview", label: "Overview", content: "Current document details." },
    { value: "activity", label: "Activity", content: "Recent edits and comments." },
    { value: "versions", label: "Versions", content: "Three saved versions." },
    { value: "access", label: "Access", content: "Shared with the planning team." },
    { value: "related", label: "Related files", content: "Budget.xlsx and Notes.docx." },
  ]} />;
}`;

export const documentLibrarySnippet = `import { useState } from "react";
import { Tabs, Toolbar, Tree, type TreeNode } from "@ui-starter/ui";

type FileRecord = { id: string; name: string; folder: "Drafts" | "Published"; reviewed: boolean };
const initialFiles: FileRecord[] = [
  { id: "proposal", name: "Platform proposal.docx", folder: "Drafts", reviewed: false },
  { id: "timeline", name: "Delivery timeline.xlsx", folder: "Published", reviewed: true },
];

export function DocumentLibrary() {
  const [files, setFiles] = useState(initialFiles);
  const [selectedId, setSelectedId] = useState<string | null>("proposal");
  const [message, setMessage] = useState("Choose a document to see its details.");
  const selected = files.find((file) => file.id === selectedId);
  const nodes: readonly TreeNode[] = (["Drafts", "Published"] as const).map((folder) => ({
    id: folder, label: folder,
    children: files.filter((file) => file.folder === folder).map((file) => ({ id: file.id, label: file.name })),
  }));
  const destination = selected?.folder === "Drafts" ? "Published" : "Drafts";

  return <div className="grid gap-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
    <Tree label="Document folders" nodes={nodes} defaultExpandedIds={["Drafts", "Published"]}
      value={selectedId} onValueChange={(id) => setSelectedId(id)} />
    <main className="min-w-0 space-y-4">
      <Toolbar label="Document actions" actions={selected ? [
        { id: "move", label: \`Move to \${destination}\`, onSelect: () => {
          setFiles((current) => current.map((file) => file.id === selected.id ? { ...file, folder: destination } : file));
          setMessage(\`\${selected.name} moved to \${destination}.\`);
        } },
        { id: "review", label: selected.reviewed ? "Mark unreviewed" : "Mark reviewed", onSelect: () => {
          setFiles((current) => current.map((file) => file.id === selected.id ? { ...file, reviewed: !file.reviewed } : file));
          setMessage(\`\${selected.name} review status updated.\`);
        } },
      ] : []} />
      {selected ? <>
        <h2 className="text-lg font-semibold text-ink">{selected.name}</h2>
        <p className="text-sm text-muted">Folder: {selected.folder} · {selected.reviewed ? "Reviewed" : "Needs review"}</p>
        <Tabs overflow label="Document details" items={[
          { value: "overview", label: "Overview", content: "Current document details." },
          { value: "activity", label: "Activity", content: "Recent edits and comments." },
          { value: "versions", label: "Versions", content: "Three saved versions." },
          { value: "access", label: "Access", content: "Shared with the planning team." },
          { value: "related", label: "Related files", content: "Related documents in this library." },
        ]} />
      </> : <p className="text-sm text-muted">No document selected.</p>}
      <p role="status" aria-live="polite" className="text-sm text-ink">{message}</p>
    </main>
  </div>;
}`;
