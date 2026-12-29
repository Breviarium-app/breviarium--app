import {AppSwitch} from '@/components/AppSwitch';
import {type ReactNode} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

export function SettingsSection({title, children}: {title?: string; children: ReactNode}) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      {title ? <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{title}</Text> : null}
      <View style={[styles.group, {backgroundColor: theme.card}]}>{children}</View>
    </View>
  );
}

export function useHintColor() {
  const theme = useTheme();
  return theme.dark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.55)';
}

export function Hint({children}: {children: ReactNode}) {
  return <Text style={[styles.hint, {color: useHintColor()}]}>{children}</Text>;
}

export function SettingBlock({children, label, value}: {children?: ReactNode; label?: string; value?: string}) {
  const theme = useTheme();
  return (
    <View style={styles.block}>
      {label ? <Text style={[styles.label, {color: theme.text}]}>{value ? `${label} · ${value}` : label}</Text> : null}
      {children}
    </View>
  );
}

interface ToggleProps {
  label: string;
  hint?: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

export function SettingToggle({label, hint, value, disabled, onChange}: ToggleProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, disabled && {opacity: 0.5}]}>
      <View style={styles.text}>
        <Text style={[styles.label, {color: theme.text}]}>{label}</Text>
        {hint ? <Hint>{hint}</Hint> : null}
      </View>
      <AppSwitch
        accessibilityLabel={label}
        disabled={disabled}
        value={value}
        onValueChange={next => {
          hapticLight();
          onChange(next);
        }}
      />
    </View>
  );
}

interface LinkProps {
  label: string;
  hint?: string;
  value?: string;
  avatarUrl?: string | null;
  onPress: () => void;
}

export function SettingLink({label, hint, value, avatarUrl, onPress}: LinkProps) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={() => { hapticLight(); onPress(); }} style={({pressed}) => [styles.row, pressed && {opacity: 0.6}]}>
      {avatarUrl ? <Image source={{uri: avatarUrl}} style={styles.avatar}/> : null}
      <View style={styles.text}>
        <Text style={[styles.label, {color: theme.text}]}>{label}</Text>
        {hint ? <Hint>{hint}</Hint> : null}
      </View>
      {value ? <Text style={[styles.value, {color: theme.primary}]} numberOfLines={1}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={theme.tabIcon}/>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {marginBottom: 22},
  sectionTitle: {fontFamily: fonts.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8, marginLeft: 6},
  group: {borderRadius: 16, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13},
  block: {paddingHorizontal: 16, paddingVertical: 13, gap: 6},
  text: {flex: 1, gap: 2},
  label: {fontFamily: fonts.regular, fontSize: 16},
  hint: {fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17},
  value: {fontFamily: fonts.regular, fontSize: 14, maxWidth: 160},
  avatar: {width: 40, height: 40, borderRadius: 20},
});
