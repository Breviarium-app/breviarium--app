import {useEffect, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {Ionicons} from '@expo/vector-icons';
import {Hint} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {showToast} from '@/lib/toast';
import {checkTextsNow, useTextsStore} from '@/features/texts/runtime';
import {manualCheckWaitMs} from '@/features/texts/config';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

let busy = false;

/** Version of the liturgy texts, with a button to look for newer ones (only when OTA is enabled). */
export function TextsUpdateRow() {
  const {t} = useT();
  const theme = useTheme();
  const {version, source, checking, lastCheckAt} = useTextsStore();
  // The CDN is queried by every check (also the automatic ones), so the button rests for a few minutes after any of them
  const [now, setNow] = useState(Date.now());
  const waiting = manualCheckWaitMs(lastCheckAt, now) > 0;
  const turn = useSharedValue(0);
  const spin = useAnimatedStyle(() => ({transform: [{rotate: `${turn.value * 360}deg`}]}));

  useEffect(() => {
    const wait = manualCheckWaitMs(lastCheckAt, Date.now());
    setNow(Date.now());
    if (wait <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), wait + 50);
    return () => clearTimeout(timer);
  }, [lastCheckAt]);

  const check = async () => {
    // Taps are ignored while a check is running; within the wait after a check there is nothing new to fetch
    if (busy || checking) return;
    turn.value = withTiming(Math.ceil(turn.value) + 1, {duration: 600});
    hapticLight();
    if (waiting) return showToast(t('texts.up_to_date_toast'));
    busy = true;
    const result = await checkTextsNow().finally(() => { busy = false; });
    showToast({
      updated: t('texts.updated_toast'),
      'up-to-date': t('texts.up_to_date_toast'),
      incompatible: t('texts.needs_app_update'),
      failed: t('texts.failed'),
    }[result.status]);
  };

  const sourceLabel = t(source === 'downloaded' ? 'texts.source_downloaded' : 'texts.source_bundled');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${t('texts.title')}: ${t('texts.check')}`} onPress={check} style={styles.row}>
      <View style={styles.text}>
        <Text style={[styles.label, {color: theme.text}]}>{t('texts.title')}</Text>
        <Hint>{`${t('texts.hint')} ${sourceLabel}.`}</Hint>
      </View>
      <Text style={[styles.value, {color: theme.primary}]}>{checking ? t('texts.checking') : t('texts.version', {version})}</Text>
      <Animated.View style={spin}><Ionicons name="refresh-outline" size={20} color={theme.primary}/></Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13},
  text: {flex: 1, gap: 2},
  label: {fontFamily: fonts.regular, fontSize: 16},
  value: {fontFamily: fonts.regular, fontSize: 14},
});
