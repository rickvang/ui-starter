import { useLayoutEffect, useState, type RefObject } from "react";

type UseMeasuredOverflowOptions = {
    containerRef: RefObject<HTMLElement | null>;
    itemsRef: RefObject<HTMLElement | null>;
    overflowRef: RefObject<HTMLElement | null>;
    itemCount: number;
    pinnedIndex?: number;
    enabled?: boolean;
};

export function useMeasuredOverflow({ containerRef, itemsRef, overflowRef, itemCount, pinnedIndex = -1, enabled = true }: UseMeasuredOverflowOptions) {
    const [visibleIndexes, setVisibleIndexes] = useState<number[]>(() => Array.from({ length: itemCount }, (_, index) => index));

    useLayoutEffect(() => {
        function measure() {
            if (!enabled) {
                setVisibleIndexes((current) => current.length === itemCount && current.every((index, position) => index === position)
                    ? current
                    : Array.from({ length: itemCount }, (_, index) => index));
                return;
            }
            const container = containerRef.current;
            const itemList = itemsRef.current;
            if (!container || !itemList) return;

            const widths = Array.from(itemList.children).slice(0, itemCount).map((item) => item.getBoundingClientRect().width);
            const overflowWidth = overflowRef.current?.getBoundingClientRect().width ?? 0;
            const gap = Number.parseFloat(getComputedStyle(itemList).columnGap) || 0;
            const available = container.clientWidth;

            let result = Array.from({ length: itemCount }, (_, index) => index);
            for (let prefix = itemCount; prefix >= 0; prefix -= 1) {
                const indexes = Array.from({ length: prefix }, (_, index) => index);
                if (pinnedIndex >= prefix && pinnedIndex < itemCount) indexes.push(pinnedIndex);
                indexes.sort((left, right) => left - right);

                const hasOverflow = indexes.length < itemCount;
                const gapCount = Math.max(0, indexes.length - 1) + (hasOverflow ? 1 : 0);
                const required = indexes.reduce((sum, index) => sum + (widths[index] ?? 0), 0) + gap * gapCount + (hasOverflow ? overflowWidth : 0);
                if (required <= available || prefix === 0) {
                    result = indexes;
                    break;
                }
            }
            setVisibleIndexes((current) => current.length === result.length && current.every((index, position) => index === result[position]) ? current : result);
        }

        measure();
        const observer = new ResizeObserver(measure);
        if (containerRef.current) observer.observe(containerRef.current);
        if (itemsRef.current) observer.observe(itemsRef.current);
        if (overflowRef.current) observer.observe(overflowRef.current);
        window.addEventListener("resize", measure);
        document.fonts?.ready.then(measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [containerRef, enabled, itemCount, itemsRef, overflowRef, pinnedIndex]);

    return visibleIndexes;
}
