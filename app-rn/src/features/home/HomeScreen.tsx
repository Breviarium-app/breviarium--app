import {NATIVE_TABS} from '@/components/tabbar/nativeTabs';
import {useState} from 'react';
import {Image} from 'expo-image';
import {Href, useFocusEffect, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {useDateStore} from '@/features/date/dateStore';
import {currentLiturgyHour, type HourKey} from '@/features/liturgy/helpers';
import {usePrayer} from '@/features/prayers/queries';
import {saintOfDay, saintsOfDay} from '@/features/saints/sanctus';
import {useSettings} from '@/features/settings/settingsStore';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {ActionSheet} from '@/components/ActionSheet';
import {LiturgyHoursInfo} from './LiturgyHoursInfo';
import {DateNavigator} from './DateNavigator';

interface Hour {
  key: HourKey;
  path: Href;
  label: string;
  hint: string;
}

const OFFICIUM = {path: '/prayer/officium', label: 'breviarium.officium', hint: 'landing.hours.officium'} as const;
const HOURS: Hour[] = [
  {key: 'Laudes', path: '/prayer/laudes', label: 'breviarium.laudes', hint: 'landing.hours.laudes'},
  {key: 'Tercia', path: '/prayer/tertia', label: 'breviarium.tercia', hint: 'landing.hours.tercia'},
  {key: 'Sexta', path: '/prayer/sexta', label: 'breviarium.sexta', hint: 'landing.hours.sexta'},
  {key: 'Nona', path: '/prayer/nona', label: 'breviarium.nona', hint: 'landing.hours.nona'},
  {key: 'Vesperae', path: '/prayer/vesperae', label: 'breviarium.vesperae', hint: 'landing.hours.vesperae'},
  {key: 'Completorium', path: '/prayer/completorium', label: 'breviarium.completorium', hint: 'landing.hours.completorium'},
];

const stagger = (index: number) => FadeInDown.delay(150 + index * 60).duration(350);

export function HomeScreen() {
  const theme = useTheme();
  const {t} = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {deceased} = useSettings();
  const [deceasedOpen, setDeceasedOpen] = useState(false);
  const [hourKey, setHourKey] = useState<HourKey>(currentLiturgyHour());

  // The screen stays mounted in the tab, so refresh the current hour each time it is shown
  useFocusEffect(() => setHourKey(currentLiturgyHour()));

  const go = (path: Href) => {
    hapticLight();
    router.push(path);
  };
  const current = HOURS.find(h => h.key === hourKey) ?? HOURS[0];

  return (
    <ScrollView
      style={{backgroundColor: theme.background}}
      // With the system tab bar iOS already insets the content below the status bar and above the bar
      contentContainerStyle={[styles.content, NATIVE_TABS ? {paddingTop: 8, paddingBottom: 24} : {paddingTop: insets.top + 20, paddingBottom: 120}]}
      contentInsetAdjustmentBehavior={NATIVE_TABS ? 'automatic' : 'never'}>
      <View style={styles.column}>
        <View style={styles.masthead}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('about.title')} onPress={() => go('/about')} style={styles.brand}>
            <Image source={require('../../../assets/logo.png')} style={styles.logo}/>
            <View style={{flex: 1}}>
              <Text style={[styles.title, {color: theme.primary}]}>{t('title')}</Text>
              <Text style={[styles.subtitle, {color: theme.text}]}>{t('landing.subtitle')}</Text>
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('account.title')} onPress={() => go('/settings')} hitSlop={8}>
            <Ionicons name="person-circle-outline" size={40} color={theme.text} style={{opacity: 0.45}}/>
          </Pressable>
        </View>

        <Animated.View entering={stagger(0)}>
          <DateNavigator/>
        </Animated.View>

        <Animated.View entering={stagger(1)}>
          <Pressable accessibilityRole="button" onPress={() => go(current.path)} style={({pressed}) => [styles.now, {backgroundColor: theme.primary, transform: [{scale: pressed ? 0.98 : 1}]}]}>
            <Text style={styles.nowEyebrow}>{t('landing.now').toUpperCase()}</Text>
            <Text style={styles.nowTitle}>{t(current.label)}</Text>
            <Text style={styles.nowHint}>{t(current.hint)}</Text>
            <Ionicons name="arrow-forward" size={22} color="#fff" style={styles.nowArrow}/>
          </Pressable>
        </Animated.View>

        <View>
          <View style={styles.sectionRow}>
            <Text style={[styles.section, {color: theme.text, marginBottom: 0}]}>{t('landing.hours_title').toUpperCase()}</Text>
            <LiturgyHoursInfo/>
          </View>
          <Animated.View entering={stagger(2)} style={styles.grid}>
            {HOURS.map(hour => (
              <HourTile key={hour.key} label={t(hour.label)} hint={t(hour.hint)} current={hour.key === hourKey} onPress={() => go(hour.path)}/>
            ))}
            <HourTile wide label={t(OFFICIUM.label)} hint={t(OFFICIUM.hint)} onPress={() => go(OFFICIUM.path)}/>
            {deceased && <HourTile wide label={t('DeceasedOffice')} hint={t('landing.hours.deceased_hint')} onPress={() => { hapticLight(); setDeceasedOpen(true); }}/>}
          </Animated.View>
        </View>

        <View>
          <Text style={[styles.section, {color: theme.text}]}>{t('landing.today_title').toUpperCase()}</Text>
          <Animated.View entering={stagger(3)} style={[styles.list, {backgroundColor: theme.card}]}>
            <GospelRow onPress={() => go('/prayer/evangelium')}/>
            <SaintRow onPress={() => go('/saint')}/>
            <Row icon="rose-outline" title="Oraciones populares" subtitle="Ángelus, rosario y más" onPress={() => go('/popular-prayers')}/>
            <Row icon="book-outline" title={t('bible_name')} subtitle={t('bibleSubtitle')} onPress={() => go('/bible')} last/>
          </Animated.View>
        </View>
      </View>
      <ActionSheet
        visible={deceasedOpen}
        header={`${t('settings.office_deceased')} · ${t('landing.deceased_modal.subtitle')}`}
        options={DECEASED_HOURS.map(hour => ({key: hour, label: t(DECEASED_LABELS[hour])}))}
        onClose={() => setDeceasedOpen(false)}
        onSelect={hour => { setDeceasedOpen(false); go(`/prayer/deceased/${hour}` as Href); }}
      />
    </ScrollView>
  );
}

// Order of the day, which differs from the order of the pages
const DECEASED_HOURS = ['officium', 'laudes', 'tertia', 'sexta', 'nona', 'vesperae'] as const;
const DECEASED_LABELS = {officium: 'breviarium.officium', laudes: 'breviarium.laudes', tertia: 'breviarium.tercia', sexta: 'breviarium.sexta', nona: 'breviarium.nona', vesperae: 'breviarium.vesperae'};

function HourTile({label, hint, current, wide, onPress}: {label: string; hint: string; current?: boolean; wide?: boolean; onPress: () => void}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({pressed}) => [
        styles.tile,
        wide ? styles.tileWide : styles.tileHalf,
        {backgroundColor: theme.card, borderColor: current ? theme.primary : 'transparent', transform: [{scale: pressed ? 0.98 : 1}]},
      ]}>
      <Text style={[styles.hourName, {color: current ? theme.primary : theme.text}]}>{label}</Text>
      <Text style={[styles.hourHint, {color: theme.text}]}>{hint}</Text>
      {current && <View style={[styles.currentDot, {backgroundColor: theme.primary}]}/>}
    </Pressable>
  );
}

function Row({icon, title, subtitle, onPress, last}: {icon: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string; onPress: () => void; last?: boolean}) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({pressed}) => [styles.row, {opacity: pressed ? 0.7 : 1, borderBottomColor: theme.border, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth}]}>
      <Ionicons name={icon} size={22} color={theme.primary}/>
      <View style={{flex: 1}}>
        <Text style={[styles.rowTitle, {color: theme.text}]}>{title}</Text>
        {!!subtitle && <Text numberOfLines={1} style={[styles.rowSubtitle, {color: theme.text}]}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={16} color={theme.text} style={{opacity: 0.35}}/>
    </Pressable>
  );
}

function GospelRow({onPress}: {onPress: () => void}) {
  const {t} = useT();
  const date = useDateStore(state => state.date);
  const {data} = usePrayer('evangelium', date);
  const quote = (data as {evangelium_lectiones?: {ref: string}[]} | undefined)?.evangelium_lectiones?.[0]?.ref.split(':')[0];
  return <Row icon="reader-outline" title={t('breviarium.evangelium_lectiones')} subtitle={quote} onPress={onPress}/>;
}

function SaintRow({onPress}: {onPress: () => void}) {
  const date = useDateStore(state => state.date);
  const saint = saintOfDay(date);
  const more = Math.max(saintsOfDay(date).length - 1, 0);
  return <Row icon="star-outline" title="Santoral" subtitle={saint ? `${saint.name} y ${more} más` : undefined} onPress={onPress}/>;
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: 16, alignItems: 'center'},
  column: {width: '100%', maxWidth: 560, gap: 16},
  masthead: {flexDirection: 'row', alignItems: 'center', gap: 8},
  brand: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14},
  logo: {width: 52, height: 52, borderRadius: 26},
  title: {fontFamily: fonts.bold, fontSize: 30, lineHeight: 34},
  subtitle: {fontFamily: fonts.italic, fontSize: 14, opacity: 0.7},
  now: {borderRadius: 18, paddingVertical: 18, paddingLeft: 20, paddingRight: 64},
  nowEyebrow: {color: '#fff', fontFamily: fonts.regular, fontSize: 11, letterSpacing: 1.5, opacity: 0.85},
  nowTitle: {color: '#fff', fontFamily: fonts.bold, fontSize: 26},
  nowHint: {color: '#fff', fontFamily: fonts.italic, fontSize: 14, opacity: 0.9},
  nowArrow: {position: 'absolute', right: 18, top: '50%', marginTop: -11},
  sectionRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10},
  section: {fontFamily: fonts.regular, fontSize: 12, letterSpacing: 1.5, opacity: 0.6, marginHorizontal: 4, marginBottom: 10},
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  tile: {borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1.5},
  tileHalf: {width: '48.5%', flexGrow: 1},
  tileWide: {width: '100%'},
  hourName: {fontFamily: fonts.regular, fontSize: 17},
  hourHint: {fontFamily: fonts.regular, fontSize: 13, opacity: 0.65},
  currentDot: {position: 'absolute', top: 14, right: 14, width: 7, height: 7, borderRadius: 4},
  list: {borderRadius: 16, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 16},
  rowTitle: {fontFamily: fonts.regular, fontSize: 17},
  rowSubtitle: {fontFamily: fonts.regular, fontSize: 13, opacity: 0.65},
});
