import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Stack, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {confirmDestructive} from '@/lib/confirm';
import {storage} from '@/lib/storage';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {findLecture, formatDate, rootLecture} from '../escrute';
import {useEscruteStore} from '../escruteStore';
import {biblePath} from '../reference';
import {TextEntryModal} from '@/components/TextEntryModal';
import {EsButton} from './parts';
import {LectureGraph} from './LectureGraph';
import {LectureNoteModal} from './LectureNoteModal';
import {LectureTree} from './LectureTree';

type View_ = 'graph' | 'list';
const VIEW_KEY = 'escrutes.view';

/** `/escrutes/:id`: the whole escrute, as a graph or a list. */
export function EscrutePage({id}: {id: string}) {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const escrute = useEscruteStore(state => state.escrutes.find(item => item.id === id));
  const [view, setView] = useState<View_>('graph');
  const [editingId, setEditingId] = useState<string>();
  const [renaming, setRenaming] = useState(false);
  useEffect(() => { void storage.get<string>(VIEW_KEY).then(saved => saved === 'list' && setView('list')); }, []);
  const chooseView = (next: View_) => { setView(next); void storage.set(VIEW_KEY, next); };

  /** Reads on from the tapped lecture in the Bible, with the trail of the escrute over the text */
  const openInBible = (lectureId: string) => {
    const lecture = escrute && findLecture(escrute, lectureId);
    if (!lecture) return;
    useEscruteStore.getState().resume(id, lectureId);
    router.push(biblePath(lecture.passage) as never);
  };

  const remove = async () => {
    const ok = await confirmDestructive({title: t('escrute.delete_title'), message: t('escrute.delete_message'), cancel: t('cancel'), confirm: t('delete')});
    if (!ok) return;
    useEscruteStore.getState().remove(id);
    router.replace('/diary?section=escrutes' as never);
  };

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: escrute?.title ?? t('escrute.not_found')}}/>
      <View style={styles.padded}>
        <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase'}}>{t('escrute.eyebrow')}</Text>
        <Text accessibilityRole="header" style={{color: theme.text, fontFamily: fonts.bold, fontSize: 26}}>{escrute?.title ?? t('escrute.not_found')}</Text>
        {escrute ? (
          <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 13.5}}>
            {t('escrute.lectures_count', {n: escrute.lectures.length})} · {t('escrute.started_on', {date: formatDate(escrute.createdAt, locale)})}
          </Text>
        ) : null}
      </View>
      {escrute ? (
        <>
          <View accessibilityLabel={t('escrute.view')} accessibilityRole="radiogroup" style={[styles.picker, styles.padded, {backgroundColor: theme.card}]}>
            {([['graph', 'escrute.tree', 'git-network-outline'], ['list', 'escrute.list', 'list-outline']] as const).map(([value, label, icon]) => (
              <Pressable key={value} accessibilityRole="radio" accessibilityState={{selected: view === value}} onPress={() => chooseView(value)} style={[styles.option, view === value && {backgroundColor: theme.primary}]}>
                <Ionicons name={icon} size={18} color={view === value ? '#fff' : theme.text}/>
                <Text style={{color: view === value ? '#fff' : theme.text, fontFamily: fonts.bold, fontSize: 14}}>{t(label)}</Text>
              </Pressable>
            ))}
          </View>
          {view === 'graph' ? (
            <LectureGraph escrute={escrute} onEdit={setEditingId} onSelect={openInBible}/>
          ) : (
            <View style={styles.padded}>
              <LectureTree escrute={escrute} lecture={rootLecture(escrute)} onEdit={setEditingId} onSelect={openInBible}/>
            </View>
          )}
          <View style={[styles.padded, styles.actions]}>
            <EsButton label={t('escrute.rename')} icon={<Ionicons name="pencil-outline" size={18} color={theme.text}/>} onPress={() => setRenaming(true)}/>
            <EsButton label={t('escrute.delete')} icon={<Ionicons name="trash-outline" size={18} color={theme.text}/>} onPress={remove}/>
          </View>
          <LectureNoteModal escruteId={id} lectureId={editingId} onClose={() => setEditingId(undefined)}/>
          <TextEntryModal
            visible={renaming}
            title={t('escrute.rename_title')}
            placeholder={t('escrute.title_label')}
            initialText={escrute.title}
            rows={1}
            onSave={title => { useEscruteStore.getState().rename(id, title.trim()); setRenaming(false); }}
            onClose={() => setRenaming(false)}
          />
        </>
      ) : <Text style={[styles.padded, {color: hint, fontFamily: fonts.regular, fontSize: 15}]}>{t('escrute.missing')}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {paddingVertical: 16, paddingBottom: TAB_PADDING, gap: 14},
  padded: {paddingHorizontal: 16, width: '100%', maxWidth: 720, alignSelf: 'center', gap: 4},
  picker: {flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4, marginHorizontal: 16},
  option: {flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: 11},
  actions: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
});
