import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {fonts} from '@/theme/themes';
import {hapticLight} from '@/lib/haptics';

interface Props<T extends string | number> {
  options: {value: T; label: string}[];
  value: T;
  onChange: (value: T) => void;
}

/** Segmented control (the Ionic ion-segment of the Vue app). */
export function Segmented<T extends string | number>({options, value, onChange}: Props<T>) {
  const theme = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.row, {backgroundColor: theme.card}]}>
      {options.map(option => {
        const active = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="tab"
            accessibilityState={{selected: active}}
            onPress={() => {
              hapticLight();
              onChange(option.value);
            }}
            style={[styles.item, active && {backgroundColor: theme.background}]}>
            <Text numberOfLines={1} style={[styles.label, {color: active ? theme.primary : theme.text, fontFamily: active ? fonts.bold : fonts.regular}]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', borderRadius: 10, padding: 2, marginVertical: 12},
  item: {flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 8},
  label: {fontSize: 14},
});
