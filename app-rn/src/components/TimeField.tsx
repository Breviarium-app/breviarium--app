import {createElement} from 'react';
import {Platform, Pressable, StyleSheet, Text} from 'react-native';
import DateTimePicker, {DateTimePickerAndroid} from '@react-native-community/datetimepicker';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

interface Props {
  /** "HH:mm" */
  value: string;
  label: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}

const toDate = (time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
};
const pad = (n: number) => String(n).padStart(2, '0');
const fromDate = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Time picker following the platform: native input on web, compact picker on iOS, dialog on Android. */
export function TimeField({value, label, disabled, onChange}: Props) {
  const theme = useTheme();

  if (Platform.OS === 'web') {
    return createElement('input', {
      type: 'time',
      value,
      disabled,
      required: true,
      'aria-label': label,
      // Some pickers can clear the field; anything that isn't "HH:mm" is ignored
      onChange: (event: {target: {value: string}}) => event.target.value && onChange(event.target.value.slice(0, 5)),
      style: {fontFamily: 'inherit', fontSize: 16, padding: '6px 8px', borderRadius: 8, border: `1px solid ${theme.border}`, background: theme.background, color: theme.text},
    });
  }

  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        accessibilityLabel={label}
        disabled={disabled}
        mode="time"
        display="compact"
        value={toDate(value)}
        themeVariant={theme.dark ? 'dark' : 'light'}
        onChange={(_, date) => date && onChange(fromDate(date))}
      />
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => DateTimePickerAndroid.open({mode: 'time', value: toDate(value), is24Hour: true, onChange: (event, date) => event.type === 'set' && date && onChange(fromDate(date))})}
      style={[styles.android, {backgroundColor: theme.background}]}>
      <Text style={[styles.time, {color: theme.text}]}>{value}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  android: {paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8},
  time: {fontFamily: fonts.regular, fontSize: 16},
});
