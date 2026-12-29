import {Ionicons} from '@expo/vector-icons';
import {BlurView} from 'expo-blur';
import {TabList, TabSlot, TabTrigger, Tabs} from 'expo-router/ui';
import {useEffect, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {Easing, useAnimatedStyle, withSpring, withTiming} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useTabbarStore} from './tabbarStore';

type Icon = keyof typeof Ionicons.glyphMap;

const TABS: {name: string; href: string; label: string; icon: Icon; active: Icon}[] = [
  {name: '(home)', href: '/home', label: 'home', icon: 'bonfire-outline', active: 'bonfire'},
  {name: '(intentions)', href: '/prayer-intentions', label: 'prayer_intentions', icon: 'list-outline', active: 'list'},
  {name: '(diary)', href: '/diary', label: 'diary.tab', icon: 'journal-outline', active: 'journal'},
  {name: '(settings)', href: '/settings', label: 'settings.title', icon: 'settings-outline', active: 'settings'},
];

/**
 * Floating pill tab bar for everything that is not the iOS 26 Liquid Glass bar (Android, older iOS, web):
 * blurred rounded bar with a tinted indicator sliding behind the active tab, hidden while reading.
 */
export function FloatingTabsLayout() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const visible = useTabbarStore(state => state.visible);

  const style = useAnimatedStyle(() => ({
    opacity: withTiming(visible ? 1 : 0, {duration: 200}),
    transform: [{translateY: withSpring(visible ? 0 : 90 + insets.bottom, {damping: 30, stiffness: 300, mass: 1})}],
  }), [visible, insets.bottom]);

  return (
    <Tabs>
      <View style={{flex: 1, backgroundColor: theme.background}}>
        <TabSlot/>
        <BottomFade height={insets.bottom + 72} visible={visible}/>
        <Animated.View pointerEvents={visible ? 'box-none' : 'none'} style={[styles.wrap, {bottom: insets.bottom + 9, zIndex: 20}, style]}>
          <TabBar/>
        </Animated.View>
      </View>
      <TabList style={{display: 'none'}}>
        {TABS.map(tab => <TabTrigger key={tab.name} name={tab.name} href={tab.href as never}/>)}
      </TabList>
    </Tabs>
  );
}

const FADE_BANDS = 6;

/**
 * Content gradually blurs towards the bottom edge, behind the bar. On the web a real gradient mask is used;
 * natively the blur is stacked in bands of growing strength. It goes away with the bar, so floating
 * elements that take the bar's place are never covered.
 */
function BottomFade({height, visible}: {height: number; visible: boolean}) {
  const theme = useTheme();
  const tint = theme.dark ? 'dark' : 'light';
  const style = useAnimatedStyle(() => ({opacity: withTiming(visible ? 1 : 0, {duration: 200})}), [visible]);
  return (
    <Animated.View pointerEvents="none" style={[styles.fade, {height}, style]}>
      {Platform.OS === 'web' ? (
        <BlurView
          intensity={40}
          tint={tint}
          style={[StyleSheet.absoluteFill, {maskImage: 'linear-gradient(to bottom, transparent, black 85%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 85%)'} as object]}
        />
      ) : (
        Array.from({length: FADE_BANDS}, (_, index) => (
          <BlurView key={index} intensity={(index + 1) * 5} tint={tint} style={{flex: 1}}/>
        ))
      )}
    </Animated.View>
  );
}

function TabBar() {
  const theme = useTheme();
  const {t} = useT();
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(0);
  const itemWidth = Math.max(0, (width - 12) / TABS.length);
  // Tinted pill behind the active tab, slid into place (same curve and duration as the Vue app)
  const indicator = useAnimatedStyle(() => ({
    transform: [{translateX: withTiming(active * itemWidth, {duration: 400, easing: Easing.bezier(0.32, 0.72, 0, 1)})}],
  }), [active, itemWidth]);
  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={[styles.bar, {shadowColor: '#000', borderColor: theme.dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)'}]}>
      <BlurView intensity={Platform.OS === 'android' ? 60 : 80} tint={theme.dark ? 'dark' : 'light'} style={StyleSheet.absoluteFill}/>
      <View style={[StyleSheet.absoluteFill, {backgroundColor: theme.background, opacity: theme.dark ? 0.55 : 0.65}]}/>
      <Animated.View pointerEvents="none" style={[styles.indicator, {width: itemWidth, backgroundColor: theme.primary + (theme.dark ? '38' : '1F')}, indicator]}/>
      {TABS.map((tab, index) => <TabButton key={tab.name} tab={tab} label={t(tab.label)} onFocus={() => setActive(index)}/>)}
    </View>
  );
}

function TabButton({tab, label, onFocus}: {tab: (typeof TABS)[number]; label: string; onFocus: () => void}) {
  const theme = useTheme();
  return (
    <TabTrigger name={tab.name} asChild>
      <TabItem tab={tab} label={label} primary={theme.primary} idle={theme.tabIcon} onFocus={onFocus}/>
    </TabTrigger>
  );
}

// TabTrigger injects `isFocused` and onPress into its child
function TabItem({tab, label, primary, idle, onFocus, isFocused, ...rest}: {
  tab: (typeof TABS)[number]; label: string; primary: string; idle: string; onFocus: () => void; isFocused?: boolean; onPress?: () => void;
}) {
  const color = isFocused ? primary : idle;
  useEffect(() => {
    if (isFocused) onFocus();
  }, [isFocused]);
  return (
    <Pressable
      {...rest}
      accessibilityRole="tab"
      accessibilityState={{selected: !!isFocused}}
      onPressIn={hapticLight}
      style={({pressed}) => [styles.item, pressed && {transform: [{scale: 0.94}]}]}>
      <Ionicons name={isFocused ? tab.active : tab.icon} size={22} color={color}/>
      <Text numberOfLines={1} style={[styles.label, {color, fontFamily: fonts.regular}]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fade: {position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 1},
  wrap: {position: 'absolute', left: 24, right: 24, alignItems: 'center'},
  bar: {
    flexDirection: 'row', width: '100%', maxWidth: 360, padding: 6, borderRadius: 28, overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth, shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: {width: 0, height: 4}, elevation: 8,
  },
  indicator: {position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 22},
  item: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingTop: 7, paddingBottom: 6, borderRadius: 22},
  label: {fontSize: 11, lineHeight: 12, maxWidth: 80},
});
