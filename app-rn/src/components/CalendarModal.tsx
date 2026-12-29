import {useEffect, useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming} from 'react-native-reanimated';
import {BottomSheet} from '@/components/BottomSheet';
import {hapticLight} from '@/lib/haptics';
import {fonts, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

interface Props {
  visible: boolean;
  value: Date;
  /** Accessible label of the close button */
  closeLabel: string;
  /** Pill on the right, e.g. "Hoy"; `onAction` runs when it is pressed */
  actionLabel: string;
  onAction: () => void;
  locale?: string;
  onClose: () => void;
  onPick: (date: Date) => void;
}

const MIN_YEAR = 1990;
const MAX_YEAR = 2100;
const CELL = 44;

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Month grid starting on Monday, with `null` for the blanks before the 1st. */
function monthCells(year: number, month: number): (number | null)[] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({length: days}, (_, i) => i + 1)];
}

/** Themed day picker, the same on iOS, Android and web: month grid with today and the selected day marked. */
export function CalendarModal({visible, value, closeLabel, actionLabel, onAction, locale = 'es-ES', onClose, onPick}: Props) {
  const theme = useTheme();
  const [shown, setShown] = useState({year: value.getFullYear(), month: value.getMonth()});
  useEffect(() => {
    if (visible) setShown({year: value.getFullYear(), month: value.getMonth()});
  }, [visible, value]);

  const today = new Date();
  const title = useMemo(() => capitalize(new Intl.DateTimeFormat(locale, {month: 'long', year: 'numeric'}).format(new Date(shown.year, shown.month, 1))), [locale, shown]);
  // 2024-01-01 was a Monday
  const weekdays = useMemo(() => Array.from({length: 7}, (_, i) => capitalize(new Intl.DateTimeFormat(locale, {weekday: 'narrow'}).format(new Date(2024, 0, 1 + i)))), [locale]);
  const cells = useMemo(() => monthCells(shown.year, shown.month), [shown]);

  const step = (delta: number) => {
    hapticLight();
    const next = new Date(shown.year, shown.month + delta, 1);
    if (next.getFullYear() < MIN_YEAR || next.getFullYear() > MAX_YEAR) return;
    setShown({year: next.getFullYear(), month: next.getMonth()});
  };

  // The month follows the finger while dragging; past the threshold it slides out and the next one slides in
  const travel = useSharedValue(0);
  const slide = useAnimatedStyle(() => ({transform: [{translateX: travel.value}], opacity: 1 - Math.min(Math.abs(travel.value) / 400, 0.5)}));
  const swipe = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onUpdate(event => { travel.value = event.translationX; })
    .onEnd(event => {
      const commit = Math.abs(event.translationX) > 70 || Math.abs(event.velocityX) > 600;
      if (!commit) {
        travel.value = withSpring(0, {damping: 30, stiffness: 300});
        return;
      }
      const dir = event.translationX < 0 ? 1 : -1;
      travel.value = withTiming(-dir * 160, {duration: 110}, () => {
        runOnJS(step)(dir);
        travel.value = dir * 160;
        travel.value = withTiming(0, {duration: 160});
      });
    });

  const arrow = (delta: number, icon: 'chevron-back' | 'chevron-forward', label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={() => step(delta)} style={[styles.arrow, {backgroundColor: withAlpha(theme.text, 0.06)}]}>
      <Ionicons name={icon} size={20} color={theme.text}/>
    </Pressable>
  );

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      header={(
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} hitSlop={12} onPress={onClose}>
            <Ionicons name="close" size={26} color={theme.text}/>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onAction} style={[styles.pill, {backgroundColor: withAlpha(theme.primary, 0.12)}]}>
            <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{actionLabel}</Text>
          </Pressable>
        </View>
      )}>
      <GestureDetector gesture={swipe}>
      <View style={styles.body}>
        <Animated.View style={slide}>
        <View style={styles.month}>
          {arrow(-1, 'chevron-back', '‹')}
          <Text accessibilityRole="header" style={[styles.title, {color: theme.text}]}>{title}</Text>
          {arrow(1, 'chevron-forward', '›')}
        </View>
        <View style={styles.row}>
          {weekdays.map((day, i) => (
            <Text key={i} style={[styles.weekday, {color: withAlpha(theme.text, 0.5)}]}>{day}</Text>
          ))}
        </View>
        <View style={styles.grid}>
          {cells.map((day, i) => {
            if (day === null) return <View key={`b${i}`} style={styles.cell}/>;
            const date = new Date(shown.year, shown.month, day);
            const selected = sameDay(date, value);
            const isToday = sameDay(date, today);
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{selected}}
                accessibilityLabel={new Intl.DateTimeFormat(locale, {dateStyle: 'full'}).format(date)}
                onPress={() => { hapticLight(); onPick(date); }}
                style={styles.cell}>
                <View style={[styles.day, selected && {backgroundColor: theme.primary}, !selected && isToday && {borderColor: theme.primary, borderWidth: 1.5}]}>
                  <Text style={{color: selected ? '#fff' : isToday ? theme.primary : theme.text, fontFamily: selected || isToday ? fonts.bold : fonts.regular, fontSize: 17}}>{day}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        </Animated.View>
      </View>
      </GestureDetector>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bar: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14},
  pill: {borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6},
  body: {paddingHorizontal: 12, paddingBottom: 36, width: '100%', maxWidth: 420, alignSelf: 'center'},
  month: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, marginBottom: 12},
  title: {fontFamily: fonts.bold, fontSize: 20},
  arrow: {width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center'},
  row: {flexDirection: 'row'},
  weekday: {width: `${100 / 7}%`, textAlign: 'center', fontFamily: fonts.bold, fontSize: 13, paddingVertical: 6},
  grid: {flexDirection: 'row', flexWrap: 'wrap'},
  cell: {width: `${100 / 7}%`, height: CELL + 4, alignItems: 'center', justifyContent: 'center'},
  day: {width: CELL, height: CELL, borderRadius: CELL / 2, alignItems: 'center', justifyContent: 'center'},
});
