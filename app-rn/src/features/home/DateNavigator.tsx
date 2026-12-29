import {useState} from 'react';
import {Modal, Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {CalendarModal} from '@/components/CalendarModal';
import {Ionicons} from '@expo/vector-icons';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming} from 'react-native-reanimated';
import {parseIsoDate, toIsoDate, useDateStore} from '@/features/date/dateStore';
import {buildLocalDate, getHexLiturgicalColor, rankTranslate} from '@/features/liturgy/helpers';
import {useLiturgyInfo} from '@/features/prayers/queries';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 400;
const SLIDE_OFFSET = 80;

/** Day selector of Home: arrows, swipe between days and a calendar. Shows the celebration and its liturgical color. */
export function DateNavigator() {
  const theme = useTheme();
  const {t} = useT();
  const date = useDateStore(state => state.date);
  const setDate = useDateStore(state => state.setDate);
  const {data: info} = useLiturgyInfo(date);
  const [open, setOpen] = useState(false);
  const x = useSharedValue(0);

  const change = (days: number) => {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    setDate(next);
    hapticLight();
  };

  // Current day slides out, the new one comes in from the opposite side
  const slide = (days: number) => {
    x.value = withTiming(days > 0 ? -SLIDE_OFFSET : SLIDE_OFFSET, {duration: 140}, finished => {
      if (!finished) return;
      runOnJS(change)(days);
      x.value = days > 0 ? SLIDE_OFFSET : -SLIDE_OFFSET;
      x.value = withSpring(0, {damping: 22, stiffness: 220});
    });
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onUpdate(event => {
      x.value = event.translationX * 0.6;
    })
    .onEnd(event => {
      const committed = Math.abs(event.translationX) > SWIPE_DISTANCE || Math.abs(event.velocityX) > SWIPE_VELOCITY;
      if (!committed) {
        x.value = withSpring(0);
        return;
      }
      const days = event.translationX < 0 ? 1 : -1;
      x.value = days > 0 ? SLIDE_OFFSET : -SLIDE_OFFSET;
      runOnJS(change)(days);
      x.value = withSpring(0, {damping: 22, stiffness: 220});
    });

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{translateX: x.value}],
    opacity: 1 - Math.min(Math.abs(x.value) / 200, 0.5),
  }));

  const color = getHexLiturgicalColor(info?.color);
  const rank = info?.rank ? rankTranslate(info.rank) : undefined;

  return (
    <View style={[styles.card, {backgroundColor: theme.card}]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Día anterior" hitSlop={8} onPress={() => slide(-1)} style={styles.arrow}>
        <Ionicons name="chevron-back-outline" size={22} color={theme.primary}/>
      </Pressable>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.content, contentStyle]}>
          <Pressable accessibilityRole="button" onPress={() => { hapticLight(); setOpen(true); }} style={styles.center}>
            <Text style={[styles.date, {color: theme.primary}]}>{buildLocalDate(date)}</Text>
            <Text style={[styles.celebration, {color: theme.text}]}>{info?.celebration ?? ' '}</Text>
            {!!rank && (
              <View style={styles.rankRow}>
                <View style={[styles.dot, {backgroundColor: color}]}/>
                <Text style={[styles.rank, {color: theme.text}]}>{rank}</Text>
              </View>
            )}
          </Pressable>
        </Animated.View>
      </GestureDetector>
      <Pressable accessibilityRole="button" accessibilityLabel="Día siguiente" hitSlop={8} onPress={() => slide(1)} style={styles.arrow}>
        <Ionicons name="chevron-forward-outline" size={22} color={theme.primary}/>
      </Pressable>

      <CalendarModal
        visible={open}
        value={date}
        onClose={() => setOpen(false)}
        onPick={picked => {
          setDate(picked);
          setOpen(false);
        }}
        actionLabel={t('today')}
        onAction={() => {
          setDate(new Date());
          setOpen(false);
        }}
        closeLabel={t('close')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingVertical: 8, overflow: 'hidden'},
  arrow: {padding: 12},
  content: {flex: 1},
  center: {alignItems: 'center', paddingVertical: 4, gap: 2},
  date: {fontFamily: fonts.regular, fontSize: 13},
  celebration: {fontFamily: fonts.bold, fontSize: 17, textAlign: 'center'},
  rankRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  rank: {fontFamily: fonts.regular, fontSize: 13, opacity: 0.8},
  dot: {width: 10, height: 10, borderRadius: 5},
});
