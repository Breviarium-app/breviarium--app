import {create} from 'zustand';
import {storage} from '@/lib/storage';

export interface Settings {
  laudesOfficium: boolean;
  laudesEvangelium: boolean;
  vesperaeOfficium: boolean;
  theme: 'system' | 'light' | 'paper' | 'moon' | 'dark';
  /** Which concrete theme "system" resolves to for each OS appearance */
  lightVariant: string;
  darkVariant: string;
  deceased: boolean;
  hapticsActive: boolean;
  keepAwake: boolean;
  fontSize: number;
  hideInvitatorium: boolean;
  showCrossReferences: boolean;
  showAutoScroll: boolean;
  autoScrollSpeed: number;
  showTextToSpeech: boolean;
  ttsFloatingButton: boolean;
  ttsRate: number;
  ttsPitch: number;
  /** voiceURI of the chosen voice, empty for the device default */
  ttsVoice: string;
  bienalOfficiumDefault: boolean;
  latinPrayers: 'es' | 'la';
  /** App version whose "what's new" popup the user already closed */
  whatsNewSeenVersion: string;
  language: 'es' | 'en';
}

export const DEFAULT_SETTINGS: Settings = {
  laudesOfficium: false,
  laudesEvangelium: false,
  vesperaeOfficium: false,
  theme: 'paper',
  lightVariant: 'light',
  darkVariant: 'dark',
  deceased: false,
  hapticsActive: false,
  keepAwake: true,
  fontSize: 14,
  hideInvitatorium: false,
  showCrossReferences: true,
  showAutoScroll: true,
  autoScrollSpeed: 7,
  showTextToSpeech: true,
  ttsFloatingButton: true,
  ttsRate: 1,
  ttsPitch: 1,
  ttsVoice: '',
  bienalOfficiumDefault: false,
  latinPrayers: 'es',
  whatsNewSeenVersion: '',
  language: 'es',
};

const KEY = 'settings';

interface SettingsState {
  settings: Settings;
  isLoaded: boolean;
  /** True when nothing was stored yet, i.e. a fresh install */
  isFirstLaunch: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<Settings>) => void;
  /** Applies a settings blob pulled from the account, like load() does with the stored one */
  applyRemote: (data: Record<string, unknown>) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,
  isFirstLaunch: false,
  async load() {
    const saved = await storage.get<Partial<Settings>>(KEY);
    set({settings: {...DEFAULT_SETTINGS, ...saved}, isFirstLaunch: !saved, isLoaded: true});
  },
  update(patch) {
    const settings = {...get().settings, ...patch};
    set({settings});
    if (get().isLoaded) void storage.set(KEY, settings);
  },
  applyRemote(data) {
    get().update(data as Partial<Settings>);
  },
}));

export const useSettings = () => useSettingsStore(state => state.settings);
