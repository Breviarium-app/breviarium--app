export interface TocEntry {
    label: string;
    element: HTMLElement;
}

/** Section headings of a prayer (the `<h4 class="title">`s): what the table of contents lists. */
export const HEADING_SELECTOR = 'h4.title';

/** Below this many sections an index adds nothing. */
export const MIN_ENTRIES = 3;

/** The visible headings under `root`, in page order; empty ones are skipped. */
export function tocEntries(root: Pick<ParentNode, 'querySelectorAll'>): TocEntry[] {
    const entries: TocEntry[] = [];
    root.querySelectorAll<HTMLElement>(HEADING_SELECTOR).forEach(element => {
        const label = (element.textContent ?? '').replace(/\s+/g, ' ').trim();
        if (label) entries.push({label, element});
    });
    return entries;
}

/** The reading line sits this far down the screen (0-1): a heading above it is being read or already read. */
export const READING_LINE_RATIO = 0.4;

/** The section being read: the last heading that has reached the reading line (the first one before any has). */
export function activeIndex(tops: number[], line: number): number {
    let active = 0;
    tops.forEach((top, index) => {
        if (top <= line) active = index;
    });
    return active;
}

/** Scroll movements smaller than this (px) are jitter, not a direction. */
export const SCROLL_THRESHOLD = 4;

/** Within this many px of the top of the page the bar is always shown. */
export const TOP_ZONE = 40;

/**
 * Whether the bar is hidden after a scroll of `delta` px (positive = down) that ended at `top`:
 * down hides it and it stays hidden when the scrolling stops; up (or being back at the top) shows it;
 * jitter keeps it as it was.
 */
export function nextHidden(delta: number, wasHidden: boolean, top: number): boolean {
    if (top <= TOP_ZONE) return false;
    if (delta > SCROLL_THRESHOLD) return true;
    if (delta < -SCROLL_THRESHOLD) return false;
    return wasHidden;
}
