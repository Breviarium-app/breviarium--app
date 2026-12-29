import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AppState, Modal, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import * as Haptics from 'expo-haptics';
import {useAudioPlayer} from 'expo-audio';
import {Ionicons} from '@expo/vector-icons';
import Svg, {Circle} from 'react-native-svg';
import {useT} from '@/i18n';
import {storage} from '@/lib/storage';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

const PRESETS = [5, 10, 15];
const STORAGE_KEY = 'meditation_timer_state';
const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface SavedState {
  running: boolean;
  paused: boolean;
  targetEndTime: number | null;
  pausedRemaining: number;
  totalSeconds: number;
}

const impact = (style: Haptics.ImpactFeedbackStyle) => Haptics.impactAsync(style).catch(() => undefined);

/** Silent-prayer timer of Laudes: presets or a custom time, survives leaving the app, rings a bell at the end. */
export function TimerMeditation() {
  const {t} = useT();
  const theme = useTheme();
  const bell = useAudioPlayer(require('../../../../assets/meditation-bell.mp3'));

  const [selectedMinutes, setSelectedMinutes] = useState(0);
  const [customMinutes, setCustomMinutes] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMinutes, setModalMinutes] = useState('');
  const [modalSeconds, setModalSeconds] = useState('');

  // The end is kept as a point in time, so the countdown stays right while the app is in the background
  const target = useRef<number | null>(null);
  const pausedRemaining = useRef<number | null>(null);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const completing = useRef(false);
  const latest = useRef({running, paused, total, remaining});
  latest.current = {running, paused, total, remaining};

  const save = useCallback(async () => {
    const state: SavedState = {
      running: latest.current.running,
      paused: latest.current.paused,
      targetEndTime: target.current,
      pausedRemaining: pausedRemaining.current ?? latest.current.remaining,
      totalSeconds: latest.current.total,
    };
    await storage.set(STORAGE_KEY, state);
  }, []);

  const updateFromTarget = () => {
    if (target.current === null) return 0;
    const left = Math.max(0, Math.ceil((target.current - Date.now()) / 1000));
    setRemaining(left);
    return left;
  };

  const clearTicker = () => {
    if (interval.current !== null) clearInterval(interval.current);
    interval.current = null;
  };

  const stop = async () => {
    clearTicker();
    setRunning(false);
    setPaused(false);
    setRemaining(0);
    target.current = null;
    pausedRemaining.current = null;
    await storage.remove(STORAGE_KEY);
    void impact(Haptics.ImpactFeedbackStyle.Light);
  };

  const complete = async () => {
    if (completing.current) return;
    completing.current = true;
    await stop();
    try {
      bell.seekTo(0);
      bell.play();
    } catch (error) {
      console.error('Error playing completion sound:', error);
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    completing.current = false;
  };

  const run = () => {
    clearTicker();
    interval.current = setInterval(() => {
      if (!latest.current.paused && updateFromTarget() <= 0) void complete();
    }, 250);
  };

  const start = async () => {
    if (selectedMinutes <= 0) return;
    const seconds = Math.round(selectedMinutes * 60);
    setTotal(seconds);
    setRemaining(seconds);
    setRunning(true);
    setPaused(false);
    target.current = Date.now() + seconds * 1000;
    pausedRemaining.current = null;
    latest.current = {running: true, paused: false, total: seconds, remaining: seconds};
    await save();
    run();
    void impact(Haptics.ImpactFeedbackStyle.Medium);
  };

  const pause = async () => {
    const left = updateFromTarget();
    setPaused(true);
    pausedRemaining.current = left;
    target.current = null;
    latest.current = {...latest.current, paused: true, remaining: left};
    await save();
    void impact(Haptics.ImpactFeedbackStyle.Light);
  };

  const resume = async () => {
    const left = pausedRemaining.current ?? latest.current.remaining;
    setPaused(false);
    target.current = Date.now() + left * 1000;
    pausedRemaining.current = null;
    latest.current = {...latest.current, paused: false};
    await save();
    void impact(Haptics.ImpactFeedbackStyle.Light);
  };

  // Restore a timer that was running when the app was left
  useEffect(() => {
    void (async () => {
      const state = await storage.get<SavedState>(STORAGE_KEY);
      if (!state?.running) return;
      setRunning(true);
      setPaused(state.paused);
      setTotal(state.totalSeconds);
      latest.current = {running: true, paused: state.paused, total: state.totalSeconds, remaining: state.pausedRemaining};
      if (!state.paused && state.targetEndTime) {
        target.current = state.targetEndTime;
        if (updateFromTarget() <= 0) await complete();
        else run();
      } else {
        setRemaining(state.pausedRemaining || 0);
        pausedRemaining.current = state.pausedRemaining || 0;
      }
    })();
    const subscription = AppState.addEventListener('change', async next => {
      if (next === 'active' && latest.current.running && !latest.current.paused) {
        if (updateFromTarget() <= 0) await complete();
      } else if (next !== 'active') {
        await save();
      }
    });
    return () => {
      subscription.remove();
      clearTicker();
      if (latest.current.running) void save();
    };
  }, []);

  const formatted = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  const progressOffset = CIRCUMFERENCE * (1 - (total ? remaining / total : 0));
  const mins = parseInt(modalMinutes, 10) || 0;
  const secs = parseInt(modalSeconds, 10) || 0;
  const totalCustom = useMemo(() => (mins === 0 && secs === 0 ? '0m' : secs === 0 ? `${mins}m` : `${mins}m ${secs}s`), [mins, secs]);
  const isCustom = customMinutes !== null;

  const openCustom = () => {
    setModalMinutes(customMinutes ? String(customMinutes) : '');
    setModalSeconds('');
    setModalOpen(true);
  };
  const addMinutes = (n: number) => setModalMinutes(String(Math.min(120, mins + n)));
  const confirmCustom = () => {
    const seconds = mins * 60 + secs;
    if (seconds <= 0) return;
    setSelectedMinutes(seconds / 60);
    setCustomMinutes(Math.floor(seconds / 60));
    setModalOpen(false);
  };

  const chip = (label: string, active: boolean, onPress: () => void, key?: string, icon: 'time-outline' | 'add-circle-outline' = 'time-outline') => (
    <Pressable
      key={key ?? label}
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.preset, active ? {backgroundColor: theme.primary, borderColor: theme.primary} : {borderColor: theme.border}]}>
      <Ionicons name={icon} size={16} color={active ? '#fff' : theme.text}/>
      <Text style={{color: active ? '#fff' : theme.text, fontFamily: fonts.regular}}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.wrap}>
      {!running ? (
        <View style={{gap: 12, alignItems: 'center'}}>
          <View style={styles.presets}>
            {PRESETS.map(preset => chip(`${preset}m`, selectedMinutes === preset && !isCustom, () => { setSelectedMinutes(preset); setCustomMinutes(null); }))}
            {chip(isCustom ? `${customMinutes}m` : t('custom'), isCustom, openCustom, 'custom', 'add-circle-outline')}
          </View>
          <Pressable
            accessibilityRole="button"
            disabled={selectedMinutes <= 0}
            onPress={start}
            style={[styles.start, {backgroundColor: theme.primary, opacity: selectedMinutes > 0 ? 1 : 0.4}]}>
            <Ionicons name="play-circle-outline" size={22} color="#fff"/>
            <Text style={styles.startText}>{t('startTimer')}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{gap: 16, alignItems: 'center'}}>
          <View style={styles.circle}>
            <Svg width={180} height={180} viewBox="0 0 120 120" style={{transform: [{rotate: '-90deg'}]}}>
              <Circle cx={60} cy={60} r={RADIUS} stroke={theme.border} strokeWidth={6} fill="none"/>
              <Circle cx={60} cy={60} r={RADIUS} stroke={theme.primary} strokeWidth={6} strokeLinecap="round" fill="none" strokeDasharray={CIRCUMFERENCE} strokeDashoffset={progressOffset}/>
            </Svg>
            <View style={styles.timerText}>
              <Text style={[styles.time, {color: theme.text}]}>{formatted}</Text>
              <Text style={[styles.timerLabel, {color: theme.text}]}>{paused ? t('paused') : t('remaining')}</Text>
            </View>
          </View>
          <View style={styles.presets}>
            <Pressable accessibilityRole="button" onPress={paused ? resume : pause} style={[styles.start, {backgroundColor: paused ? '#2dd36f' : '#ffc409'}]}>
              <Ionicons name={paused ? 'play-circle-outline' : 'pause-circle-outline'} size={22} color="#000"/>
              <Text style={[styles.startText, {color: '#000'}]}>{paused ? t('resume') : t('pause')}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={stop} style={[styles.start, {borderColor: '#eb445a', borderWidth: 1.5}]}>
              <Ionicons name="stop-circle-outline" size={22} color="#eb445a"/>
              <Text style={[styles.startText, {color: '#eb445a'}]}>{t('stop')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.overlay}>
          <Pressable accessibilityLabel={t('close')} style={StyleSheet.absoluteFill} onPress={() => setModalOpen(false)}/>
          <View style={[styles.card, {backgroundColor: theme.background, borderColor: theme.border}]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, {color: theme.text}]}>{t('customTime')}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={() => setModalOpen(false)}>
                <Ionicons name="close-outline" size={24} color={theme.text}/>
              </Pressable>
            </View>
            <Text style={{color: theme.primary, fontFamily: fonts.bold}}>{t('selectCustomDuration')}</Text>
            <View style={styles.pickers}>
              <NumberField label={t('minutes')} value={modalMinutes} max={120} onChange={setModalMinutes}/>
              <Text style={{color: theme.text, fontSize: 28}}>:</Text>
              <NumberField label={t('seconds')} value={modalSeconds} max={59} onChange={setModalSeconds}/>
            </View>
            <View style={styles.presets}>
              {[1, 5, 10].map(n => (
                <Pressable key={n} accessibilityRole="button" onPress={() => addMinutes(n)} style={[styles.preset, {borderColor: theme.border}]}>
                  <Ionicons name="add-outline" size={16} color={theme.text}/>
                  <Text style={{color: theme.text, fontFamily: fonts.regular}}>{n}m</Text>
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" onPress={() => { setModalMinutes(''); setModalSeconds(''); }} style={[styles.preset, {borderColor: '#eb445a'}]}>
                <Ionicons name="refresh-outline" size={16} color="#eb445a"/>
                <Text style={{color: '#eb445a', fontFamily: fonts.regular}}>{t('reset')}</Text>
              </Pressable>
            </View>
            <Text style={{color: theme.primary, fontFamily: fonts.regular}}>{t('totalTime')}: <Text style={{fontFamily: fonts.bold}}>{totalCustom}</Text></Text>
            <Pressable accessibilityRole="button" disabled={mins + secs <= 0} onPress={confirmCustom} style={[styles.start, {backgroundColor: theme.primary, opacity: mins + secs > 0 ? 1 : 0.4}]}>
              <Ionicons name="checkmark-circle-outline" size={22} color="#fff"/>
              <Text style={styles.startText}>{t('confirm')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function NumberField({label, value, max, onChange}: {label: string; value: string; max: number; onChange: (value: string) => void}) {
  const theme = useTheme();
  return (
    <View style={{alignItems: 'center', gap: 4}}>
      <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 13}}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={theme.tabIcon}
        value={value}
        onChangeText={text => {
          const digits = text.replace(/\D/g, '');
          onChange(digits === '' ? '' : String(Math.min(max, parseInt(digits, 10))));
        }}
        style={[styles.input, {color: theme.text, backgroundColor: theme.card}]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', paddingVertical: 12},
  presets: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8},
  preset: {flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8},
  start: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 26, paddingHorizontal: 22, paddingVertical: 12},
  startText: {color: '#fff', fontFamily: fonts.bold, fontSize: 16},
  circle: {width: 180, height: 180, alignItems: 'center', justifyContent: 'center'},
  timerText: {position: 'absolute', alignItems: 'center'},
  time: {fontFamily: fonts.bold, fontSize: 36},
  timerLabel: {fontFamily: fonts.regular, fontSize: 13, opacity: 0.6},
  overlay: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)'},
  card: {width: '100%', maxWidth: 420, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 14},
  cardHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  cardTitle: {fontFamily: fonts.bold, fontSize: 18},
  pickers: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12},
  input: {width: 90, textAlign: 'center', fontSize: 26, fontFamily: fonts.bold, borderRadius: 12, paddingVertical: 8},
});
