import {useEffect, useRef, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useReader} from './ReaderContext';
import {activeIndex, MIN_ENTRIES, nextHidden, READING_LINE_RATIO} from './toc';

/**
 * A slim rail of ticks (one per section of the prayer) floating on the right edge. It widens into the
 * section names on tap, and the tick of the section being read is lit. The sections are the page's own
 * titles, so every hour gets one without describing it twice.
 */
export function PrayerToc() {
  const {t} = useT();
  const theme = useTheme();
  const reader = useReader();
  const [entries, setEntries] = useState<{id: string; label: string; y: number}[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  // Out of the way once you scroll down, and it stays away until you scroll up (or are back at the top)
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  const openRef = useRef(open);
  openRef.current = open;
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;
  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  useEffect(() => {
    if (!reader) return;
    let cancelled = false;
    // Positions are known once the page has been laid out
    const timer = setTimeout(() => reader.headings().then(found => { if (!cancelled) setEntries(found); }), 80);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reader?.headingsVersion]);

  useEffect(() => {
    if (!reader) return;
    const locate = (y: number) =>
      setActive(activeIndex(entriesRef.current.map(entry => entry.y - y), (reader.viewportHeight.current ?? 0) * READING_LINE_RATIO));
    locate(reader.scrollY.current ?? 0);
    return reader.onScrolled(y => {
      locate(y);
      const next = !openRef.current && nextHidden(y - last.current, hiddenRef.current, y);
      last.current = y;
      if (next !== hiddenRef.current) setHidden(next);
    });
  }, [reader, entries]);

  // On the web the rail opens while the pointer is over it, a beat of grace on the way out so it doesn't flicker
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hover = Platform.OS === 'web' ? {
    onPointerEnter: () => { clearTimeout(leaveTimer.current); setOpen(true); },
    onPointerLeave: () => { leaveTimer.current = setTimeout(() => setOpen(false), 200); },
  } : null;

  // The card behind the names grows out of the rail from its right edge while it fades in
  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withTiming(open ? 1 : 0, {duration: open ? 220 : 160}); }, [open, progress]);
  const panelStyle = useAnimatedStyle(() => ({opacity: progress.value, transform: [{translateX: (1 - progress.value) * 24}, {scaleX: 0.7 + progress.value * 0.3}]}));
  const style = useAnimatedStyle(() => ({opacity: withTiming(hidden ? 0 : 1, {duration: 180}), transform: [{translateX: withTiming(hidden ? 24 : 0, {duration: 180})}]}), [hidden]);
  if (!reader || entries.length < MIN_ENTRIES) return null;

  const go = (y: number) => {
    hapticLight();
    reader.scrollToY(y - 70);
    setOpen(false);
  };

  return (
    <>
      {open ? <Pressable accessibilityLabel={t('close')} style={StyleSheet.absoluteFill} onPress={() => setOpen(false)}/> : null}
      <Animated.View pointerEvents={hidden ? 'none' : 'box-none'} accessibilityLabel={t('toc.title')} style={[styles.rail, style]} {...hover}>
        {/* Buttons can't nest on the web, so the rail is a plain view with one opener on top while collapsed */}
        <View style={styles.list}>
          <Animated.View pointerEvents="none" style={[styles.panel, panelStyle, {backgroundColor: theme.card, borderColor: theme.border}]}/>
          {entries.map((entry, index) => {
            const content = (
              <>
                {open ? <Text numberOfLines={1} style={[styles.label, {color: index === active ? theme.primary : theme.text}]}>{entry.label}</Text> : null}
                <View style={[styles.tick, {backgroundColor: index === active ? theme.primary : theme.tabIcon, width: index === active ? 18 : 12, opacity: index === active ? 1 : 0.5}]}/>
              </>
            );
            return open ? (
              <Pressable key={entry.id} accessibilityRole="button" accessibilityState={{selected: index === active}} onPress={() => go(entry.y)} style={styles.row}>
                {content}
              </Pressable>
            ) : (
              <View key={entry.id} style={styles.row}>{content}</View>
            );
          })}
          {!open ? (
            // While collapsed the ticks are too small to hit on purpose: the first tap only opens the rail
            <Pressable accessibilityRole="button" accessibilityLabel={t('toc.title')} onPress={() => { hapticLight(); setOpen(true); }} style={StyleSheet.absoluteFill}/>
          ) : null}
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  rail: {position: 'absolute', zIndex: 10, right: 4, top: 120, bottom: 220, justifyContent: 'center', alignItems: 'flex-end'},
  list: {borderRadius: 14, paddingVertical: 6, paddingHorizontal: 8, alignItems: 'flex-end'},
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingVertical: 5},
  panel: {...StyleSheet.absoluteFill, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth},
  label: {fontFamily: fonts.regular, fontSize: 13.5, maxWidth: 200},
  tick: {height: 3, borderRadius: 2},
});
