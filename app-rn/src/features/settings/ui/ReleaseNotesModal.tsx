import {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useT} from '@/i18n';
import {RELEASE_NOTES} from '@/features/onboarding/releaseNotes';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

// Newest version first; versions are "x.y.z" so each part is compared numerically
const compareVersions = (a: string, b: string) => {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const diff = (partsB[i] ?? 0) - (partsA[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

const releases = Object.entries(RELEASE_NOTES)
  .map(([version, notes]) => ({version, notes}))
  .sort((a, b) => compareVersions(a.version, b.version));

/** Every release's notes, newest first. */
export function ReleaseNotesModal({visible, onClose}: {visible: boolean; onClose: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const {bottom} = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <View style={styles.header}>
          <Text style={[styles.title, {color: theme.text}]}>{t('about.release_notes_title')}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} onPress={onClose}>
            <Ionicons name="close" size={26} color={theme.text}/>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: bottom + 24, gap: 22}}>
          {releases.map(release => (
            <View key={release.version} style={{gap: 10}}>
              <Text style={[styles.version, {color: theme.primary}]}>{t('whats_new.version', {version: release.version})}</Text>
              {release.notes.map(note => (
                <View key={note.text} style={styles.note}>
                  <Ionicons name={note.icon as never} size={20} color={theme.primary} style={{marginTop: 1}}/>
                  <Text style={[styles.noteText, {color: theme.text}]}>{note.text}</Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20},
  title: {fontFamily: fonts.bold, fontSize: 20},
  version: {fontFamily: fonts.bold, fontSize: 16},
  note: {flexDirection: 'row', gap: 10},
  link: {flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8},
  noteText: {flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 21},
});

/** Standalone "release notes" button that opens the history. */
export function ReleaseNotesLink() {
  const {t} = useT();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={[styles.link, {borderColor: theme.border}]}>
        <Ionicons name="time-outline" size={18} color={theme.primary}/>
        <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{t('about.release_notes_button')}</Text>
      </Pressable>
      <ReleaseNotesModal visible={open} onClose={() => setOpen(false)}/>
    </>
  );
}
