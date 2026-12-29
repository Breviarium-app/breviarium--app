import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {debounce} from '@/lib/debounce';
import * as api from './backendClient';
import {completeRedirectSignIn, signInWithGoogle} from './googleSignIn';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {useAlertsStore} from '@/features/alerts/alertsStore';
import {useIntentionsStore} from '@/features/intentions/intentionsStore';
import {useEscruteStore} from '@/features/escrute/escruteStore';
import {useDiaryStore} from '@/features/diary/diaryStore';
import {usePrayerLogStore} from '@/features/prayerlog/prayerLogStore';

// The backend has no avatar field, so the Google profile picture is only cached on this device,
// from whichever Google sign-in last provided one - it won't follow you to a new device.
const PICTURE_KEY = 'account.pictureUrl';

interface AccountState {
  account: api.Account | null;
  signedIn: boolean;
  isReady: boolean;
  accountLoadFailed: boolean;
  pictureUrl: string | null;
  /** Restores the session (if any) and account; call once at startup. */
  init: () => Promise<void>;
  retryLoadAccount: () => Promise<void>;
  register: (input: {name: string; email: string; password: string; locale: string}) => Promise<api.Account>;
  completeGoogleAddPassword: (input: {email: string; code: string; new_password: string}) => Promise<api.Account>;
  logIn: (input: {email: string; password: string}) => Promise<api.Account>;
  continueWithGoogle: (idToken: string, locale?: string, pictureUrl?: string | null) => Promise<api.Account>;
  signInWithGoogleAndContinue: (locale?: string) => Promise<void>;
  logOut: () => Promise<void>;
  updateAccount: (changes: {name: string; country: string; city: string}) => Promise<api.Account>;
  verifyEmail: (code: string) => Promise<api.Account>;
  resendVerificationCode: () => Promise<void>;
  changePassword: (input: {current_password: string; new_password: string}) => Promise<api.Account>;
  getNewsletterSubscription: () => Promise<boolean>;
  setNewsletterSubscription: (subscribed: boolean) => Promise<boolean>;
}

// Skips pushing a settings/alerts sync that merely echoes what was just pulled or pushed
let lastSyncedSettings = '';
let lastSyncedAlerts = '';
let unsubscribers: Array<() => void> = [];

export const useAccountStore = create<AccountState>((set, get) => {
  const savePictureUrl = async (url: string | null) => {
    set({pictureUrl: url});
    if (url) await storage.set(PICTURE_KEY, url);
    else await storage.remove(PICTURE_KEY);
  };

  const pushSettings = debounce(async () => {
    if (!get().signedIn) return;
    const settings = useSettingsStore.getState().settings;
    const snapshot = JSON.stringify(settings);
    if (snapshot === lastSyncedSettings) return;
    try {
      await api.mergePreferences({settings});
      lastSyncedSettings = snapshot;
    } catch (error) {
      console.error('Error syncing settings:', error);
    }
  }, 1000);

  const pushAlerts = debounce(async () => {
    if (!get().signedIn) return;
    const alerts = useAlertsStore.getState().alerts;
    const snapshot = JSON.stringify(alerts);
    if (snapshot === lastSyncedAlerts) return;
    try {
      await api.mergePreferences({alerts});
      lastSyncedAlerts = snapshot;
    } catch (error) {
      console.error('Error syncing alerts:', error);
    }
  }, 1000);

  const watchLocalChanges = () => {
    if (unsubscribers.length) return;
    unsubscribers.push(useSettingsStore.subscribe((state, prev) => state.settings !== prev.settings && pushSettings()));
    unsubscribers.push(useAlertsStore.subscribe((state, prev) => state.alerts !== prev.alerts && pushAlerts()));
  };

  const unwatchLocalChanges = () => {
    unsubscribers.forEach(stop => stop());
    unsubscribers = [];
  };

  // Pulls settings/alerts on sign-in: seeds the account from this device if it has none yet,
  // otherwise applies what's stored remotely (remote wins - logging in elsewhere follows you).
  const syncPreferences = async () => {
    const settingsStore = useSettingsStore.getState();
    const alertsStore = useAlertsStore.getState();
    try {
      const {preferences, updated_at} = await api.getPreferences();
      if (updated_at === null) {
        await api.replacePreferences({settings: settingsStore.settings, alerts: alertsStore.alerts});
      } else {
        const remote = preferences as {settings?: Record<string, unknown>; alerts?: Record<string, unknown>};
        if (remote.settings) settingsStore.applyRemote(remote.settings);
        if (remote.alerts) await alertsStore.applyRemoteAlerts(remote.alerts);
      }
      lastSyncedSettings = JSON.stringify(useSettingsStore.getState().settings);
      lastSyncedAlerts = JSON.stringify(useAlertsStore.getState().alerts);
    } catch (error) {
      console.error('Error syncing preferences:', error);
    }
    watchLocalChanges();
  };

  // Pulls/seeds every synced collection; called whenever a session starts, whether just now
  // (register/login/Google) or restored from a previous one (init() on a cold start).
  const syncAllOnSignIn = async () => {
    await syncPreferences();
    await useIntentionsStore.getState().syncOnSignIn();
    await useDiaryStore.getState().syncOnSignIn();
    await useEscruteStore.getState().syncOnSignIn();
    await usePrayerLogStore.getState().syncOnSignIn();
  };

  const applySignedIn = async (account: api.Account) => {
    set({account, signedIn: true});
    await syncAllOnSignIn();
    return account;
  };

  const continueWithGoogle: AccountState['continueWithGoogle'] = async (idToken, locale = 'es', newPictureUrl = null) => {
    const account = await api.continueWithGoogle(idToken, locale);
    if (newPictureUrl) await savePictureUrl(newPictureUrl);
    return applySignedIn(account);
  };

  const loadAccount = async () => {
    set({account: await api.getAccount()});
  };

  return {
    account: null,
    signedIn: false,
    isReady: false,
    accountLoadFailed: false,
    pictureUrl: null,
    async init() {
      if (get().isReady) return;
      await api.sessionReady();
      set({signedIn: api.hasSession()});
      api.onSignedOut(() => {
        set({signedIn: false, account: null});
        unwatchLocalChanges();
      });
      set({pictureUrl: (await storage.get<string>(PICTURE_KEY)) ?? null});
      if (get().signedIn) {
        try {
          await loadAccount();
          await syncAllOnSignIn();
        } catch (error) {
          console.error('Error loading account:', error);
          set({accountLoadFailed: true});
        }
      }
      // Picks up a Google sign-in that redirected away and back on the web build
      const result = await completeRedirectSignIn();
      if (result) await continueWithGoogle(result.idToken, 'es', result.pictureUrl);
      set({isReady: true});
    },
    /** Retries loading the account after a failed startup load; the session is kept either way. */
    async retryLoadAccount() {
      try {
        await loadAccount();
        set({accountLoadFailed: false});
        await syncAllOnSignIn();
      } catch (error) {
        console.error('Error loading account:', error);
        set({accountLoadFailed: true});
      }
    },
    async register(input) {
      return applySignedIn(await api.register(input));
    },
    /** Adds a password to a Google-only account, with the code register() emailed. Signs in. */
    async completeGoogleAddPassword(input) {
      return applySignedIn(await api.addPasswordWithCode(input));
    },
    async logIn(input) {
      return applySignedIn(await api.logIn(input));
    },
    continueWithGoogle,
    /** Resolves on native; on web the page redirects, and init() finishes the job after it comes back. */
    async signInWithGoogleAndContinue(locale = 'es') {
      const result = await signInWithGoogle();
      if (result) await continueWithGoogle(result.idToken, locale, result.pictureUrl);
    },
    async logOut() {
      unwatchLocalChanges();
      try {
        await api.signOut();
      } finally {
        await savePictureUrl(null);
        set({signedIn: false, account: null});
      }
    },
    async updateAccount(changes) {
      const account = await api.updateAccount(changes);
      set({account});
      return account;
    },
    async verifyEmail(code) {
      const account = await api.verifyEmail(code);
      set({account});
      return account;
    },
    resendVerificationCode: () => api.resendVerificationCode(),
    async changePassword(input) {
      const account = await api.changePassword(input);
      set({account});
      return account;
    },
    getNewsletterSubscription: () => api.getNewsletterSubscription(),
    setNewsletterSubscription: (subscribed: boolean) => api.setNewsletterSubscription(subscribed),
  };
});
