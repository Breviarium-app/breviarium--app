import {type ReactNode, useState} from 'react';
import {Pressable, StyleSheet, Text, TextInput, type TextInputProps, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  /** Adds the eye button of password fields */
  password?: boolean;
}

export function Field({label, hint, password, ...input}: FieldProps) {
  const {t} = useT();
  const theme = useTheme();
  const hintColor = useHintColor();
  const [visible, setVisible] = useState(false);
  return (
    <View style={{gap: 6}}>
      <Text style={[styles.label, {color: theme.text}]}>{label}</Text>
      <View style={[styles.inputWrap, {backgroundColor: theme.background, borderColor: theme.border}]}>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={hintColor}
          secureTextEntry={password && !visible}
          autoCapitalize="none"
          autoCorrect={false}
          {...input}
          style={[styles.input, {color: theme.text}]}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? t('account.hide_password') : t('account.show_password')}
            hitSlop={8}
            onPress={() => setVisible(value => !value)}>
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={hintColor}/>
          </Pressable>
        ) : null}
      </View>
      {hint ? <Text style={[styles.hint, {color: hintColor}]}>{hint}</Text> : null}
    </View>
  );
}

export function AccountButton({label, onPress, busy, secondary, disabled, icon}: {label: string; onPress: () => void; busy?: boolean; secondary?: boolean; disabled?: boolean; icon?: 'logo-google'}) {
  const theme = useTheme();
  const off = busy || disabled;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={off}
      onPress={() => { hapticLight(); onPress(); }}
      style={[styles.button, secondary ? {borderColor: theme.border, borderWidth: 1} : {backgroundColor: theme.primary}, off && {opacity: 0.6}]}>
      {icon ? <Ionicons name={icon} size={18} color={secondary ? theme.text : '#fff'}/> : null}
      <Text style={[styles.buttonText, {color: secondary ? theme.text : '#fff'}]}>{label}</Text>
    </Pressable>
  );
}

export function Message({kind, children}: {kind: 'error' | 'notice'; children: ReactNode}) {
  const theme = useTheme();
  return (
    <Text accessibilityRole={kind === 'error' ? 'alert' : undefined} style={[styles.message, {color: kind === 'error' ? '#c0392b' : theme.primary}]}>
      {children}
    </Text>
  );
}

export function LinkText({label, onPress}: {label: string; onPress: () => void}) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={onPress}>
      <Text style={[styles.link, {color: theme.primary}]}>{label}</Text>
    </Pressable>
  );
}

export function Card({children, title}: {children: ReactNode; title?: string}) {
  const theme = useTheme();
  return (
    <View style={{marginBottom: 22}}>
      {title ? <Text accessibilityRole="header" style={[styles.cardTitle, {color: theme.text}]}>{title}</Text> : null}
      <View style={[styles.card, {backgroundColor: theme.card}]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {fontFamily: fonts.bold, fontSize: 14},
  inputWrap: {flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12},
  input: {flex: 1, fontFamily: fonts.regular, fontSize: 16, paddingVertical: 11},
  hint: {fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17},
  button: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 24, paddingVertical: 13, paddingHorizontal: 20},
  buttonText: {fontFamily: fonts.bold, fontSize: 16},
  message: {fontFamily: fonts.regular, fontSize: 14, lineHeight: 19},
  link: {fontFamily: fonts.bold, fontSize: 14},
  cardTitle: {fontFamily: fonts.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8, marginLeft: 6},
  card: {borderRadius: 16, padding: 16, gap: 14},
});
