import {AppSwitch} from '@/components/AppSwitch';
import {useEffect} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Hint} from '@/components/settings/rows';
import {TimeField} from '@/components/TimeField';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {ALERT_KEYS, type AlertKey} from '../alerts';
import {hasEnabledAlerts} from '../alertsStore';
import {usePrayerAlerts} from '../usePrayerAlerts';

/** One row per prayer: toggle plus the time of the daily reminder. */
export function AlertsList() {
  const {t} = useT();
  const theme = useTheme();
  const {store, renderKey, setEnabled, setTime} = usePrayerAlerts();

  // The user may have changed the permissions from the system settings since startup
  useEffect(() => {
    void store.refreshPermissions();
  }, []);

  if (!store.isSupported) return <Notice>{t('alerts.unsupported')}</Notice>;

  const needsExactAlarm = Platform.OS === 'android' && hasEnabledAlerts(store.alerts) && store.permission === 'granted';
  return (
    <>
      {store.permission === 'denied' ? <Notice>{t('alerts.permission_denied')}</Notice> : null}
      {ALERT_KEYS.map(key => (
        <AlertRow
          key={`${key}-${renderKey}`}
          alertKey={key}
          label={t(`alerts.prayers.${key}`)}
          hint={key === 'angelus' ? t('alerts.hints.angelus') : undefined}
          enabled={store.alerts[key].enabled}
          time={store.alerts[key].time}
          timeLabel={t('alerts.time_of', {prayer: t(`alerts.prayers.${key}`)})}
          onEnabled={value => setEnabled(key, value)}
          onTime={value => setTime(key, value)}
        />
      ))}
      {needsExactAlarm ? (
        <Notice>
          {t('alerts.exact_alarm_hint')}
          <Pressable accessibilityRole="button" onPress={openExactAlarmSettings} style={[styles.exact, {borderColor: theme.primary}]}>
            <Ionicons name="alarm-outline" size={18} color={theme.primary}/>
            <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{t('alerts.exact_alarm_button')}</Text>
          </Pressable>
        </Notice>
      ) : null}
    </>
  );
}

// Android 12+ fires reminders late (minutes) unless the user allows exact alarms
async function openExactAlarmSettings() {
  try {
    const {startActivityAsync} = await import('expo-intent-launcher');
    await startActivityAsync('android.settings.REQUEST_SCHEDULE_EXACT_ALARM');
  } catch (error) {
    console.error('Error opening exact alarm settings:', error);
  }
}

interface RowProps {
  alertKey: AlertKey;
  label: string;
  hint?: string;
  enabled: boolean;
  time: string;
  timeLabel: string;
  onEnabled: (value: boolean) => void;
  onTime: (value: string) => void;
}

function AlertRow({label, hint, enabled, time, timeLabel, onEnabled, onTime}: RowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, !enabled && {opacity: 0.85}]}>
      <View style={styles.text}>
        <Text style={[styles.label, {color: theme.text}]}>{label}</Text>
        {hint ? <Hint>{hint}</Hint> : null}
      </View>
      <TimeField value={time} label={timeLabel} onChange={onTime}/>
      <AppSwitch accessibilityLabel={label} value={enabled} onValueChange={onEnabled}/>
    </View>
  );
}

function Notice({children}: {children: React.ReactNode}) {
  const theme = useTheme();
  return <View style={[styles.notice, {borderColor: theme.border}]}><Text style={[styles.noticeText, {color: theme.text}]}>{children}</Text></View>;
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11},
  text: {flex: 1, gap: 2},
  label: {fontFamily: fonts.regular, fontSize: 16},
  notice: {margin: 12, padding: 12, borderRadius: 12, borderWidth: 1, gap: 10},
  noticeText: {fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19},
  exact: {flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, borderWidth: 1.5, marginTop: 8},
});
