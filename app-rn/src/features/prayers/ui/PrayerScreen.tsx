import {NATIVE_TABS} from '@/components/tabbar/nativeTabs';
import {RichText} from '@/components/RichText';
import {type ReactNode, useEffect, useMemo, useState} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {Stack, usePathname} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {createTabbarScrollHandler, useTabbarStore} from '@/components/tabbar/tabbarStore';
import {HeaderActions, HeaderButton} from '@/components/HeaderButton';
import {ReaderScaleProvider} from '@/components/prayer/ReaderScale';
import {useLiturgyInfo} from '../queries';
import {useT} from '@/i18n';
import {isAlertKey, type AlertKey} from '@/features/alerts/alerts';
import {useAlertsStore} from '@/features/alerts/alertsStore';
import {PrayerAlertModal} from '@/features/alerts/ui/PrayerAlertModal';
import {datedPath, type DiaryReference} from '@/features/diary/diaryStore';
import {DiaryEntryModal} from '@/features/diary/ui/DiaryEntryModal';
import {PrayerToc} from '@/features/reader/PrayerToc';
import {ReaderProvider, useReader} from '@/features/reader/ReaderContext';
import {ReaderOverlay} from '@/features/reader/ReaderOverlay';
import {useReaderStore} from '@/features/reader/readerStore';
import {useSettings} from '@/features/settings/settingsStore';
import {hapticLight} from '@/lib/haptics';
import {TextToSpeechService} from '@/lib/tts';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useShareLink} from '../useShareLink';

interface Props {
  title: string;
  /** Day shown; used for the "celebration / psalter week" header, the share link and the diary reference */
  date: Date;
  /** Dated route segment used for the share link, e.g. "laudes"; no share button without it */
  sharePage?: string;
  /** Full non-dated path for the share link instead, e.g. "popular-prayers/rosary" */
  staticSharePage?: string;
  showLiturgyInfo?: boolean;
  /** Floating rail with the prayer's sections, to jump to one */
  toc?: boolean;
  /** Daily reminder offered in the header; defaults to the one matching sharePage */
  alert?: AlertKey;
  children: ReactNode;
}

/** Common frame of every prayer: header actions, liturgy info, the reading column and the floating reading tools. */
export function PrayerScreen(props: Props) {
  return (
    <ReaderScaleProvider>
      <ReaderProvider>
        <PrayerFrame {...props}/>
      </ReaderProvider>
    </ReaderScaleProvider>
  );
}

function PrayerFrame({title, date, sharePage, staticSharePage, showLiturgyInfo = true, toc = false, alert, children}: Props) {
  const theme = useTheme();
  const {t, locale} = useT();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const reader = useReader()!;
  const settings = useSettings();
  const speech = useReaderStore(state => state.speech);
  const alerts = useAlertsStore(state => state.alerts);
  const alertsSupported = useAlertsStore(state => state.isSupported);
  const {share, shareStatic} = useShareLink();
  const [noteReference, setNoteReference] = useState<DiaryReference | null>(null);
  const [alertModalKey, setAlertModalKey] = useState<AlertKey | null>(null);

  const tabbarScroll = useMemo(createTabbarScrollHandler, []);
  // The floating tab bar hides while reading and comes back when leaving
  useEffect(() => () => useTabbarStore.getState().setVisible(true), []);

  const alertKey: AlertKey | null = !alertsSupported ? null : alert ?? (isAlertKey(sharePage) ? sharePage : null);
  const alertEnabled = alertKey !== null && alerts[alertKey].enabled;
  // With the floating button hidden in settings, reading starts from the header
  const showHeaderReader = TextToSpeechService.isSupported() && settings.showTextToSpeech && !settings.ttsFloatingButton && speech === 'idle';

  const writeNote = () => {
    const path = datedPath(pathname, date);
    const isDated = /^\/\d{4}\/\d{1,2}\/\d{1,2}\//.test(path);
    const day = date.toLocaleDateString(locale, {day: 'numeric', month: 'long', year: 'numeric'});
    setNoteReference({label: isDated ? `${title} · ${day}` : title, path});
  };

  return (
    <View collapsable={false} style={{flex: 1, backgroundColor: theme.background}}>
      <HeaderActions title={title}>
        {showHeaderReader ? <HeaderButton icon="headset-outline" sf="headphones" label={t('tts.start')} onPress={reader.speech.toggle}/> : null}
        {sharePage || staticSharePage ? (
          <HeaderButton icon="share-outline" sf="square.and.arrow.up" label={t('prayer_menu.share')} onPress={() => (staticSharePage ? shareStatic(staticSharePage) : share(sharePage!, date))}/>
        ) : null}
        <HeaderButton icon="journal-outline" sf="square.and.pencil" label={t('diary.write_note')} onPress={writeNote}/>
        {/* Filled bell when the daily reminder for this prayer is on */}
        {alertKey ? (
          <HeaderButton
            icon={alertEnabled ? 'notifications' : 'notifications-outline'}
            sf={alertEnabled ? 'bell.fill' : 'bell'}
            label={alertEnabled ? `${t('prayer_menu.alert')} · ${alerts[alertKey].time}` : t('prayer_menu.alert')}
            onPress={() => setAlertModalKey(alertKey)}
          />
        ) : null}
      </HeaderActions>
      <ScrollView
        {...reader.scrollProps}
        onScroll={event => {
          tabbarScroll(event);
          reader.scrollProps.onScroll(event);
        }}
        style={{flex: 1}}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.content, {paddingBottom: NATIVE_TABS ? 130 : insets.bottom + 160}]}>
        <View ref={reader.contentRef} collapsable={false} style={styles.column}>
          {showLiturgyInfo && <LiturgyInfo date={date}/>}
          {children}
        </View>
      </ScrollView>
      {toc ? <PrayerToc/> : null}
      <ReaderOverlay/>
      <DiaryEntryModal visible={noteReference !== null} reference={noteReference} onClose={() => setNoteReference(null)}/>
      <PrayerAlertModal alertKey={alertModalKey} onClose={() => setAlertModalKey(null)}/>
    </View>
  );
}

function LiturgyInfo({date}: {date: Date}) {
  const {data} = useLiturgyInfo(date);
  if (!data) return null;
  // Centred, in the colour and size of the text, as in the Vue app
  return (
    <View style={{marginBottom: 8}}>
      <RichText style={{textAlign: 'center'}} speak={false} html={data.celebration ?? ''}/>
      <RichText style={{textAlign: 'center'}} speak={false} html={`Semana ${data.psaltery_week} del salterio, tomo ${data.book}`}/>
    </View>
  );
}

const styles = StyleSheet.create({
  headerButtons: {flexDirection: 'row', alignItems: 'center'},
  content: {paddingHorizontal: 16, paddingTop: 12, alignItems: 'center'},
  column: {width: '100%', maxWidth: 800},
});
