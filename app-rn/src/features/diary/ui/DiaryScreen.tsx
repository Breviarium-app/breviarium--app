import {useCallback, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Stack, useFocusEffect, useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {CalendarModal} from '@/components/CalendarModal';
import {Segmented} from '@/components/Segmented';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {useAccountStore} from '@/features/account/accountStore';
import {EscrutesList} from '@/features/escrute/ui/EscrutesList';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {type DiaryEntry, useDiaryStore} from '../diaryStore';
import {DiaryEntryModal} from './DiaryEntryModal';
import {DiaryReferenceCard} from './DiaryReferenceCard';

const PAGE_SIZE = 15;
type Section = 'diary' | 'escrutes';

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** `/diary`: notes grouped by day, with search, a day filter and pagination; the escrutes live in a second tab. */
export function DiaryScreen() {
  const {t, tm, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const params = useLocalSearchParams<{section?: string}>();
  const signedIn = useAccountStore(state => state.signedIn);
  const entries = useDiaryStore(state => state.entries);

  // Links can open the escrutes tab directly
  const [section, setSection] = useState<Section>(params.section === 'escrutes' ? 'escrutes' : 'diary');
  const [lastParam, setLastParam] = useState(params.section);
  if (params.section !== lastParam) {
    setLastParam(params.section);
    if (params.section === 'escrutes') setSection('escrutes');
  }

  // A different prompt each time the page is opened, to keep the invitation to write feeling fresh
  const prompts = tm('diary.prompts');
  const [prompt, setPrompt] = useState(() => prompts[Math.floor(Math.random() * prompts.length)] ?? t('diary.placeholder'));
  useFocusEffect(useCallback(() => {
    setPrompt(prompts[Math.floor(Math.random() * prompts.length)] ?? t('diary.placeholder'));
  }, [locale]));

  const [editing, setEditing] = useState<DiaryEntry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();

  const [dayFilter, setDayFilter] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [page, setPage] = useState(1);

  // "Hoy" and "Ayer" for recent notes; the year only when it is not the current one
  const dayLabel = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (dayKey(date) === dayKey(today)) return t('diary.today');
    if (dayKey(date) === dayKey(yesterday)) return t('diary.yesterday');
    return date.toLocaleDateString(locale, {weekday: 'long', day: 'numeric', month: 'long', ...(date.getFullYear() !== today.getFullYear() && {year: 'numeric'})});
  };

  // Entries are stored newest first, so this stays newest first too
  const filtered = useMemo(
    () =>
      entries.filter(entry => {
        if (dayFilter && dayKey(new Date(entry.createdAt)) !== dayKey(dayFilter)) return false;
        if (!normalizedQuery) return true;
        return `${entry.text} ${entry.reference?.label ?? ''} ${entry.reference?.quote ?? ''}`.toLowerCase().includes(normalizedQuery);
      }),
    [entries, dayFilter, normalizedQuery],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Consecutive entries share a day, so a running group is extended rather than duplicated
  const groups = useMemo(() => {
    const result: {key: string; label: string; entries: DiaryEntry[]}[] = [];
    for (const entry of visible) {
      const date = new Date(entry.createdAt);
      const key = dayKey(date);
      const last = result[result.length - 1];
      if (last?.key === key) last.entries.push(entry);
      else result.push({key, label: dayLabel(date), entries: [entry]});
    }
    return result;
  }, [visible, locale]);

  const openNew = () => { hapticLight(); setEditing(null); setModalOpen(true); };
  const openEdit = (entry: DiaryEntry) => { hapticLight(); setEditing(entry); setModalOpen(true); };
  const toggleSearch = () => {
    hapticLight();
    setSearchOpen(open => !open);
    setQuery('');
    setPage(1);
  };
  const changePage = (delta: number) => { hapticLight(); setPage(currentPage + delta); };

  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'});
  const noResults = normalizedQuery ? t('diary.search_no_results', {query: query.trim()}) : t('diary.filtered_day_empty');

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: t('diary.title'),
          headerRight: () =>
            section === 'diary' ? (
              <View style={styles.headerButtons}>
                <Pressable accessibilityRole="button" accessibilityLabel={t('diary.calendar_button')} hitSlop={8} onPress={() => { hapticLight(); setCalendarOpen(true); }}>
                  <Ionicons name="calendar-outline" size={22} color={theme.primary}/>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t('diary.search_button')} hitSlop={8} onPress={toggleSearch}>
                  <Ionicons name={searchOpen ? 'close-outline' : 'search-outline'} size={22} color={theme.primary}/>
                </Pressable>
              </View>
            ) : null,
        }}
      />

      <Segmented
        options={[{value: 'diary' as Section, label: t('diary.tab')}, {value: 'escrutes' as Section, label: t('escrute.title')}]}
        value={section}
        onChange={setSection}
      />

      {section === 'escrutes' ? (
        <EscrutesList/>
      ) : (
        <>
          {searchOpen ? (
            <TextInput
              autoFocus
              value={query}
              onChangeText={value => { setQuery(value); setPage(1); }}
              placeholder={t('diary.search_placeholder')}
              placeholderTextColor={hint}
              returnKeyType="search"
              clearButtonMode="while-editing"
              style={[styles.search, {backgroundColor: theme.card, color: theme.text}]}
            />
          ) : (
            <View style={{gap: 8, marginBottom: 12}}>
              <Text style={[styles.intro, {color: theme.text}]}>{t('diary.explanation')}</Text>
              <View style={styles.privacy}>
                <Ionicons name="lock-closed-outline" size={14} color={hint} style={{marginTop: 2}}/>
                <Text style={[styles.privacyText, {color: hint}]}>{t(signedIn ? 'diary.explanation_account' : 'diary.explanation_offline')}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t('diary.add_button')} onPress={openNew} style={[styles.compose, {backgroundColor: theme.card}]}>
                <Ionicons name="create-outline" size={20} color={theme.primary}/>
                <Text style={[styles.composePrompt, {color: hint}]}>{prompt}</Text>
              </Pressable>
            </View>
          )}

          {dayFilter ? (
            <View style={[styles.chip, {backgroundColor: theme.card}]}>
              <Text style={{color: theme.text, fontFamily: fonts.regular}}>{dayLabel(dayFilter)}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t('diary.filter_clear')} hitSlop={8} onPress={() => { setDayFilter(null); setPage(1); }}>
                <Ionicons name="close-outline" size={18} color={theme.text}/>
              </Pressable>
            </View>
          ) : null}

          {entries.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="journal-outline" size={44} color={hint}/>
              <Text style={[styles.emptyTitle, {color: theme.text}]}>{t('diary.empty')}</Text>
              <Text style={[styles.emptyText, {color: hint}]}>{t('diary.empty_hint')}</Text>
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={44} color={hint}/>
              <Text style={[styles.emptyTitle, {color: theme.text}]}>{noResults}</Text>
            </View>
          ) : (
            <>
              {groups.map(group => (
                <View key={group.key} style={{marginBottom: 14}}>
                  <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{group.label}</Text>
                  <View style={{gap: 8}}>
                    {group.entries.map(entry => (
                      <View key={entry.id} style={[styles.entry, {backgroundColor: theme.card}]}>
                        {entry.reference ? <DiaryReferenceCard reference={entry.reference}/> : null}
                        <Pressable accessibilityRole="button" accessibilityLabel={t('diary.edit_title')} onPress={() => openEdit(entry)} style={{gap: 6}}>
                          <Text style={[styles.entryText, {color: theme.text}]}>{entry.text}</Text>
                          <Text style={[styles.entryTime, {color: hint}]}>{formatTime(entry.createdAt)}</Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
              {totalPages > 1 ? (
                <View style={styles.pagination}>
                  <Pressable accessibilityRole="button" accessibilityLabel={t('diary.previous_page')} disabled={currentPage === 1} onPress={() => changePage(-1)} style={{opacity: currentPage === 1 ? 0.3 : 1}}>
                    <Ionicons name="chevron-back-outline" size={22} color={theme.primary}/>
                  </Pressable>
                  <Text style={{color: theme.text, fontFamily: fonts.regular}}>{t('diary.page_indicator', {current: currentPage, total: totalPages})}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={t('diary.next_page')} disabled={currentPage === totalPages} onPress={() => changePage(1)} style={{opacity: currentPage === totalPages ? 0.3 : 1}}>
                    <Ionicons name="chevron-forward-outline" size={22} color={theme.primary}/>
                  </Pressable>
                </View>
              ) : null}
            </>
          )}
        </>
      )}

      <DiaryEntryModal visible={modalOpen} entry={editing} onClose={() => setModalOpen(false)}/>
      <CalendarModal
        visible={calendarOpen}
        value={dayFilter ?? new Date()}
        locale={locale === 'en' ? 'en-US' : 'es-ES'}
        closeLabel={t('diary.calendar_close')}
        actionLabel={t('diary.filter_clear')}
        onAction={() => { setDayFilter(null); setCalendarOpen(false); hapticLight(); }}
        onClose={() => setCalendarOpen(false)}
        onPick={date => { setDayFilter(date); setCalendarOpen(false); setPage(1); hapticLight(); }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: 140, maxWidth: 720, width: '100%', alignSelf: 'center'},
  headerButtons: {flexDirection: 'row', gap: 18, paddingHorizontal: 4},
  intro: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 22},
  privacy: {flexDirection: 'row', gap: 6},
  privacyText: {flex: 1, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17},
  compose: {flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, marginTop: 4},
  composePrompt: {flex: 1, fontFamily: fonts.italic, fontSize: 15},
  search: {fontFamily: fonts.regular, fontSize: 16, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12},
  chip: {flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginBottom: 12},
  sectionTitle: {fontFamily: fonts.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8, marginLeft: 4},
  entry: {borderRadius: 14, padding: 14, gap: 10},
  entryText: {fontFamily: fonts.regular, fontSize: 16, lineHeight: 23},
  entryTime: {fontFamily: fonts.regular, fontSize: 12},
  pagination: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, paddingVertical: 8},
  empty: {alignItems: 'center', gap: 8, paddingVertical: 40},
  emptyTitle: {fontFamily: fonts.bold, fontSize: 17, textAlign: 'center'},
  emptyText: {fontFamily: fonts.regular, fontSize: 14, textAlign: 'center', maxWidth: 360, lineHeight: 20},
});
