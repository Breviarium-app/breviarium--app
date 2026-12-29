import {useState} from 'react';
import {Linking, Pressable, StyleSheet, Text, View} from 'react-native';
import Constants from 'expo-constants';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {ReleaseNotesModal} from './ReleaseNotesModal';

export const APP_VERSION = Constants.expoConfig?.version ?? '';

/** "breviarium.es · Versión x.y.z", plus the open-source and contact chips; tapping the version opens the release notes. */
export function VersionNumber({hideOpenSource = false}: {hideOpenSource?: boolean}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <View style={styles.line}>
        <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://breviarium.es')}>
          <Text style={[styles.text, {color: hint}]}>{t('title')}.es</Text>
        </Pressable>
        <Text accessible={false} style={[styles.text, {color: hint}]}>·</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('about.release_notes_title')}
          onPress={() => { hapticLight(); setOpen(true); }}
          style={[styles.pill, {borderColor: theme.border}]}>
          <Text style={[styles.text, {color: theme.text}]}>{t('version')} {APP_VERSION}</Text>
          <Ionicons name="chevron-forward" size={14} color={hint}/>
        </Pressable>
      </View>
      {hideOpenSource ? null : (
        <View style={styles.line}>
          <Chip icon="logo-github" label={t('opensource')} onPress={() => Linking.openURL('https://breviarium.es/?utm_source=app_config_page')}/>
          <Chip icon="mail-outline" label="info@breviarium.es" onPress={() => Linking.openURL('mailto:info@breviarium.es')}/>
        </View>
      )}
      <ReleaseNotesModal visible={open} onClose={() => setOpen(false)}/>
    </View>
  );
}

function Chip({icon, label, onPress}: {icon: 'logo-github' | 'mail-outline'; label: string; onPress: () => void}) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={[styles.pill, {borderColor: theme.border}]}>
      <Ionicons name={icon} size={15} color={theme.text}/>
      <Text style={[styles.text, {color: theme.text}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', gap: 10, paddingVertical: 8},
  line: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 8},
  text: {fontFamily: fonts.regular, fontSize: 13},
  pill: {flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5},
});
