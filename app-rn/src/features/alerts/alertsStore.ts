import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {translate} from '@/i18n/translate';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {
  ALERT_KEYS,
  type AlertKey,
  alertNotificationId,
  alertRoute,
  defaultAlerts,
  isValidAlertTime,
  parseAlertTime,
  type PrayerAlerts,
} from './alerts';
import {type DailyNotification, NotificationService, type Permission} from './NotificationService';

const STORAGE_KEY = 'alerts';

interface AlertsState {
  alerts: PrayerAlerts;
  isLoaded: boolean;
  isSupported: boolean;
  permission: Permission;
  load: () => Promise<void>;
  refreshPermissions: () => Promise<void>;
  /** Returns false when the user didn't allow notifications, so the toggle can stay off */
  setEnabled: (key: AlertKey, enabled: boolean) => Promise<boolean>;
  setTime: (key: AlertKey, time: string) => Promise<void>;
  applyRemoteAlerts: (data: Record<string, unknown>) => Promise<void>;
}

const t = (key: string, params?: Record<string, string | number>) => translate(useSettingsStore.getState().settings.language, key, params);

// Chained so quick consecutive changes can't interleave their cancel/schedule calls
let pending: Promise<void> = Promise.resolve();

const merge = (current: PrayerAlerts, data: Record<string, unknown>): PrayerAlerts => {
  const next = {...current};
  // Merged per prayer so new prayers or fields get their defaults
  for (const key of ALERT_KEYS) {
    const stored = (data[key] ?? {}) as {enabled?: unknown; time?: unknown};
    next[key] = {enabled: stored.enabled === true, time: isValidAlertTime(stored.time) ? stored.time : current[key].time};
  }
  return next;
};

export const hasEnabledAlerts = (alerts: PrayerAlerts) => ALERT_KEYS.some(key => alerts[key].enabled);

export const useAlertsStore = create<AlertsState>((set, get) => {
  const save = () => storage.set(STORAGE_KEY, get().alerts).catch(error => console.error('Error saving alerts:', error));

  const buildNotifications = (): DailyNotification[] =>
    ALERT_KEYS.filter(key => get().alerts[key].enabled).map(key => ({
      id: alertNotificationId(key),
      title: t(`alerts.prayers.${key}`),
      body: t(`alerts.bodies.${key}`),
      ...parseAlertTime(get().alerts[key].time),
      // The Angelus page is picked when opened, as it becomes the Regina Coeli in Easter
      data: {alert: key, route: key === 'angelus' ? null : alertRoute(key)},
    }));

  const reschedule = () => {
    if (!get().isSupported) return pending;
    pending = pending
      .then(() => NotificationService.scheduleDaily(buildNotifications(), {name: t('alerts.channel_name'), description: t('alerts.channel_description')}))
      .catch(error => console.error('Error scheduling alerts:', error));
    return pending;
  };

  return {
    alerts: defaultAlerts(),
    isLoaded: false,
    isSupported: NotificationService.isSupported(),
    permission: 'prompt',
    async refreshPermissions() {
      if (!get().isSupported) return;
      try {
        set({permission: await NotificationService.checkPermission()});
      } catch (error) {
        console.error('Error checking notification permissions:', error);
      }
    },
    async load() {
      try {
        const saved = (await storage.get<Record<string, unknown>>(STORAGE_KEY)) ?? {};
        set({alerts: merge(get().alerts, saved)});
      } catch (error) {
        console.error('Error loading alerts:', error);
      }
      set({isLoaded: true});
      await get().refreshPermissions();
      // Re-registers the reminders in case the system dropped them or their texts changed
      if (hasEnabledAlerts(get().alerts) && get().permission === 'granted') await reschedule();
    },
    async setEnabled(key, enabled) {
      if (enabled) {
        const permission = await NotificationService.requestPermission().catch(() => 'denied' as const);
        set({permission});
        if (permission !== 'granted') return false;
      }
      set({alerts: {...get().alerts, [key]: {...get().alerts[key], enabled}}});
      await save();
      await reschedule();
      return true;
    },
    async setTime(key, time) {
      if (!isValidAlertTime(time) || get().alerts[key].time === time) return;
      set({alerts: {...get().alerts, [key]: {...get().alerts[key], time}}});
      await save();
      if (get().alerts[key].enabled) await reschedule();
    },
    async applyRemoteAlerts(data) {
      set({alerts: merge(get().alerts, data)});
      await save();
      if (hasEnabledAlerts(get().alerts) && get().permission === 'granted') await reschedule();
    },
  };
});
