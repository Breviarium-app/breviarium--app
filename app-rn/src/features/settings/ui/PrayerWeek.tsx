import {StyleSheet, Text, View} from 'react-native';
import {SettingBlock, useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {useLastWeekTotal, usePrayerLogStore, useThisWeek} from '@/features/prayerlog/prayerLogStore';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useEffect} from 'react';

/** One bullet per day of the current week, Monday to Sunday; filled when something was prayed. */
export function PrayerWeek() {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const week = useThisWeek();
  const lastWeek = useLastWeekTotal();

  // The log is read lazily; make sure it has been loaded from storage
  useEffect(() => {
    void usePrayerLogStore.getState().load();
  }, []);

  const days = week.map(day => {
    const [year, month, date] = day.date.split('-').map(Number);
    const value = new Date(year, month - 1, date);
    return {
      ...day,
      initial: value.toLocaleDateString(locale, {weekday: 'narrow'}),
      label: `${value.toLocaleDateString(locale, {weekday: 'long', day: 'numeric', month: 'long'})}: ${day.prayed ? t('settings.prayer_week.prayed') : t('settings.prayer_week.not_prayed')}`,
    };
  });
  const count = days.filter(day => day.prayed).length;

  return (
    <SettingBlock>
      <Text style={[styles.summary, {color: theme.text}]}>{t('settings.prayer_week.summary', {n: count})}</Text>
      <View style={styles.days}>
        {days.map(day => (
          <View key={day.date} accessible accessibilityLabel={day.label} style={styles.day}>
            <View style={[styles.bullet, day.prayed ? {backgroundColor: theme.primary, borderColor: theme.primary} : {borderColor: hint}]}/>
            <Text style={[styles.initial, {color: hint}]}>{day.initial}</Text>
          </View>
        ))}
      </View>
      {lastWeek !== null ? <Text style={[styles.last, {color: hint}]}>{t('settings.prayer_week.last_week', {n: lastWeek})}</Text> : null}
    </SettingBlock>
  );
}

const styles = StyleSheet.create({
  summary: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 21},
  days: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6},
  day: {alignItems: 'center', gap: 6, flex: 1},
  bullet: {width: 22, height: 22, borderRadius: 11, borderWidth: 2},
  initial: {fontFamily: fonts.regular, fontSize: 12, textTransform: 'uppercase'},
  last: {fontFamily: fonts.italic, fontSize: 13, lineHeight: 18},
});
