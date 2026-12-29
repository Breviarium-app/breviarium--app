import {GlassSurface, HAS_GLASS} from '@/components/GlassSurface';
import {NATIVE_TABS, nativeTabsClearance} from '@/components/tabbar/nativeTabs';
import {Select} from '@/components/Select';
import {useEffect, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import Slider from '@react-native-community/slider';
import Animated, {useAnimatedStyle, withTiming} from 'react-native-reanimated';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTabbarStore} from '@/components/tabbar/tabbarStore';
import {useT} from '@/i18n';
import {useSettings, useSettingsStore} from '@/features/settings/settingsStore';
import {hapticLight} from '@/lib/haptics';
import {TextToSpeechService, type TtsVoice} from '@/lib/tts';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {RATE_STEPS, useReader} from './ReaderContext';
import {useReaderStore} from './readerStore';

/** Floating buttons of a prayer page: text to speech (button or player), its settings, and auto-scroll. */
export function ReaderOverlay({speech: withSpeech = true}: {/** False on pages whose text is not read aloud (the Bible) */ speech?: boolean}) {
  const {t} = useT();
  const theme = useTheme();
  const reader = useReader();
  const insets = useSafeAreaInsets();
  const tabbarVisible = useTabbarStore(state => state.visible);
  const settings = useSettings();
  const {speech, index, total, section, autoScrolling} = useReaderStore();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isActive = speech !== 'idle';
  const isShown = withSpeech && TextToSpeechService.isSupported() && settings.showTextToSpeech;
  useEffect(() => {
    if (!isActive) setSettingsOpen(false);
  }, [isActive]);

  // The system bar collapses into a small circle at the left of the bottom line: the controls come down to that
  // line and keep clear of it. The flat bar of the other platforms slides away with the scroll instead.
  const native = nativeTabsClearance(insets.bottom, !tabbarVisible);
  const lift = useAnimatedStyle(() => {
    if (NATIVE_TABS) {
      const timing = {duration: 260};
      return {bottom: withTiming(native.controls, timing), left: withTiming(native.collapsed ? COLLAPSED_TAB_WIDTH : 12, timing)};
    }
    return {transform: [{translateY: withTiming(tabbarVisible ? 0 : 76, {duration: 220})}]};
  }, [tabbarVisible, native.controls, native.collapsed]);
  if (!reader) return null;

  // Glass has no fill of its own: the controls take the accent colour instead of white-on-accent
  const fg = HAS_GLASS ? theme.primary : '#fff';
  const progress = total ? (index + 1) / total : 0;
  const fab = (icon: keyof typeof Ionicons.glyphMap, label: string, onPress: () => void) => (
    <GlassSurface interactive style={styles.fab} fallbackColor={theme.primary}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { hapticLight(); onPress(); }} style={styles.fabPress}>
        <Ionicons name={icon} size={22} color={fg}/>
      </Pressable>
    </GlassSurface>
  );

  return (
    <Animated.View pointerEvents="box-none" style={[styles.host, NATIVE_TABS ? null : {bottom: insets.bottom + 96}, lift]}>
      {/* While reading, the settings button takes the auto-scroll button's place */}
      {isShown && !isActive && settings.ttsFloatingButton ? fab('headset-outline', t('tts.start'), reader.speech.toggle) : null}
      {isActive ? (
        <GlassSurface accessibilityRole="toolbar" accessibilityLabel={t('tts.player')} style={styles.player} fallbackColor={theme.primary}>
          <PlayerButton color={fg} icon="play-skip-back" label={t('tts.previous')} onPress={() => reader.speech.skip(-1)}/>
          <PlayerButton
            color={fg}
            main
            icon={speech === 'playing' ? 'pause' : 'play'}
            label={t(speech === 'playing' ? 'tts.pause' : 'tts.resume')}
            onPress={reader.speech.toggle}
          />
          <PlayerButton color={fg} icon="play-skip-forward" label={t('tts.next')} onPress={() => reader.speech.skip(1)}/>
          <Text numberOfLines={1} style={[styles.section, {color: fg}, speech === 'paused' && {opacity: 0.6}]}>{section}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('tts.speed')} onPress={() => { hapticLight(); reader.speech.cycleRate(); }}>
            <Text style={[styles.rate, {color: fg}]}>{`${Number(settings.ttsRate.toFixed(1))}×`}</Text>
          </Pressable>
          <PlayerButton color={fg} icon="close" label={t('tts.stop')} onPress={reader.speech.stop}/>
          <View style={[styles.progress, {width: `${progress * 100}%`, backgroundColor: fg}]}/>
        </GlassSurface>
      ) : null}
      {isActive ? fab('settings-outline', t('tts.settings'), () => setSettingsOpen(true)) : null}
      {!isActive && settings.showAutoScroll ? fab(autoScrolling ? 'pause-outline' : 'arrow-down-outline', autoScrolling ? t('tts.pause') : 'Auto scroll', reader.autoScroll.toggle) : null}
      <SpeechSettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)}/>
    </Animated.View>
  );
}

function PlayerButton({icon, label, onPress, main, color}: {icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; main?: boolean; color: string}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => { hapticLight(); onPress(); }} style={[styles.playerButton, main && styles.main]}>
      <Ionicons name={icon} size={main ? 22 : 18} color={color}/>
    </Pressable>
  );
}

/** Rate, pitch and voice while reading: saved straight away, and the sentence being read restarts with them. */
function SpeechSettingsSheet({visible, onClose}: {visible: boolean; onClose: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const {ttsRate, ttsPitch, ttsVoice} = useSettings();
  const update = useSettingsStore(state => state.update);
  const [voices, setVoices] = useState<TtsVoice[]>([]);
  useEffect(() => {
    if (visible) void TextToSpeechService.getSpanishVoices().then(setVoices);
  }, [visible]);
  const isCurrent = (rate: number) => Math.abs(ttsRate - rate) < 0.01;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t('close')} style={styles.backdrop} onPress={onClose}/>
      <View style={[styles.sheet, {backgroundColor: theme.background, borderColor: theme.border}]}>
        <Text style={[styles.rowLabel, {color: theme.text}]}>{t('settings.tts_rate')}</Text>
        <View accessibilityRole="radiogroup" style={styles.chips}>
          {RATE_STEPS.map(rate => (
            <Pressable
              key={rate}
              accessibilityRole="radio"
              accessibilityState={{checked: isCurrent(rate)}}
              onPress={() => { if (!isCurrent(rate)) { hapticLight(); update({ttsRate: rate}); } }}
              style={[styles.chip, {borderColor: theme.border}, isCurrent(rate) && {backgroundColor: theme.primary, borderColor: theme.primary}]}>
              <Text style={{color: isCurrent(rate) ? '#fff' : theme.text, fontFamily: fonts.regular}}>{rate}×</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.rowLabel, {color: theme.text}]}>{t('settings.tts_pitch')} · {ttsPitch.toFixed(1)}</Text>
        {/* Saved on release only: every change restarts the sentence being read */}
        <Slider
          accessibilityLabel={t('settings.tts_pitch')}
          minimumValue={0.5}
          maximumValue={2}
          step={0.1}
          value={ttsPitch}
          minimumTrackTintColor={theme.primary}
          thumbTintColor={theme.primary}
          onSlidingComplete={value => update({ttsPitch: Number(value.toFixed(1))})}
        />
        <Text style={[styles.rowLabel, {color: theme.text}]}>{t('settings.tts_voice')}</Text>
        <Select
          label={t('settings.tts_voice')}
          value={ttsVoice}
          options={[{value: '', label: t('settings.tts_voice_default')}, ...voices]}
          onChange={value => update({ttsVoice: value})}
        />
        <Text style={[styles.hint, {color: theme.text}]}>{t('tts.voice_hint')}</Text>
      </View>
    </Modal>
  );
}

// Width the collapsed Liquid Glass tab bar takes on the left of the bottom line
const COLLAPSED_TAB_WIDTH = 76;

const styles = StyleSheet.create({
  fabPress: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  host: {position: 'absolute', zIndex: 10, left: 12, right: 12, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10},
  fab: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: {width: 0, height: 3}, elevation: 5},
  player: {flex: 1, maxWidth: 440, flexDirection: 'row', alignItems: 'center', gap: 6, height: 48, borderRadius: 24, paddingHorizontal: 10, overflow: 'hidden', elevation: 5},
  playerButton: {width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center'},
  main: {backgroundColor: 'rgba(255,255,255,0.22)'},
  section: {flex: 1, color: '#fff', fontFamily: fonts.regular, fontSize: 12.5, paddingHorizontal: 4},
  rate: {color: '#fff', fontFamily: fonts.bold, fontSize: 13, paddingHorizontal: 4},
  progress: {position: 'absolute', left: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.8)'},
  backdrop: {...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.3)'},
  sheet: {position: 'absolute', left: 16, right: 16, bottom: 150, maxWidth: 420, alignSelf: 'center', borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10},
  rowLabel: {fontFamily: fonts.bold, fontSize: 14},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1.5},
  voice: {flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8},
  hint: {fontFamily: fonts.regular, fontSize: 12, opacity: 0.6},
});
