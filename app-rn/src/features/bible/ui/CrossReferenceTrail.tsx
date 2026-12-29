import {NATIVE_TABS, nativeTabsClearance} from '@/components/tabbar/nativeTabs';
import {GlassSurface} from '@/components/GlassSurface';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeInDown, FadeOutDown} from 'react-native-reanimated';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTabbarStore} from '@/components/tabbar/tabbarStore';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {trailActive, useBibleTrailStore} from '../bibleTrailStore';

/** The path followed through cross references, floating over the reader; tapping a step goes back (or forward) to it. */
export function CrossReferenceTrail({onSelect}: {onSelect: (position: number) => void}) {
  const {t} = useT();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tabbarVisible = useTabbarStore(state => state.visible);
  const {entries, index, collapsed, setCollapsed, clear} = useBibleTrailStore();
  const active = useBibleTrailStore(trailActive);
  if (!active) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(150)}
      accessibilityLabel={t('bible.trail_title')}
      style={[styles.trail, {borderColor: theme.border, bottom: NATIVE_TABS ? nativeTabsClearance(insets.bottom, !tabbarVisible).panels : insets.bottom + (tabbarVisible ? 92 : 16)}]}>
      <GlassSurface pointerEvents="none" style={styles.glass} fallbackColor={theme.background}/>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{expanded: !collapsed}}
          onPress={() => { hapticLight(); setCollapsed(!collapsed); }}
          style={styles.toggle}>
          <Ionicons name="git-branch-outline" size={18} color={theme.primary}/>
          <Text style={[styles.title, {color: theme.text}]}>{t('bible.trail_title')}</Text>
          <Text style={[styles.count, {backgroundColor: theme.primary}]}>{entries.length}</Text>
          <Ionicons name={collapsed ? 'chevron-up' : 'chevron-down'} size={16} color={theme.tabIcon}/>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('bible.trail_close')} hitSlop={8} onPress={() => { hapticLight(); clear(); }}>
          <Ionicons name="close-outline" size={22} color={theme.text}/>
        </Pressable>
      </View>
      {collapsed ? null : (
        <ScrollView style={{maxHeight: 190}}>
          {entries.map((entry, position) => (
            <Pressable
              key={position}
              accessibilityRole="button"
              accessibilityState={{selected: position === index}}
              onPress={() => { hapticLight(); onSelect(position); }}
              style={[styles.step, {paddingLeft: 12 + Math.min(position, 5) * 9}, position === index && {backgroundColor: theme.card}, position > index && {opacity: 0.55}]}>
              <Text style={[styles.label, {color: position === index ? theme.primary : theme.text}]}>{entry.label}</Text>
              {entry.quote ? <Text numberOfLines={2} style={[styles.quote, {color: theme.text}]}>{entry.quote}</Text> : null}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glass: {...StyleSheet.absoluteFill, borderRadius: 18},
  trail: {position: 'absolute', zIndex: 10, left: 12, right: 12, maxWidth: 520, alignSelf: 'center', borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', elevation: 6, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: {width: 0, height: 4}},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10},
  toggle: {flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1},
  title: {fontFamily: fonts.bold, fontSize: 14},
  count: {color: '#fff', fontFamily: fonts.bold, fontSize: 11, minWidth: 20, textAlign: 'center', borderRadius: 10, overflow: 'hidden', paddingHorizontal: 5, paddingVertical: 1},
  step: {paddingRight: 12, paddingVertical: 8, gap: 2},
  label: {fontFamily: fonts.bold, fontSize: 13.5},
  quote: {fontFamily: fonts.italic, fontSize: 12.5, opacity: 0.75},
});
