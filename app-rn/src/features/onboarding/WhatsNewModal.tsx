import {useEffect, useState} from 'react';
import {Image} from 'expo-image';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useT} from '@/i18n';
import {APP_VERSION} from '@/features/settings/ui/VersionNumber';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {RELEASE_NOTES} from './releaseNotes';

/** Announces the notes of the new version once after an update. */
export function WhatsNewModal() {
  const {t} = useT();
  const theme = useTheme();
  const isLoaded = useSettingsStore(state => state.isLoaded);
  const [open, setOpen] = useState(false);
  const notes = RELEASE_NOTES[APP_VERSION] ?? [];

  // Decide once settings are loaded, since the last seen version is stored with them
  useEffect(() => {
    if (!isLoaded) return;
    const {settings, isFirstLaunch, update} = useSettingsStore.getState();
    if (settings.whatsNewSeenVersion === APP_VERSION) return;
    // New users never saw the previous version, so there is nothing "new" to announce
    if (isFirstLaunch || notes.length === 0) {
      update({whatsNewSeenVersion: APP_VERSION});
      return;
    }
    setOpen(true);
  }, [isLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // Any dismissal counts: button, backdrop tap or back gesture
  const markAsSeen = () => {
    setOpen(false);
    hapticLight();
    useSettingsStore.getState().update({whatsNewSeenVersion: APP_VERSION});
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={markAsSeen}>
      <View style={styles.overlay}>
        <Pressable accessibilityLabel={t('whats_new.close')} style={StyleSheet.absoluteFill} onPress={markAsSeen}/>
        <View style={[styles.card, {backgroundColor: theme.background, borderColor: theme.border}]}>
          <Image source={require('../../../assets/logo.png')} style={styles.logo}/>
          <Text accessibilityRole="header" style={[styles.title, {color: theme.text}]}>{t('whats_new.title')}</Text>
          <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{t('whats_new.version', {version: APP_VERSION})}</Text>
          <ScrollView style={{maxHeight: 320, alignSelf: 'stretch'}} contentContainerStyle={{gap: 12, paddingVertical: 8}}>
            {notes.map(note => (
              <View key={note.text} style={styles.note}>
                <Ionicons name={note.icon as never} size={20} color={theme.primary} style={{marginTop: 1}}/>
                <Text style={[styles.noteText, {color: theme.text}]}>{note.text}</Text>
              </View>
            ))}
          </ScrollView>
          <Pressable accessibilityRole="button" onPress={markAsSeen} style={[styles.button, {backgroundColor: theme.primary}]}>
            <Text style={{color: '#fff', fontFamily: fonts.bold, fontSize: 16}}>{t('whats_new.close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)'},
  card: {width: '100%', maxWidth: 420, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, padding: 22, alignItems: 'center', gap: 8},
  logo: {width: 56, height: 56, borderRadius: 12},
  title: {fontFamily: fonts.bold, fontSize: 20, textAlign: 'center'},
  note: {flexDirection: 'row', gap: 10},
  noteText: {flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 21},
  button: {alignSelf: 'stretch', alignItems: 'center', borderRadius: 24, paddingVertical: 12, marginTop: 8},
});
