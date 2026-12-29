import {AppSwitch} from '@/components/AppSwitch';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import {useRouter} from 'expo-router';
import {Hint} from '@/components/settings/rows';
import {TimeField} from '@/components/TimeField';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import type {AlertKey} from '../alerts';
import {usePrayerAlerts} from '../usePrayerAlerts';

/** Daily reminder of one prayer, offered from the prayer's own page. */
export function PrayerAlertModal({alertKey, onClose}: {alertKey: AlertKey | null; onClose: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  const {store, renderKey, setEnabled, setTime} = usePrayerAlerts();
  const prayerName = alertKey ? t(`alerts.prayers.${alertKey}`) : '';

  const openSettings = () => {
    onClose();
    router.push('/settings/alerts');
  };

  return (
    <Modal visible={alertKey !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel={t('close')} style={StyleSheet.absoluteFill} onPress={onClose}/>
        {alertKey ? (
          <View style={[styles.card, {backgroundColor: theme.background, borderColor: theme.border}]}>
            <Text accessibilityRole="header" style={[styles.title, {color: theme.text}]}>{t('alerts.modal_title', {prayer: prayerName})}</Text>
            <Text style={[styles.hint, {color: theme.text}]}>{t('alerts.modal_hint')}</Text>
            {store.permission === 'denied' ? <Text style={[styles.hint, {color: theme.text}]}>{t('alerts.permission_denied')}</Text> : null}
            <View key={renderKey} style={[styles.row, {backgroundColor: theme.card}]}>
              <View style={{flex: 1, gap: 2}}>
                <Text style={[styles.label, {color: theme.text}]}>{t('alerts.daily_at')}</Text>
                {alertKey === 'angelus' ? <Hint>{t('alerts.hints.angelus')}</Hint> : null}
              </View>
              <TimeField value={store.alerts[alertKey].time} label={t('alerts.time_of', {prayer: prayerName})} onChange={time => setTime(alertKey, time)}/>
              <AppSwitch accessibilityLabel={prayerName} value={store.alerts[alertKey].enabled} onValueChange={value => setEnabled(alertKey, value)}/>
            </View>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={openSettings} style={styles.button}>
                <Text style={[styles.buttonText, {color: theme.primary}]}>{t('alerts.manage_all')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={onClose} style={[styles.button, {backgroundColor: theme.primary}]}>
                <Text style={[styles.buttonText, {color: '#fff'}]}>{t('alerts.done')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)'},
  card: {width: '100%', maxWidth: 480, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 12},
  title: {fontFamily: fonts.bold, fontSize: 18},
  hint: {fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 19, opacity: 0.8},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14},
  label: {fontFamily: fonts.regular, fontSize: 15},
  actions: {flexDirection: 'row', justifyContent: 'flex-end', gap: 8},
  button: {paddingHorizontal: 16, paddingVertical: 9, borderRadius: 18},
  buttonText: {fontFamily: fonts.bold, fontSize: 15},
});
