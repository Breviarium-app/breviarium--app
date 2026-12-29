import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {debounce} from '@/lib/debounce';
import {uuid} from '@/lib/uuid';
import {useAccountStore} from '@/features/account/accountStore';
import {getIntentions, replaceIntentions} from './api';

export interface Intention {
  id: string;
  text: string;
  order: number;
}

const STORAGE_KEY = 'prayerIntentions.v1';

interface IntentionsState {
  intentions: Intention[];
  loaded: boolean;
  load: () => Promise<void>;
  addIntention: (text: string) => Promise<void>;
  updateIntention: (index: number, text: string) => Promise<void>;
  deleteIntention: (index: number) => Promise<void>;
  reorderIntentions: (list: Intention[]) => Promise<void>;
  syncOnSignIn: () => Promise<void>;
}

// Skips pushing a sync that merely echoes what was just pulled or pushed
let lastSynced = '';

export const useIntentionsStore = create<IntentionsState>((set, get) => {
  const persist = async () => {
    await storage.set(STORAGE_KEY, get().intentions);
    pushLater();
  };
  const ready = async () => {
    if (!get().loaded) await get().load();
  };

  const push = async () => {
    if (!useAccountStore.getState().signedIn) return;
    const texts = get().intentions.map(intention => intention.text);
    const snapshot = JSON.stringify(texts);
    if (snapshot === lastSynced) return;
    try {
      await replaceIntentions(texts);
      lastSynced = snapshot;
    } catch (error) {
      console.error('Error syncing intentions:', error);
    }
  };
  const pushLater = debounce(() => void push(), 1000);

  return {
    intentions: [],
    loaded: false,
    async load() {
      const intentions = await storage.get<Intention[]>(STORAGE_KEY);
      set({intentions: intentions ?? [], loaded: true});
    },
    async addIntention(text) {
      await ready();
      const trimmed = text.trim();
      if (!trimmed) return;
      const order = get().intentions.reduce((max, item) => Math.max(max, item.order), -1) + 1;
      set({intentions: [...get().intentions, {id: uuid(), text: trimmed, order}]});
      await persist();
    },
    async updateIntention(index, text) {
      const trimmed = text.trim();
      const list = get().intentions;
      if (!trimmed || index < 0 || index >= list.length) return;
      set({intentions: list.map((item, i) => (i === index ? {...item, text: trimmed} : item))});
      await persist();
    },
    async deleteIntention(index) {
      set({intentions: get().intentions.filter((_, i) => i !== index)});
      await persist();
    },
    async reorderIntentions(list) {
      set({intentions: list.map((item, order) => ({...item, order}))});
      await persist();
    },
    // Seeds the account from this device if it has none yet, otherwise remote wins
    async syncOnSignIn() {
      await ready();
      try {
        const remote = await getIntentions();
        if (remote.length === 0) {
          await push();
        } else {
          set({intentions: remote.map((text, order) => ({id: uuid(), text, order}))});
          lastSynced = JSON.stringify(remote);
          await storage.set(STORAGE_KEY, get().intentions);
        }
      } catch (error) {
        console.error('Error syncing intentions:', error);
      }
    },
  };
});
