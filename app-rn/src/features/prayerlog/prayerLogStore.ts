import {useMemo} from 'react';
import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {hasSession} from '@/features/account/backendClient';
import {currentWeek, lastDays, lastWeekTimes, localDateKey, type PrayerLog, prayerFromPath, sanitizeLog} from './prayerLog';
import {mergePrayerLog} from './api';

const STORAGE_KEY = 'prayerLog';

interface PrayerLogState {
  log: PrayerLog;
  loaded: boolean;
  load: () => Promise<void>;
  record: (prayer: string, date?: Date) => Promise<void>;
  /** Records the prayer a route opens, if it is one */
  visit: (path: string) => void;
  syncOnSignIn: () => Promise<void>;
}

// Chained so quick consecutive writes can't interleave
let pending: Promise<void> = Promise.resolve();
// Set when a sync fails (offline...): the next prayer then re-sends the whole log, not just its day
let unsynced = false;

/** Record of which prayers were opened on which day. Kept on the device, and also in the account when signed in (it only grows, so both sides are merged). */
export const usePrayerLogStore = create<PrayerLogState>((set, get) => {
  const persist = () => storage.set(STORAGE_KEY, get().log);
  const ensureLoaded = async () => {
    if (get().loaded) return;
    set({log: sanitizeLog(await storage.get(STORAGE_KEY)), loaded: true});
  };
  const allDays = () => Object.entries(get().log).map(([day, prayers]) => ({day, prayers}));

  // Sends days to the account and adopts the merged log it answers with. Never throws.
  const push = async (days: {day: string; prayers: string[]}[]) => {
    try {
      const merged = await mergePrayerLog(days);
      const remote = sanitizeLog(Object.fromEntries(merged.map(item => [item.day, item.prayers])));
      const union: PrayerLog = {...get().log};
      for (const [day, prayers] of Object.entries(remote)) union[day] = [...new Set([...(union[day] ?? []), ...prayers])];
      set({log: union});
      await persist();
      unsynced = false;
    } catch (error) {
      unsynced = true;
      console.error('Error syncing prayer log:', error);
    }
  };

  return {
    log: {},
    loaded: false,
    load: ensureLoaded,
    record(prayer, date = new Date()) {
      pending = pending
        .then(async () => {
          await ensureLoaded();
          const key = localDateKey(date);
          const prayers = get().log[key] ?? [];
          if (!prayers.includes(prayer)) {
            set({log: {...get().log, [key]: [...prayers, prayer]}});
            await persist();
          }
          if (!hasSession()) return;
          await push(unsynced ? allDays() : [{day: key, prayers: get().log[key]}]);
        })
        .catch(error => console.error('Error saving prayer log:', error));
      return pending;
    },
    visit(path) {
      const prayer = prayerFromPath(path);
      if (prayer) void get().record(prayer);
    },
    syncOnSignIn() {
      pending = pending.then(async () => {
        await ensureLoaded();
        await push(allDays());
      });
      return pending;
    },
  };
});

// Selectors for the profile and settings streak widgets
// Derived from the log with useMemo: a selector returning a fresh array each call would re-render forever
export const useWeek = (days = 7) => {
  const log = usePrayerLogStore(state => state.log);
  return useMemo(() => lastDays(log, days), [log, days]);
};
export const useThisWeek = () => {
  const log = usePrayerLogStore(state => state.log);
  return useMemo(() => currentWeek(log), [log]);
};
export const useLastWeekTotal = () => {
  const log = usePrayerLogStore(state => state.log);
  return useMemo(() => lastWeekTimes(log), [log]);
};
