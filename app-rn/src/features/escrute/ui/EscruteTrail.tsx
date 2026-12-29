import {NATIVE_TABS, nativeTabsClearance} from '@/components/tabbar/nativeTabs';
import {GlassSurface} from '@/components/GlassSurface';
import {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInDown, FadeOutDown} from 'react-native-reanimated';
import {useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTabbarStore} from '@/components/tabbar/tabbarStore';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import type {Lecture} from '../escrute';
import {escruteTrail, ongoingEscrute, useEscruteStore} from '../escruteStore';
import {formatPassage, getPassageVerses} from '../reference';
import {LectureNoteModal} from './LectureNoteModal';

const firstVerse = (lecture: Lecture) => Object.values(getPassageVerses(lecture.passage))[0] ?? '';

/** The path of the escrute being read in the Bible, floating over the chapter. */
export function EscruteTrail({onSelect}: {onSelect: (lecture: Lecture) => void}) {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabbarVisible = useTabbarStore(state => state.visible);
  const escrute = useEscruteStore(ongoingEscrute);
  const ongoing = useEscruteStore(state => state.ongoing);
  // A selector returning a fresh object each time would re-render forever, so derive the trail from stable pieces
  const {lectures, index} = useMemo(() => escruteTrail(useEscruteStore.getState()), [escrute, ongoing]); // eslint-disable-line react-hooks/exhaustive-deps
  const [collapsed, setCollapsed] = useState(false);
  const [editingId, setEditingId] = useState<string>();
  if (!escrute) return null;

  // Ends with a look at the whole escrute
  const finish = () => {
    useEscruteStore.getState().finish();
    router.push(`/escrutes/${escrute.id}` as never);
  };

  return (
    <>
      <Animated.View
        entering={FadeInDown.duration(200)}
        exiting={FadeOutDown.duration(150)}
        accessibilityLabel={t('escrute.ongoing')}
        style={[styles.trail, {borderColor: theme.border, bottom: NATIVE_TABS ? nativeTabsClearance(insets.bottom, !tabbarVisible).panels : insets.bottom + (tabbarVisible ? 92 : 16)}]}>
      <GlassSurface pointerEvents="none" style={styles.glass} fallbackColor={theme.background}/>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityState={{expanded: !collapsed}} onPress={() => { hapticLight(); setCollapsed(!collapsed); }} style={styles.toggle}>
            <Ionicons name="git-branch-outline" size={18} color={theme.primary}/>
            <Text numberOfLines={1} style={[styles.title, {color: theme.text}]}>{escrute.title}</Text>
            <Text style={[styles.count, {backgroundColor: theme.primary}]}>{escrute.lectures.length}</Text>
            <Ionicons name={collapsed ? 'chevron-up' : 'chevron-down'} size={16} color={theme.tabIcon}/>
          </Pressable>
          <Pressable accessibilityRole="link" accessibilityLabel={t('escrute.see_tree')} hitSlop={8} onPress={() => router.push(`/escrutes/${escrute.id}` as never)}>
            <Ionicons name="git-network-outline" size={22} color={theme.primary}/>
          </Pressable>
        </View>
        {collapsed ? null : (
          <>
            <ScrollView style={{maxHeight: 180}}>
              {lectures.map((lecture, position) => (
                <View key={lecture.id} style={[styles.step, {paddingLeft: 12 + Math.min(position, 5) * 9}, position === index && {backgroundColor: theme.card}, position > index && {opacity: 0.55}]}>
                  <Pressable accessibilityRole="button" accessibilityState={{selected: position === index}} onPress={() => { hapticLight(); onSelect(lecture); }} style={{flex: 1, gap: 2}}>
                    <Text style={[styles.label, {color: position === index ? theme.primary : theme.text}]}>{formatPassage(lecture.passage)}</Text>
                    <Text numberOfLines={1} style={[styles.quote, {color: theme.text}]}>{firstVerse(lecture)}</Text>
                    {lecture.note ? <Text numberOfLines={2} style={[styles.note, {color: theme.text}]}>{lecture.note}</Text> : null}
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t(lecture.note ? 'escrute.note_edit' : 'escrute.note_add', {passage: formatPassage(lecture.passage)})}
                    hitSlop={8}
                    onPress={() => setEditingId(lecture.id)}>
                    <Ionicons name={lecture.note ? 'create' : 'create-outline'} size={20} color={theme.primary}/>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
            <Text style={[styles.hint, {color: theme.text}]}>{t('escrute.trail_hint')}</Text>
            <Pressable accessibilityRole="button" onPress={finish} style={[styles.finish, {borderTopColor: theme.border}]}>
              <Ionicons name="checkmark-outline" size={18} color={theme.primary}/>
              <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{t('escrute.finish')}</Text>
            </Pressable>
          </>
        )}
      </Animated.View>
      <LectureNoteModal escruteId={escrute.id} lectureId={editingId} onClose={() => setEditingId(undefined)}/>
    </>
  );
}

const styles = StyleSheet.create({
  glass: {...StyleSheet.absoluteFill, borderRadius: 18},
  trail: {position: 'absolute', zIndex: 10, left: 12, right: 12, maxWidth: 520, alignSelf: 'center', borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', elevation: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: {width: 0, height: 4}},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10, gap: 10},
  toggle: {flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1},
  title: {fontFamily: fonts.bold, fontSize: 14, flexShrink: 1},
  count: {color: '#fff', fontFamily: fonts.bold, fontSize: 11, minWidth: 20, textAlign: 'center', borderRadius: 10, overflow: 'hidden', paddingHorizontal: 5, paddingVertical: 1},
  step: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 12, paddingVertical: 8},
  label: {fontFamily: fonts.bold, fontSize: 13.5},
  quote: {fontFamily: fonts.italic, fontSize: 12.5, opacity: 0.7},
  note: {fontFamily: fonts.regular, fontSize: 12.5},
  hint: {fontFamily: fonts.regular, fontSize: 12, opacity: 0.6, paddingHorizontal: 12, paddingVertical: 6},
  finish: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderTopWidth: StyleSheet.hairlineWidth},
});
