import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {uuid} from '@/lib/uuid';
import {useAccountStore} from '@/features/account/accountStore';
import {addDiaryEntry, deleteDiaryEntry, getDiaryEntries, replaceDiary, updateDiaryEntry} from './api';

/** A link back to what the note was written about: a verse, a lecture or a prayer. */
export type DiaryReference = {
  label: string;
  path: string;
  quote?: string;
};

export type DiaryEntry = {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
  reference?: DiaryReference;
};

const STORAGE_KEY = 'diary.entries';

interface DiaryState {
  entries: DiaryEntry[];
  loaded: boolean;
  load: () => Promise<void>;
  addEntry: (text: string, reference?: DiaryReference) => Promise<void>;
  updateEntry: (id: string, text: string) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
  syncOnSignIn: () => Promise<void>;
}

const signedIn = () => useAccountStore.getState().signedIn;
const log = (what: string) => (error: unknown) => console.error(`Error syncing ${what}:`, error);

export const useDiaryStore = create<DiaryState>((set, get) => {
  const persist = () => storage.set(STORAGE_KEY, get().entries);
  const ready = async () => {
    if (!get().loaded) await get().load();
  };

  return {
    entries: [],
    loaded: false,
    async load() {
      const entries = await storage.get<DiaryEntry[]>(STORAGE_KEY);
      set({entries: entries ?? [], loaded: true});
    },
    async addEntry(text, reference) {
      await ready();
      const now = new Date().toISOString();
      const entry: DiaryEntry = {id: uuid(), text: text.trim(), createdAt: now, updatedAt: now, reference};
      set({entries: [entry, ...get().entries]});
      await persist();
      if (signedIn()) await addDiaryEntry({id: entry.id, text: entry.text, reference}).catch(log('new diary entry'));
    },
    async updateEntry(id, text) {
      const trimmed = text.trim();
      set({entries: get().entries.map(entry => (entry.id === id ? {...entry, text: trimmed, updatedAt: new Date().toISOString()} : entry))});
      await persist();
      if (signedIn()) await updateDiaryEntry(id, trimmed).catch(log('diary entry update'));
    },
    async deleteEntry(id) {
      set({entries: get().entries.filter(entry => entry.id !== id)});
      await persist();
      if (signedIn()) await deleteDiaryEntry(id).catch(log('diary entry deletion'));
    },
    // Seeds the account from this device if it has no diary yet, otherwise remote wins
    async syncOnSignIn() {
      await ready();
      try {
        const remote = await getDiaryEntries();
        if (remote.length === 0) {
          const local = get().entries;
          if (local.length) await replaceDiary(local.map(({id, text, reference}) => ({id, text, reference})));
        } else {
          set({
            entries: remote.map(entry => ({
              id: entry.id,
              text: entry.text,
              createdAt: entry.created_at,
              updatedAt: entry.updated_at,
              reference: entry.reference ?? undefined,
            })),
          });
          await persist();
        }
      } catch (error) {
        console.error('Error syncing diary:', error);
      }
    },
  };
});

/** Liturgy pages live under /prayer/<hour>; the dated route keeps the note pointing to that day's texts. */
export const datedPath = (path: string, date: Date): string => {
  const prefix = `/${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
  if (path.startsWith('/prayer/')) return prefix + path.slice('/prayer'.length);
  if (path === '/saint') return prefix + path;
  return path;
};
