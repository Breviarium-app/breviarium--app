import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useMemo, useState} from 'react';
import {Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {Stack, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {HeaderActions, HeaderButton} from '@/components/HeaderButton';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {useSettings} from '@/features/settings/settingsStore';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {sanctus, type SaintInfo} from '../sanctus';
import {findSaint, formatFeastDay, getSaintsOfMonthDay, normalizeSearch, saintPath, searchSaints, totalSaints} from '../search';

const SEARCH_LIMIT = 50;

function useFacts(saint: SaintInfo | undefined) {
  const {t} = useT();
  return [
    {label: t('saints.birth'), value: saint?.birth},
    {label: t('saints.death'), value: saint?.dead},
    {label: t('saints.meaning'), value: saint?.meaning},
  ].filter(fact => fact.value);
}

function SaintList({saints, showDate, onSelect}: {saints: SaintInfo[]; showDate?: boolean; onSelect: (saint: SaintInfo) => void}) {
  const theme = useTheme();
  const hint = useHintColor();
  const {locale} = useT();
  return (
    <View style={[styles.list, {backgroundColor: theme.card}]}>
      {saints.map(saint => (
        <Pressable key={`${saint.month}-${saint.day}-${saint.name}`} accessibilityRole="button" onPress={() => onSelect(saint)} style={styles.row}>
          <View style={{flex: 1}}>
            <Text style={[styles.rowName, {color: theme.text}]}>{saint.name}</Text>
            {showDate ? <Text style={[styles.small, {color: hint}]}>{formatFeastDay(saint.month, saint.day, locale)}</Text> : null}
          </View>
          <Ionicons name="chevron-forward" size={16} color={hint}/>
        </Pressable>
      ))}
    </View>
  );
}

function Footer() {
  const hint = useHintColor();
  return (
    <Text style={[styles.footer, {color: hint}]}>
      <Text style={styles.link} onPress={() => Linking.openURL('https://breviarium.es/')}>Breviarium Project</Text>
      {' • '}
      <Text style={styles.link} onPress={() => Linking.openURL('https://breviarium.es/sanctus/')}>Sanctus</Text>
    </Text>
  );
}

function FactChips({facts, plain}: {facts: {label: string; value?: string}[]; plain?: boolean}) {
  const theme = useTheme();
  const hint = useHintColor();
  if (!facts.length) return null;
  // On the santoral they are plain lines; on the saint's own page they are the bordered chips
  if (plain) {
    return (
      <View style={{gap: 2}}>
        {facts.map(fact => (
          <Text key={fact.label} style={[styles.body, {color: theme.text}]}>
            <Text style={{color: hint}}>{fact.label}: </Text>{fact.value}
          </Text>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.facts}>
      {facts.map(fact => (
        <View key={fact.label} style={[styles.chip, {borderColor: theme.border}]}>
          <Text style={[styles.small, {color: hint}]}>{fact.label}</Text>
          <Text style={[styles.rowName, {color: theme.text}]}>{fact.value}</Text>
        </View>
      ))}
    </View>
  );
}

/** `/saint` and `/:year/:month/:day/saint`: saint of the day, the others of that day, and the santoral search. */
export function SaintScreen({date}: {date: Date}) {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const selected = useMemo(() => sanctus.getSaint(date), [date]);
  const saintsOfDay = useMemo(() => sanctus.getSaintsOfDay(date), [date]);
  const others = saintsOfDay.filter(saint => saint.name !== selected?.name);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchSaints(query), [query]);
  const searching = searchOpen && normalizeSearch(query).length > 0;
  const n = (value: number) => new Intl.NumberFormat(locale).format(value);

  const open = (saint: SaintInfo) => {
    hapticLight();
    router.push(saintPath(saint) as never);
  };

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <HeaderActions title={t('saints.title')}>
        <HeaderButton
          icon={searchOpen ? 'close' : 'search'}
          sf={searchOpen ? 'xmark' : 'magnifyingglass'}
          label={t(searchOpen ? 'close' : 'saints.search_title')}
          onPress={() => { setSearchOpen(open => !open); setQuery(''); }}
        />
      </HeaderActions>
      {searchOpen ? (
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder={t('saints.search_placeholder')}
          placeholderTextColor={hint}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
          style={[styles.search, {backgroundColor: theme.card, color: theme.text, marginBottom: 14}]}
        />
      ) : null}
      {searching ? (
        <View style={{gap: 10}}>
          {results.length === 0 ? (
            <Text accessibilityRole="alert" style={[styles.small, {color: hint}]}>{t('saints.no_results', {query: query.trim()})}</Text>
          ) : (
            <>
              <Text style={[styles.small, {color: hint}]}>
                {results.length > SEARCH_LIMIT
                  ? t('saints.results_limited', {shown: SEARCH_LIMIT, n: n(results.length)})
                  : t('saints.results_count', {n: results.length})}
              </Text>
              <SaintList saints={results.slice(0, SEARCH_LIMIT)} showDate onSelect={open}/>
            </>
          )}
        </View>
      ) : (
      <>
      {searchOpen ? <Text style={[styles.small, {color: hint, marginBottom: 14}]}>{t('saints.search_hint', {n: n(totalSaints())})}</Text> : null}
      {selected ? (
        <View style={[styles.card, {backgroundColor: theme.card}]}>
          <Text style={[styles.eyebrow, {color: theme.primary}]}>{t('saints.of_the_day')} · {formatFeastDay(selected.month, selected.day, locale)}</Text>
          <Pressable accessibilityRole="link" onPress={() => open(selected)}>
            <Text accessibilityRole="header" style={[styles.name, {color: theme.text}]}>{selected.name}</Text>
          </Pressable>
          <FactChips facts={[
            {label: t('saints.birth'), value: selected.birth},
            {label: t('saints.death'), value: selected.dead},
            {label: t('saints.meaning'), value: selected.meaning},
          ].filter(fact => fact.value)} plain/>
          {selected.description
            ? <Text style={[styles.body, {color: theme.text}]}>{selected.description}</Text>
            : <Text style={[styles.body, {color: hint, fontFamily: fonts.italic}]}>{t('saints.no_bio')}</Text>}
          <Pressable accessibilityRole="button" onPress={() => open(selected)} style={styles.details}>
            <Text style={{color: theme.primary, fontFamily: fonts.bold}}>{t('saints.view_details')}</Text>
            <Ionicons name="arrow-forward" size={16} color={theme.primary}/>
          </Pressable>
        </View>
      ) : null}

      {others.length ? (
        <View style={{marginTop: 20}}>
          <View style={styles.sectionTitle}>
            <Ionicons name="people-outline" size={18} color={theme.text}/>
            <Text accessibilityRole="header" style={[styles.sectionText, {color: theme.text}]}>{t('saints.day_saints', {n: others.length})}</Text>
          </View>
          <SaintList saints={others} onSelect={open}/>
        </View>
      ) : null}

      </>
      )}
      <Footer/>
    </ScrollView>
  );
}

/** `/saint/:month/:day/:name` */
export function SaintDetailScreen({month, day, name}: {month: number; day: number; name: string}) {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const {fontSize} = useSettings();
  const saint = findSaint(month, day, name);
  const feastDay = formatFeastDay(month, day, locale);
  const sameDay = getSaintsOfMonthDay(month, day).filter(other => other.name !== name);
  const facts = useFacts(saint);

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: t('saints.title')}}/>
      {saint ? (
        <View style={{gap: 14}}>
          <Text style={[styles.eyebrow, {color: theme.primary}]}>{t('saints.feast')} · {feastDay}</Text>
          <Text accessibilityRole="header" style={[styles.title, {color: theme.text}]}>{saint.name}</Text>
          <FactChips facts={facts}/>
          <Text accessibilityRole="header" style={[styles.sectionText, {color: theme.text}]}>{t('saints.history')}</Text>
          {saint.description
            ? <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: fontSize * 1.1, lineHeight: fontSize * 1.7}}>{saint.description}</Text>
            : <Text style={[styles.body, {color: hint, fontFamily: fonts.italic}]}>{t('saints.no_bio')}</Text>}
          {sameDay.length ? (
            <>
              <Text accessibilityRole="header" style={[styles.sectionText, {color: theme.text}]}>{t('saints.also_on', {date: feastDay})}</Text>
              <SaintList saints={sameDay} onSelect={other => { hapticLight(); router.push(saintPath(other) as never); }}/>
            </>
          ) : null}
        </View>
      ) : (
        <View style={{gap: 10}}>
          <Text style={[styles.body, {color: hint}]}>{t('saints.not_found')}</Text>
          <Text style={{color: theme.primary, fontFamily: fonts.bold}} onPress={() => router.replace('/saint' as never)}>{t('saints.back_to_saints')}</Text>
        </View>
      )}
      <Footer/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center'},
  card: {borderRadius: 18, padding: 18, gap: 10},
  eyebrow: {fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase'},
  name: {fontFamily: fonts.bold, fontSize: 24, lineHeight: 30},
  title: {fontFamily: fonts.bold, fontSize: 28, lineHeight: 34},
  body: {fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23},
  small: {fontFamily: fonts.regular, fontSize: 13},
  facts: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6},
  details: {flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end'},
  sectionTitle: {flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8},
  sectionText: {fontFamily: fonts.bold, fontSize: 17},
  list: {borderRadius: 16, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 13},
  rowName: {fontFamily: fonts.regular, fontSize: 15.5},
  toggle: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12},
  search: {fontFamily: fonts.regular, fontSize: 16, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10},
  footer: {textAlign: 'center', fontFamily: fonts.regular, fontSize: 13, marginTop: 30},
  link: {textDecorationLine: 'underline'},
});
