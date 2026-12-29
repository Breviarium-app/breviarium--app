import {Platform} from 'react-native';
import * as Notifications from 'expo-notifications';
import {ALERT_NOTIFICATION_IDS} from './alerts';

const CHANNEL_ID = 'prayer-alerts';

export type Permission = 'granted' | 'denied' | 'prompt';

export interface DailyNotification {
  id: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
  data?: Record<string, unknown>;
}

const isAndroid = Platform.OS === 'android';
let channelCreated = false;

Notifications.setNotificationHandler({
  handleNotification: async () => ({shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false}),
});

const toPermission = (status: Notifications.NotificationPermissionsStatus): Permission =>
  status.granted ? 'granted' : status.canAskAgain ? 'prompt' : 'denied';

// Own channel so the user can tune prayer reminders from the Android system settings
const ensureChannel = async (name: string, description: string) => {
  if (!isAndroid || channelCreated) return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name,
    description,
    importance: Notifications.AndroidImportance.HIGH,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
  channelCreated = true;
};

export const NotificationService = {
  // Web notifications only fire while the page is open, so reminders are native only
  isSupported: () => Platform.OS !== 'web',

  async checkPermission(): Promise<Permission> {
    return toPermission(await Notifications.getPermissionsAsync());
  },

  async requestPermission(): Promise<Permission> {
    const current = await this.checkPermission();
    if (current === 'granted' || current === 'denied') return current;
    if (isAndroid) await ensureChannel('Prayer alerts', 'Daily prayer reminders');
    return toPermission(await Notifications.requestPermissionsAsync());
  },

  // Replaces every prayer reminder with the given ones, each repeating daily at its time
  async scheduleDaily(notifications: DailyNotification[], channel: {name: string; description: string}) {
    await Promise.all(ALERT_NOTIFICATION_IDS.map(id => Notifications.cancelScheduledNotificationAsync(String(id)).catch(() => undefined)));
    if (!notifications.length) return;
    await ensureChannel(channel.name, channel.description);
    for (const {id, title, body, hour, minute, data} of notifications) {
      await Notifications.scheduleNotificationAsync({
        identifier: String(id),
        content: {title, body, data},
        trigger: {type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID},
      });
    }
  },

  onOpened(callback: (data: Record<string, unknown> | undefined) => void) {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      callback(response.notification.request.content.data as Record<string, unknown> | undefined);
    });
    return () => subscription.remove();
  },
};
