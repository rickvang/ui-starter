import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cx } from "../../utils/cx";

export type TreeNode = {
    id: string;
    label: string;
    disabled?: boolean;
    children?: readonly TreeNode[];
};

export type TreeProps = {
    label: string;
    nodes: readonly TreeNode[];
    value?: string | null;
    defaultValue?: string;
    defaultExpandedIds?: readonly string[];
    onValueChange?: (value: string | null, node: TreeNode | null) => void;
    className?: string;
};

type FlatNode = { node: TreeNode; depth: number; parentId?: string; position: number; setSize: number };

function flatten(nodes: readonly TreeNode[], expanded: ReadonlySet<string>, depth = 1, parentId?: string): FlatNode[] {
    return nodes.flatMap((node, index) => {
        const row = { node, depth, parentId, position: index + 1, setSize: nodes.length };
        return node.children?.length && expanded.has(node.id)
            ? [row, ...flatten(node.children, expanded, depth + 1, node.id)]
            : [row];
    });
}

export function Tree({ label, nodes, value, defaultValue, defaultExpandedIds = [], onValueChange, className }: TreeProps) {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set(defaultExpandedIds));
    const [activeId, setActiveId] = useState(defaultValue ?? nodes[0]?.id);
    const treeRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef(new Map<string, HTMLDivElement>());
    const typeahead = useRef("");
    const typeaheadTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const hadTreeFocus = useRef(false);
    const previousVisibleNodes = useRef<FlatNode[]>([]);
    const selectedId = value === undefined ? internalValue : value ?? undefined;

    const visibleNodes = useMemo(() => flatten(nodes, expandedIds), [nodes, expandedIds]);
    const enabledNodes = visibleNodes.filter(({ node }) => !node.disabled);

    useEffect(() => () => clearTimeout(typeaheadTimer.current), []);

    useEffect(() => {
        function onDocumentPointerDown(event: PointerEvent) {
            if (event.target instanceof Node && !treeRef.current?.contains(event.target)) hadTreeFocus.current = false;
        }
        document.addEventListener("pointerdown", onDocumentPointerDown);
        return () => document.removeEventListener("pointerdown", onDocumentPointerDown);
    }, []);

    useLayoutEffect(() => {
        const activeIsVisible = visibleNodes.some(({ node }) => node.id === activeId && !node.disabled);
        const previousIndex = previousVisibleNodes.current.findIndex(({ node }) => node.id === activeId);
        const previousParent = previousVisibleNodes.current[previousIndex]?.parentId;
        const visibleParent = previousParent ? visibleNodes.find(({ node }) => node.id === previousParent && !node.disabled)?.node.id : undefined;
        const startIndex = Math.min(Math.max(previousIndex, 0), Math.max(visibleNodes.length - 1, 0));
        const nearest = previousIndex >= 0
            ? visibleNodes.slice(startIndex).find(({ node }) => !node.disabled)?.node.id
                ?? visibleNodes.slice(0, startIndex).reverse().find(({ node }) => !node.disabled)?.node.id
            : undefined;
        const next = activeIsVisible ? activeId : visibleParent ?? nearest ?? enabledNodes[0]?.node.id;
        if (next !== activeId) setActiveId(next);
        if (hadTreeFocus.current && next && !treeRef.current?.contains(document.activeElement)) itemRefs.current.get(next)?.focus();
        previousVisibleNodes.current = visibleNodes;
    }, [activeId, enabledNodes, visibleNodes]);

    function focus(idToFocus: string | undefined) {
        if (!idToFocus) return;
        setActiveId(idToFocus);
        itemRefs.current.get(idToFocus)?.focus();
    }

    function select(row: FlatNode) {
        if (row.node.disabled) return;
        if (value === undefined) setInternalValue(row.node.id);
        onValueChange?.(row.node.id, row.node);
    }

    function toggleExpanded(node: TreeNode, expand?: boolean) {
        if (!node.children?.length) return;
        setExpandedIds((current) => {
            const next = new Set(current);
            const shouldExpand = expand ?? !current.has(node.id);
            if (shouldExpand) next.add(node.id);
            else next.delete(node.id);
            return next;
        });
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        const currentId = (event.target as HTMLElement).closest<HTMLElement>("[role=treeitem]")?.dataset.nodeId;
        const currentIndex = visibleNodes.findIndex(({ node }) => node.id === currentId);
        const current = visibleNodes[currentIndex];
        if (!current) return;

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            let nextIndex = currentIndex + direction;
            while (nextIndex >= 0 && nextIndex < visibleNodes.length && visibleNodes[nextIndex].node.disabled) nextIndex += direction;
            if (nextIndex >= 0 && nextIndex < visibleNodes.length) focus(visibleNodes[nextIndex].node.id);
        } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            focus(event.key === "Home" ? enabledNodes[0]?.node.id : enabledNodes.at(-1)?.node.id);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            if (current.node.children?.length && !expandedIds.has(current.node.id)) toggleExpanded(current.node, true);
            else if (current.node.children?.length) focus(visibleNodes.slice(currentIndex + 1).find(({ node, depth, parentId }) => depth > current.depth && parentId === current.node.id && !node.disabled)?.node.id);
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            if (current.node.children?.length && expandedIds.has(current.node.id)) toggleExpanded(current.node, false);
            else focus(current.parentId);
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            select(current);
        } else if (event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
            typeahead.current += event.key.toLocaleLowerCase();
            clearTimeout(typeaheadTimer.current);
            typeaheadTimer.current = setTimeout(() => { typeahead.current = ""; }, 650);
            const start = currentIndex + 1;
            const ordered = [...visibleNodes.slice(start), ...visibleNodes.slice(0, start)];
            const match = ordered.find(({ node }) => !node.disabled && node.label.toLocaleLowerCase().startsWith(typeahead.current));
            if (match) focus(match.node.id);
        }
    }

    function renderNodes(treeNodes: readonly TreeNode[], depth: number, parentId?: string) {
        return treeNodes.map((node, index) => {
            const branch = Boolean(node.children?.length);
            const expanded = expandedIds.has(node.id);
            const row = visibleNodes.find((item) => item.node.id === node.id);
            return (
                <div
                    key={node.id}
                    ref={(element) => { if (element) itemRefs.current.set(node.id, element); else itemRefs.current.delete(node.id); }}
                    role="treeitem"
                    aria-label={node.label}
                    data-node-id={node.id}
                    aria-level={depth}
                    aria-posinset={row?.position ?? index + 1}
                    aria-setsize={row?.setSize ?? treeNodes.length}
                    aria-expanded={branch ? expanded : undefined}
                    aria-selected={selectedId === node.id}
                    aria-disabled={node.disabled || undefined}
                    tabIndex={!node.disabled && activeId === node.id ? 0 : -1}
                    onFocus={(event) => {
                        if (event.target !== event.currentTarget) return;
                        setActiveId(node.id);
                        hadTreeFocus.current = true;
                    }}
                    className="rounded-sm outline-none focus-visible:focus-ring"
                >
                    <div
                        onClick={() => { if (node.disabled) return; focus(node.id); select({ node, depth, parentId, position: index + 1, setSize: treeNodes.length }); }}
                        className={cx(
                            "flex min-h-spacing-08 items-center gap-spacing-02 rounded-sm px-spacing-03 text-sm text-ink hover:bg-canvas",
                            selectedId === node.id ? "bg-selected font-medium" : undefined,
                            node.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                        )}
                        style={{ paddingInlineStart: `calc(var(--spacing-03) + ${(depth - 1) * 1.25}rem)` }}
                    >
                        {branch ? (
                            <button
                                type="button"
                                tabIndex={-1}
                                aria-label={`${expanded ? "Collapse" : "Expand"} ${node.label}`}
                                aria-expanded={expanded}
                                onClick={(event) => { event.stopPropagation(); toggleExpanded(node, !expanded); }}
                                className="inline-flex h-spacing-06 w-spacing-04 shrink-0 items-center justify-center rounded-sm text-muted hover:text-ink"
                            >
                                <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
                            </button>
                        ) : <span aria-hidden="true" className="inline-flex w-spacing-04 justify-center text-muted" />}
                        <span>{node.label}</span>
                    </div>
                    {branch && expanded && node.children ? <div role="group" className="flex flex-col gap-spacing-01">{renderNodes(node.children, depth + 1, node.id)}</div> : null}
                </div>
            );
        });
    }

    return (
        <div
            ref={treeRef}
            role="tree"
            aria-label={label}
            className={cx("flex min-w-0 flex-col gap-spacing-01", className)}
            onKeyDown={onKeyDown}
            onBlurCapture={(event) => {
                if (event.relatedTarget instanceof Node && !treeRef.current?.contains(event.relatedTarget)) hadTreeFocus.current = false;
            }}
        >
            {renderNodes(nodes, 1)}
        </div>
    );
}
