import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {BottomSheet} from '@/components/BottomSheet';
import {parseIsoDate, toIsoDate} from '@/features/date/dateStore';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

interface Props {
  visible: boolean;
  value: Date;
  /** Left button, e.g. "Cerrar" */
  closeLabel: string;
  /** Right button, e.g. "Hoy" or "Ver todas"; `onAction` runs instead of picking when it is set */
  actionLabel: string;
  onAction: () => void;
  locale?: string;
  onClose: () => void;
  onPick: (date: Date) => void;
}

/** Day picker: inline calendar sheet on iOS, system dialog on Android and a native date input on web. */
export function CalendarModal({visible, value, closeLabel, actionLabel, onAction, locale = 'es-ES', onClose, onPick}: Props) {
  const theme = useTheme();
  if (Platform.OS === 'android') {
    if (!visible) return null;
    return (
      <DateTimePicker
        value={value}
        mode="date"
        minimumDate={new Date(1990, 0, 1)}
        maximumDate={new Date(2100, 11, 31)}
        onChange={(event, picked) => (event.type === 'set' && picked ? onPick(picked) : onClose())}
      />
    );
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      header={(
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" onPress={onClose}><Text style={{color: theme.primary, fontFamily: fonts.regular}}>{closeLabel}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={onAction}><Text style={{color: theme.primary, fontFamily: fonts.regular}}>{actionLabel}</Text></Pressable>
        </View>
      )}>
      {Platform.OS === 'web' ? (
        <input
          type="date"
          value={toIsoDate(value)}
          min="1990-01-01"
          max="2100-12-31"
          onChange={event => event.target.value && onPick(parseIsoDate(event.target.value))}
          style={{fontSize: 18, padding: 12, margin: 16}}
        />
      ) : (
        <DateTimePicker
          value={value}
          mode="date"
          display="inline"
          themeVariant={theme.dark ? 'dark' : 'light'}
          accentColor={theme.primary}
          locale={locale}
          minimumDate={new Date(1990, 0, 1)}
          maximumDate={new Date(2100, 11, 31)}
          onChange={(_, picked) => picked && onPick(picked)}
        />
      )}
      <View style={{height: 32}}/>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bar: {flexDirection: 'row', justifyContent: 'space-between', padding: 16},
});
