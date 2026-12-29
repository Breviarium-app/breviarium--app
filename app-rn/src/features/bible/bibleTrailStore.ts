import {create} from 'zustand';

export type TrailEntry = {
  book: string;
  chapter: number;
  verse: number | null;
  label: string;
  quote?: string;
};

interface TrailState {
  entries: TrailEntry[];
  index: number;
  collapsed: boolean;
  follow: (origin: TrailEntry, target: TrailEntry) => void;
  goTo: (position: number) => void;
  clear: () => void;
  setCollapsed: (collapsed: boolean) => void;
  /** Called when a chapter opens, which may have been through the back button rather than the trail. */
  sync: (book: string, chapter: number) => void;
}

/** The path followed through cross-references: the verse being read is the root and every reference opened from there is a child of the previous one. */
export const useBibleTrailStore = create<TrailState>((set, get) => ({
  entries: [],
  index: -1,
  collapsed: false,
  // Opening a reference from the current entry drops whatever came after it (a new branch).
  follow(origin, target) {
    const {entries, index} = get();
    const current = entries[index];
    // The root follows the verse the reader is on; deeper entries keep their own reference.
    const base = index <= 0 || current.book !== origin.book || current.chapter !== origin.chapter ? [origin] : entries.slice(0, index + 1);
    const next = [...base, target];
    set({entries: next, index: next.length - 1});
  },
  goTo(position) {
    if (position >= 0 && position < get().entries.length) set({index: position});
  },
  clear: () => set({entries: [], index: -1, collapsed: false}),
  setCollapsed: collapsed => set({collapsed}),
  sync(book, chapter) {
    const {entries, index} = get();
    if (!entries.length) return;
    const matches = (entry: TrailEntry) => entry.book === book && entry.chapter === chapter;
    if (entries[index] && matches(entries[index])) return;
    let found = -1;
    for (let i = Math.min(index, entries.length - 1); i >= 0 && found === -1; i--) {
      if (matches(entries[i])) found = i;
    }
    if (found === -1) found = entries.findIndex(matches);
    if (found === -1) get().clear();
    else set({index: found});
  },
}));

export const trailActive = (state: TrailState) => state.entries.length > 1;
