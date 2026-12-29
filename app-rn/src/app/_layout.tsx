import {useEffect} from 'react';
import {Stack, usePathname, useRouter} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {StatusBar} from 'expo-status-bar';
import {useFonts} from 'expo-font';
import {NotoSerif_400Regular, NotoSerif_400Regular_Italic, NotoSerif_600SemiBold, NotoSerif_600SemiBold_Italic} from '@expo-google-fonts/noto-serif';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {checkTextsAtStartup, initTexts, onTextsUpdated} from '@/features/texts/runtime';
import {ThemeProvider, useResolvedThemeName} from '@/theme/ThemeProvider';
import {palettes} from '@/theme/themes';
import {useKeepAwakeSetting} from '@/lib/useKeepAwakeSetting';
import {useAppResume} from '@/lib/useAppResume';
import {checkTextsIfDue} from '@/features/texts/runtime';
import {useState} from 'react';
import {ToastHost} from '@/components/ToastHost';
import {WhatsNewModal} from '@/features/onboarding/WhatsNewModal';
import {useAccountStore} from '@/features/account/accountStore';
import {useAlertsStore} from '@/features/alerts/alertsStore';
import {NotificationService} from '@/features/alerts/NotificationService';
import {useBibleStore} from '@/features/bible/bibleStore';
import {useEscruteStore} from '@/features/escrute/escruteStore';
import {useDiaryStore} from '@/features/diary/diaryStore';
import {useIntentionsStore} from '@/features/intentions/intentionsStore';
import {usePrayerLogStore} from '@/features/prayerlog/prayerLogStore';
import {isEaster} from '@/features/liturgy/helpers';

void SplashScreen.preventAutoHideAsync();

// A phone goes offline often; a failed query retries once and refetches on reconnect
const queryClient = new QueryClient({
  defaultOptions: {queries: {retry: 1, refetchOnReconnect: true}, mutations: {retry: 0}},
});

// Prayers already on screen were rendered from the previous texts
onTextsUpdated(() => void queryClient.invalidateQueries());

export default function RootLayout() {
  const [fontsLoaded] = useFonts({NotoSerif_400Regular, NotoSerif_400Regular_Italic, NotoSerif_600SemiBold, NotoSerif_600SemiBold_Italic});
  const settingsLoaded = useSettingsStore(state => state.isLoaded);
  const [textsReady, setTextsReady] = useState(false);

  useEffect(() => {
    // The downloaded texts (if any) must be in place before the first prayer is read
    void Promise.all([useSettingsStore.getState().load(), initTexts()]).finally(() => {
      setTextsReady(true);
      checkTextsAtStartup();
    });
    // Local data and the account load in the background; nothing waits for them to draw the first screen
    void useAlertsStore.getState().load();
    void useDiaryStore.getState().load();
    void useIntentionsStore.getState().load();
    void usePrayerLogStore.getState().load();
    void useAccountStore.getState().init();
    void useBibleStore.getState().load();
    void useEscruteStore.getState().load();
  }, []);

  const ready = fontsLoaded && settingsLoaded && textsReady;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  useAppResume(() => checkTextsIfDue());
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <ThemedShell/>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function ThemedShell() {
  const name = useResolvedThemeName();
  useKeepAwakeSetting();
  useTrackPrayers();
  useOpenNotifications();
  return (
    <>
      <StatusBar style={palettes[name].dark ? 'light' : 'dark'}/>
      <Stack screenOptions={{headerShown: false}}/>
      <ToastHost/>
      <WhatsNewModal/>
    </>
  );
}

/** Records every prayer page the user lands on, including the one the app opened on. */
function useTrackPrayers() {
  const pathname = usePathname();
  useEffect(() => {
    usePrayerLogStore.getState().visit(pathname);
  }, [pathname]);
}

/** Opens the prayer a reminder is about when it is tapped. */
function useOpenNotifications() {
  const router = useRouter();
  useEffect(
    () =>
      NotificationService.onOpened(async data => {
        const route = data?.route as string | null | undefined;
        if (route) return router.push(route as never);
        // The Angelus becomes the Regina Coeli in Easter
        if (data?.alert === 'angelus') {
          const easter = await isEasterToday().catch(() => false);
          router.push((easter ? '/popular-prayers/regina-coeli' : '/popular-prayers/angelus') as never);
        }
      }),
    [router],
  );
}

async function isEasterToday(): Promise<boolean> {
  const {breviariumService} = await import('@/features/prayers/breviariumService');
  return isEaster(await breviariumService.getLiturgyInformation(new Date()));
}
