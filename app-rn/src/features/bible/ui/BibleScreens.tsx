import {NATIVE_TABS} from '@/components/tabbar/nativeTabs';
import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {AppSwitch} from '@/components/AppSwitch';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Stack, useFocusEffect, useLocalSearchParams, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {ActionSheet} from '@/components/ActionSheet';
import {HeaderActions, HeaderButton} from '@/components/HeaderButton';
import {useHintColor} from '@/components/settings/rows';
import {createTabbarScrollHandler, useTabbarStore} from '@/components/tabbar/tabbarStore';
import {useT} from '@/i18n';
import type {DiaryReference} from '@/features/diary/diaryStore';
import {DiaryEntryModal} from '@/features/diary/ui/DiaryEntryModal';
import {ReaderProvider, useReader} from '@/features/reader/ReaderContext';
import {ReaderOverlay} from '@/features/reader/ReaderOverlay';
import {useSettings, useSettingsStore} from '@/features/settings/settingsStore';
import {hapticLight} from '@/lib/haptics';
import {fonts, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {
  type BibleCrossReference,
  books,
  getAdjacentChapter,
  getBookMeta,
  getVerses,
  getVerseText,
  searchBooks,
  useBibleStore,
} from '../bibleStore';
import {type TrailEntry, useBibleTrailStore} from '../bibleTrailStore';
import {CrossReferenceTrail} from './CrossReferenceTrail';
import type {Lecture} from '@/features/escrute/escrute';
import {currentLecture, escruteTrail, ongoingEscrute, useEscruteStore} from '@/features/escrute/escruteStore';
import type {Passage} from '@/features/escrute/reference';
import {EscruteTrail} from '@/features/escrute/ui/EscruteTrail';
import {StartEscruteModal} from '@/features/escrute/ui/parts';

function NotFound() {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  return (
    <View style={styles.notFound} accessibilityRole="alert">
      <Text style={[styles.body, {color: theme.text}]}>{t('bible.not_found')}</Text>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/bible' as never)} style={[styles.outline, {borderColor: theme.primary}]}>
        <Text style={{color: theme.primary, fontFamily: fonts.bold}}>{t('bible.back_to_bible')}</Text>
      </Pressable>
    </View>
  );
}

/** `/bible`: the books, with search and "continue reading". */
export function BibleScreen() {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const lastRead = useBibleStore(state => state.lastRead);
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;
  const results = useMemo(() => searchBooks(query), [query]);
  const sections = [
    {key: 'old', title: t('bible.old_testament'), books: results.filter(book => book.testament === 'old')},
    {key: 'new', title: t('bible.new_testament'), books: results.filter(book => book.testament === 'new')},
  ].filter(section => section.books.length > 0);
  const continueAt = lastRead && getBookMeta(lastRead.book) ? lastRead : null;

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <HeaderActions title={t('bible_name')}>
        <HeaderButton icon="git-network-outline" sf="point.3.connected.trianglepath.dotted" label={t('escrute.title')} onPress={() => router.push('/diary?section=escrutes' as never)}/>
      </HeaderActions>
      <Text style={[styles.eyebrow, {color: theme.primary}]}>{t('bible.eyebrow')}</Text>
      <Text style={[styles.small, {color: hint}]}>{t('bible.books_count', {n: books.length})}</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('bible.search_books')}
        placeholderTextColor={hint}
        clearButtonMode="while-editing"
        autoCorrect={false}
        style={[styles.search, {backgroundColor: theme.card, color: theme.text}]}
      />
      {continueAt && !searching ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/bible/${continueAt.book}/${continueAt.chapter}` as never)} style={[styles.continue, {backgroundColor: theme.card}]}>
          <Ionicons name="bookmark-outline" size={22} color={theme.primary}/>
          <View style={{flex: 1}}>
            <Text style={[styles.small, {color: hint}]}>{t('bible.continue_reading')}</Text>
            <Text style={[styles.bookName, {color: theme.text}]}>{continueAt.book} {continueAt.chapter}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={hint}/>
        </Pressable>
      ) : null}
      {sections.map(section => (
        <View key={section.key} style={{marginTop: 18}}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{section.title}</Text>
          <View style={[styles.list, {backgroundColor: theme.card}]}>
            {section.books.map(book => (
              <Pressable key={book.name} accessibilityRole="link" onPress={() => router.push(`/bible/${book.name}` as never)} style={styles.row}>
                <Text style={[styles.bookName, {color: theme.text, flex: 1}]}>{book.name}</Text>
                <Text style={[styles.small, {color: hint}]}>{book.abbreviation} · {book.chapters}</Text>
                <Ionicons name="chevron-forward" size={16} color={hint}/>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      {!sections.length ? <Text accessibilityRole="alert" style={[styles.body, {color: hint, marginTop: 24, textAlign: 'center'}]}>{t('bible.no_results', {query: query.trim()})}</Text> : null}
    </ScrollView>
  );
}

/** `/bible/:id`: chapters of a book. */
export function BibleBookScreen({name}: {name: string}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const lastRead = useBibleStore(state => state.lastRead);
  const book = getBookMeta(name);

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: book?.name ?? t('bible_name')}}/>
      {book ? (
        <>
          <Text style={[styles.small, {color: hint, marginBottom: 12}]}>
            {book.testament === 'new' ? t('bible.new_testament') : t('bible.old_testament')} · {t('bible.chapters_count', {n: book.chapters})} · {t('bible.verses_count', {n: book.verses})}
          </Text>
          <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{t('bible.chapters')}</Text>
          <View style={styles.grid}>
            {Array.from({length: book.chapters}, (_, i) => i + 1).map(chapter => {
              const current = lastRead?.book === book.name && lastRead.chapter === chapter;
              return (
                <Pressable
                  key={chapter}
                  accessibilityRole="link"
                  accessibilityLabel={`${t('bible.chapter')} ${chapter}`}
                  accessibilityState={{selected: current}}
                  onPress={() => router.push(`/bible/${book.name}/${chapter}` as never)}
                  style={[styles.chapter, {backgroundColor: current ? theme.primary : theme.card}]}>
                  <Text style={{color: current ? '#fff' : theme.text, fontFamily: fonts.bold, fontSize: 16}}>{chapter}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : <NotFound/>}
    </ScrollView>
  );
}

type Verse = ReturnType<typeof getVerses>[number];

/** `/bible/:id/:chapter` */
export function BibleChapterScreen({name, chapter, verse}: {name: string; chapter: number; verse?: number}) {
  return (
    <ReaderProvider>
      <Chapter name={name} chapter={chapter} initialVerse={verse}/>
    </ReaderProvider>
  );
}

function Chapter({name, chapter, initialVerse}: {name: string; chapter: number; initialVerse?: number}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const reader = useReader()!;
  const {fontSize, showCrossReferences} = useSettings();
  const update = useSettingsStore(state => state.update);
  const setLastRead = useBibleStore(state => state.setLastRead);
  const trail = useBibleTrailStore();
  const ongoing = useEscruteStore(ongoingEscrute);
  const [startVerse, setStartVerse] = useState<number>();
  const book = getBookMeta(name);
  const valid = !!book && Number.isInteger(chapter) && chapter >= 1 && chapter <= book.chapters;
  const verses = useMemo(() => (valid ? getVerses(name, chapter) : null), [valid, name, chapter]);
  const previous = valid ? getAdjacentChapter(name, chapter, -1) : undefined;
  const next = valid ? getAdjacentChapter(name, chapter, 1) : undefined;
  const unit = fontSize * 1.2;

  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [tapped, setTapped] = useState<Verse | null>(null);
  const [options, setOptions] = useState(false);
  const [noteReference, setNoteReference] = useState<DiaryReference | null>(null);
  const rows = useRef(new Map<number, {measureLayout: (...args: any[]) => void} | null>());
  const tabbarScroll = useMemo(createTabbarScrollHandler, []);
  useEffect(() => () => useTabbarStore.getState().setVisible(true), []);

  const scrollToVerse = (number: number) => {
    setHighlighted(number);
    // Wait a frame so the rows are laid out
    setTimeout(() => {
      const node = rows.current.get(number);
      if (!node || !reader.contentRef.current) return;
      node.measureLayout(reader.contentRef.current as never, (_x: number, y: number) => reader.scrollToY(Math.max(0, y - (useEscruteStore.getState().ongoing ? 20 : 140))), () => undefined);
    }, 60);
  };

  const entryParams = (entry: Pick<TrailEntry, 'book' | 'chapter' | 'verse'>) =>
    ({pathname: '/bible/[id]/[chapter]', params: {id: entry.book, chapter: String(entry.chapter), ...(entry.verse ? {verse: String(entry.verse)} : {})}}) as never;

  const openEntry = (entry: Pick<TrailEntry, 'book' | 'chapter' | 'verse'>) => {
    if (entry.book === name && entry.chapter === chapter) {
      if (entry.verse) scrollToVerse(entry.verse);
      return;
    }
    router.push(entryParams(entry));
  };

  // The tapped reference becomes a child of the verse it was opened from.
  const openReference = (from: Verse, reference: BibleCrossReference) => {
    const target = reference.target;
    if (!target) return;
    hapticLight();
    if (useEscruteStore.getState().ongoing) {
      followInEscrute(from, target);
      return;
    }
    const origin: TrailEntry = {book: name, chapter, verse: from.number, label: `${book?.abbreviation ?? name} ${chapter},${from.number}`, quote: from.text};
    const child: TrailEntry = {...target, label: reference.label, quote: getVerseText(target.book, target.chapter, target.verse ?? 1)};
    trail.follow(origin, child);
    openEntry(child);
  };

  const isCurrentLecture = () => {
    const passage = currentLecture(useEscruteStore.getState())?.passage;
    return passage?.book === name && Number(passage.chapter) === chapter;
  };

  // References followed from the lecture being read become jumps of the escrute; elsewhere they only open the passage.
  const followInEscrute = (from: Verse, target: NonNullable<BibleCrossReference['target']>) => {
    if (isCurrentLecture()) {
      const passage: Passage = {book: target.book, chapter: String(target.chapter)};
      if (target.verse) passage.from = target.verse;
      if (target.verse && target.to && target.to > target.verse) passage.to = target.to;
      useEscruteStore.getState().follow(passage, String(from.number));
    }
    openEntry(target);
  };

  const openLecture = ({id, passage}: Lecture) => {
    useEscruteStore.getState().goTo(id);
    openEntry({book: passage.book, chapter: Number(passage.chapter), verse: passage.from ?? null});
  };

  // Arriving by the back button or the chapter links: read on from the trail step of this chapter, if there is one.
  const syncEscrute = () => {
    const state = useEscruteStore.getState();
    if (!state.ongoing || isCurrentLecture()) return;
    const {lectures, index} = escruteTrail(state);
    const matches = ({passage}: Lecture) => passage.book === name && Number(passage.chapter) === chapter;
    const found = lectures.slice(0, index + 1).reverse().find(matches) ?? lectures.find(matches);
    if (found) state.goTo(found.id);
  };

  const goToTrailStep = (position: number) => {
    const entry = trail.entries[position];
    if (!entry) return;
    trail.goTo(position);
    openEntry(entry);
  };

  useFocusEffect(useCallback(() => {
    if (!valid) return;
    setLastRead({book: name, chapter});
    // Arriving by any other way (back button, book list) keeps the trail only if it covers this chapter.
    useBibleTrailStore.getState().sync(name, chapter);
    syncEscrute();
    // Diary notes link to a verse as #v<number>
    const hashVerse = Platform.OS === 'web' ? Number(window.location.hash.replace('#v', '')) || undefined : undefined;
    const target = initialVerse ?? hashVerse;
    if (target) scrollToVerse(target);
    else setHighlighted(null);
  }, [valid, name, chapter, initialVerse]));

  const onTapAction = (key: string) => {
    const verse = tapped;
    setTapped(null);
    if (key === 'note' && verse) {
      setNoteReference({label: `${name} ${chapter}, ${verse.number}`, path: `/bible/${name}/${chapter}#v${verse.number}`, quote: verse.text});
    } else if (key === 'escrute' && verse) {
      setStartVerse(verse.number);
    } else {
      setHighlighted(null);
    }
  };

  if (!valid || !verses) {
    return (
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <Stack.Screen options={{title: t('bible_name')}}/>
        <NotFound/>
      </View>
    );
  }

  return (
    <View collapsable={false} style={{flex: 1, backgroundColor: theme.background}}>
      <HeaderActions title={`${name} ${chapter}`}>
        <HeaderButton icon="ellipsis-vertical" sf="ellipsis" label={t('bible.options')} onPress={() => setOptions(true)}/>
        <HeaderButton icon="grid-outline" sf="square.grid.2x2" label={t('bible.all_chapters')} onPress={() => router.push(`/bible/${name}` as never)}/>
      </HeaderActions>

      <ScrollView
        {...reader.scrollProps}
        onScroll={event => {
          tabbarScroll(event);
          reader.scrollProps.onScroll(event);
        }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.reader}>
        <View ref={reader.contentRef} collapsable={false} style={styles.readerColumn}>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={[styles.headingText, {color: theme.text}]}>
              {name} <Text style={{color: theme.primary}}>{chapter}</Text>
            </Text>
            <Text style={[styles.small, {color: hint}]}>{t('bible.verses_count', {n: verses.length})}</Text>
          </View>
          {verses.map((item, index) => (
            <View key={item.number} style={styles.verseRow}>
              {showCrossReferences ? (
                <View accessibilityLabel={t('bible.cross_references')} style={styles.references}>
                  {item.references.map(reference =>
                    reference.target ? (
                      <Text key={reference.label} accessibilityRole="link" onPress={() => openReference(item, reference)} style={[styles.reference, {color: theme.primary}]}>{reference.label}</Text>
                    ) : (
                      <Text key={reference.label} style={[styles.reference, {color: hint}]}>{reference.label}</Text>
                    ),
                  )}
                </View>
              ) : null}
              <Text
                ref={node => { rows.current.set(item.number, node as never); }}
                onPress={() => { setHighlighted(item.number); setTapped(item); }}
                style={[styles.verse, {color: theme.text, fontSize: unit, lineHeight: unit * 1.7}, highlighted === item.number && {backgroundColor: withAlpha(theme.primary, 0.2)}]}>
                <Text style={[styles.verseNumber, {color: theme.primary, fontSize: unit * 0.65}]}>{item.number} </Text>
                {index === 0 ? <Text style={{fontSize: unit * 1.5, fontFamily: fonts.bold}}>{item.text.charAt(0).toUpperCase()}</Text> : item.text.charAt(0)}
                {item.text.slice(1)}
              </Text>
            </View>
          ))}
          <View style={styles.chapterNav}>
            {previous ? <ChapterLink position={previous} label={t('bible.previous')} icon="chevron-back" onPress={() => router.replace(`/bible/${previous.book}/${previous.chapter}` as never)}/> : <View style={{flex: 1}}/>}
            {next ? <ChapterLink next position={next} label={t('bible.next')} icon="chevron-forward" onPress={() => router.replace(`/bible/${next.book}/${next.chapter}` as never)}/> : null}
          </View>
        </View>
      </ScrollView>

      {ongoing ? <EscruteTrail onSelect={openLecture}/> : showCrossReferences ? <CrossReferenceTrail onSelect={goToTrailStep}/> : null}
      <ReaderOverlay speech={false}/>

      <ActionSheet
        visible={tapped !== null}
        header={tapped ? `${name} ${chapter}, ${tapped.number}` : undefined}
        options={[
          {key: 'note', label: t('diary.write_note'), icon: 'journal-outline'},
          // Only one escrute at a time: a new one can start once the ongoing one is finished
          ...(ongoing ? [] : [{key: 'escrute', label: t('escrute.start_option'), icon: 'git-branch-outline' as const}]),
        ]}
        onSelect={onTapAction}
        onClose={() => { setTapped(null); setHighlighted(null); }}
      />
      <Modal visible={options} transparent animationType="fade" onRequestClose={() => setOptions(false)}>
        <Pressable accessibilityLabel={t('close')} style={styles.backdrop} onPress={() => setOptions(false)}/>
        <View style={[styles.popover, {backgroundColor: theme.background, borderColor: theme.border}]}>
          <View style={styles.optionRow}>
            <Text style={{flex: 1, color: theme.text, fontFamily: fonts.regular, fontSize: 15}}>{t('settings.show_cross_references')}</Text>
            <AppSwitch
              accessibilityLabel={t('settings.show_cross_references')}
              value={showCrossReferences}
              onValueChange={value => {
                hapticLight();
                update({showCrossReferences: value});
                // A path through the references makes no sense once they are hidden
                if (!value) useBibleTrailStore.getState().clear();
              }}
            />
          </View>
        </View>
      </Modal>
      <StartEscruteModal
        visible={startVerse !== undefined}
        onClose={() => { setStartVerse(undefined); setHighlighted(null); }}
        hint={t('escrute.start_hint')}
        initial={`${book?.abbreviation ?? name} ${chapter},${startVerse}`}
        onStart={(title, passage) => {
          // The trail of the escrute takes over from the plain one
          trail.clear();
          useEscruteStore.getState().start(title, passage);
        }}
      />
      <DiaryEntryModal visible={noteReference !== null} reference={noteReference} onClose={() => { setNoteReference(null); setHighlighted(null); }}/>
    </View>
  );
}

function ChapterLink({position, label, icon, onPress, next}: {position: {book: string; chapter: number}; label: string; icon: 'chevron-back' | 'chevron-forward'; onPress: () => void; next?: boolean}) {
  const theme = useTheme();
  const hint = useHintColor();
  return (
    <Pressable accessibilityRole="link" onPress={() => { hapticLight(); onPress(); }} style={[styles.chapterLink, {backgroundColor: theme.card, justifyContent: next ? 'flex-end' : 'flex-start'}]}>
      {next ? null : <Ionicons name={icon} size={18} color={theme.primary}/>}
      <View style={{alignItems: next ? 'flex-end' : 'flex-start'}}>
        <Text style={[styles.small, {color: hint}]}>{label}</Text>
        <Text style={[styles.bookName, {color: theme.text}]}>{position.book} {position.chapter}</Text>
      </View>
      {next ? <Ionicons name={icon} size={18} color={theme.primary}/> : null}
    </Pressable>
  );
}

/** Route wrapper reading the verse to scroll to from the query. */
export function useVerseParam(): number | undefined {
  const {verse} = useLocalSearchParams<{verse?: string}>();
  return verse ? Number(verse) || undefined : undefined;
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center'},
  eyebrow: {fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase'},
  small: {fontFamily: fonts.regular, fontSize: 13},
  body: {fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23},
  search: {fontFamily: fonts.regular, fontSize: 16, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginTop: 10},
  continue: {flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 14, marginTop: 14},
  sectionTitle: {fontFamily: fonts.bold, fontSize: 17, marginBottom: 8},
  list: {borderRadius: 16, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 13},
  bookName: {fontFamily: fonts.regular, fontSize: 16},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chapter: {width: 56, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  notFound: {padding: 32, alignItems: 'center', gap: 16},
  outline: {borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 9},
  reader: {paddingHorizontal: 12, paddingBottom: NATIVE_TABS ? 140 : 220, alignItems: 'center'},
  readerColumn: {width: '100%', maxWidth: 820},
  heading: {alignItems: 'center', gap: 4, paddingVertical: 16},
  headingText: {fontFamily: fonts.bold, fontSize: 30},
  verseRow: {flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 6},
  references: {width: 74, alignItems: 'flex-end', paddingTop: 4, gap: 2},
  reference: {fontFamily: fonts.regular, fontSize: 11, textAlign: 'right'},
  verse: {flex: 1, fontFamily: fonts.regular},
  verseNumber: {fontFamily: fonts.bold},
  chapterNav: {flexDirection: 'row', gap: 10, marginTop: 24},
  chapterLink: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, padding: 14},
  backdrop: {...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.25)'},
  popover: {position: 'absolute', top: 100, right: 12, width: 290, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 14},
  optionRow: {flexDirection: 'row', alignItems: 'center', gap: 12},
});
