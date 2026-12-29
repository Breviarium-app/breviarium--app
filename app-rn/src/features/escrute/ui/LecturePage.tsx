import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Link, Stack, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {confirmDestructive} from '@/lib/confirm';
import {useSettings} from '@/features/settings/settingsStore';
import {fonts, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {childrenOf, findLecture, pathTo, subtreeIds} from '../escrute';
import {useEscruteStore} from '../escruteStore';
import {formatPassage, getPassageVerses, getVerseText, type Passage} from '../reference';
import {EsButton, EsInput, PassageInput} from './parts';

/** `/escrutes/:id/:lectureId`: the text of one lecture, its reflections and jumps. */
export function LecturePage({id, lectureId}: {id: string; lectureId: string}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const {fontSize} = useSettings();
  const escrute = useEscruteStore(state => state.escrutes.find(item => item.id === id));
  const lecture = escrute && findLecture(escrute, lectureId);
  const path = escrute ? pathTo(escrute, lectureId) : [];
  const [fromVerse, setFromVerse] = useState('');
  const [nextPassage, setNextPassage] = useState<Passage>();
  // Moving to another lecture starts with a clean jump form
  useEffect(() => { setFromVerse(''); setNextPassage(undefined); }, [lectureId]);

  const Title = <Stack.Screen options={{title: lecture ? formatPassage(lecture.passage, 'long') : t('escrute.lecture_not_found')}}/>;
  if (!escrute || !lecture) {
    return <View style={{flex: 1, backgroundColor: theme.background, padding: 20}}>{Title}<Text style={{color: hint, fontFamily: fonts.regular, fontSize: 15}}>{escrute ? t('escrute.lecture_missing') : t('escrute.missing')}</Text></View>;
  }

  const children = childrenOf(escrute, lectureId);
  const verses = getPassageVerses(lecture.passage);
  const parent = path[path.length - 2];
  const origin = parent && lecture.fromVerse
    ? {reference: formatPassage({book: parent.passage.book, chapter: parent.passage.chapter, from: Number(lecture.fromVerse)}), text: getVerseText(parent.passage.book, parent.passage.chapter, lecture.fromVerse)}
    : undefined;
  const open = (target: string) => router.push(`/escrutes/${id}/${target}` as never);

  const jump = () => {
    if (!nextPassage) return;
    const child = useEscruteStore.getState().addLecture(id, lectureId, nextPassage, fromVerse || undefined);
    setNextPassage(undefined);
    setFromVerse('');
    if (child) open(child.id);
  };

  const remove = async () => {
    if (!lecture.parentId) return;
    const jumps = subtreeIds(escrute, lectureId).size - 1;
    const ok = await confirmDestructive({
      title: t('escrute.lecture_delete_title'),
      message: jumps ? t('escrute.lecture_delete_jumps', {n: jumps}) : t('escrute.lecture_delete_message'),
      cancel: t('cancel'),
      confirm: t('delete'),
    });
    if (!ok) return;
    useEscruteStore.getState().removeLecture(id, lectureId);
    router.replace(`/escrutes/${id}/${lecture.parentId}` as never);
  };

  const sectionTitle = (text: string) => <Text accessibilityRole="header" style={{color: theme.text, fontFamily: fonts.bold, fontSize: 17}}>{text}</Text>;

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      {Title}
      <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase'}}>{escrute.title}</Text>
      {path.length > 1 ? (
        <View accessibilityLabel={t('escrute.path_label')} style={styles.path}>
          {path.slice(0, -1).map(step => (
            <View key={step.id} style={styles.pathStep}>
              <Link href={`/escrutes/${id}/${step.id}` as never} style={{color: theme.primary, fontFamily: fonts.regular, fontSize: 13.5}}>{formatPassage(step.passage)}</Link>
              <Text style={{color: hint}}>›</Text>
            </View>
          ))}
        </View>
      ) : null}

      {origin ? (
        <View style={[styles.origin, {borderLeftColor: theme.primary}]}>
          <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 12}}>{t('escrute.origin_from', {reference: origin.reference})}</Text>
          <Text style={{color: theme.text, fontFamily: fonts.italic, fontSize: 14.5, lineHeight: 21}}>{origin.text}</Text>
        </View>
      ) : null}

      <View>
        {Object.entries(verses).map(([number, verse]) => (
          <Text
            key={number}
            onPress={() => setFromVerse(fromVerse === number ? '' : number)}
            style={[{color: theme.text, fontFamily: fonts.regular, fontSize: fontSize * 1.2, lineHeight: fontSize * 1.2 * 1.6, marginBottom: 4}, number === fromVerse && {backgroundColor: withAlpha(theme.primary, 0.2)}]}>
            <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: fontSize * 0.8}}>{number} </Text>
            {verse}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        {sectionTitle(t('escrute.notes_title'))}
        <EsInput multiline accessibilityLabel={t('escrute.notes_title')} placeholder={t('escrute.note_placeholder')} value={lecture.note} onChangeText={text => useEscruteStore.getState().updateNote(id, lectureId, text)}/>
        <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 12.5}}>{t('escrute.note_device_hint')}</Text>
      </View>

      {children.length ? (
        <View style={styles.section}>
          {sectionTitle(t('escrute.jumps_title'))}
          {children.map(child => (
            <Pressable key={child.id} accessibilityRole="button" onPress={() => open(child.id)} style={[styles.jump, {backgroundColor: theme.card}]}>
              <View style={{flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap'}}>
                {child.fromVerse ? <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 12.5}}>{t('escrute.verse_short', {n: child.fromVerse})}</Text> : null}
                <Ionicons name="return-down-forward-outline" size={16} color={theme.primary}/>
                <Text style={{color: theme.text, fontFamily: fonts.bold, fontSize: 15}}>{formatPassage(child.passage, 'long')}</Text>
              </View>
              {child.note ? <Text numberOfLines={2} style={{color: theme.text, fontFamily: fonts.regular, fontSize: 13.5, opacity: 0.8}}>{child.note}</Text> : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        {sectionTitle(t('escrute.jump_title'))}
        {fromVerse ? (
          <View style={[styles.chip, {backgroundColor: withAlpha(theme.primary, 0.15)}]}>
            <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 13.5}}>{t('escrute.from_verse', {n: fromVerse})}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('escrute.from_verse_clear')} hitSlop={8} onPress={() => setFromVerse('')}>
              <Ionicons name="close-outline" size={18} color={theme.text}/>
            </Pressable>
          </View>
        ) : <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 12.5}}>{t('escrute.jump_hint')}</Text>}
        <PassageInput label={t('escrute.jump_passage')} placeholder="Is 7,14" value={nextPassage} onChange={setNextPassage} onSubmit={jump}/>
        <EsButton primary disabled={!nextPassage} label={t('escrute.jump')} icon={<Ionicons name="return-down-forward-outline" size={18} color="#fff"/>} onPress={jump}/>
      </View>

      {lecture.parentId ? (
        <View style={{alignItems: 'flex-start'}}>
          <EsButton label={t('escrute.lecture_delete')} icon={<Ionicons name="trash-outline" size={18} color={theme.text}/>} onPress={remove}/>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center'},
  path: {flexDirection: 'row', flexWrap: 'wrap', gap: 6},
  pathStep: {flexDirection: 'row', gap: 6, alignItems: 'center'},
  origin: {borderLeftWidth: 3, paddingLeft: 12, gap: 4},
  section: {gap: 8},
  jump: {borderRadius: 12, padding: 12, gap: 4},
  chip: {flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6},
});
