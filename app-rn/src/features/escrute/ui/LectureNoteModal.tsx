import {Text} from 'react-native';
import {useRouter} from 'expo-router';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {findLecture} from '../escrute';
import {useEscruteStore} from '../escruteStore';
import {formatPassage, getPassageVerses} from '../reference';
import {BaseModal, EsButton, EsInput} from './parts';

/** Writes the reflection on a lecture without leaving the current page. `lectureId` undefined means closed. */
export function LectureNoteModal({escruteId, lectureId, onClose}: {escruteId: string; lectureId?: string; onClose: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const escrute = useEscruteStore(state => state.escrutes.find(item => item.id === escruteId));
  const lecture = escrute && lectureId ? findLecture(escrute, lectureId) : undefined;

  // Jumping by typing a reference and deleting the lecture live on the lecture page
  const openOptions = () => {
    const path = `/escrutes/${escruteId}/${lectureId}`;
    onClose();
    router.push(path as never);
  };

  return (
    <BaseModal
      visible={!!lecture}
      onClose={onClose}
      eyebrow={t('escrute.note_title')}
      title={lecture ? formatPassage(lecture.passage, 'long') : ''}
      footer={<><EsButton label={t('escrute.more_options')} onPress={openOptions}/><EsButton primary label={t('escrute.done')} onPress={onClose}/></>}>
      {lecture ? (
        <>
          <Text style={{color: theme.text, fontFamily: fonts.italic, fontSize: 14.5, lineHeight: 21, opacity: 0.8}}>{Object.values(getPassageVerses(lecture.passage))[0]}</Text>
          <EsInput
            multiline
            accessibilityLabel={t('escrute.note_title')}
            placeholder={t('escrute.note_placeholder')}
            value={lecture.note}
            onChangeText={text => useEscruteStore.getState().updateNote(escruteId, lecture.id, text)}
          />
          <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 12.5}}>{t('escrute.note_saved_hint')}</Text>
        </>
      ) : null}
    </BaseModal>
  );
}
