import {ReactNode, useEffect, useState} from 'react';
import {Modal, Pressable, StyleSheet, View, useWindowDimensions} from 'react-native';
import {Gesture, GestureDetector, GestureHandlerRootView} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming} from 'react-native-reanimated';
import {useT} from '@/i18n';
import {useTheme} from '@/theme/ThemeProvider';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Fraction of the window height the sheet opens at (the Ionic modal breakpoint); the content's height if unset */
  height?: number;
  /** Rendered above the content; dragging it (or the handle) pulls the sheet down to dismiss it */
  header?: ReactNode;
  children: ReactNode;
}

/**
 * Draggable bottom sheet that works the same on iOS, Android and web: the backdrop fades while the sheet slides,
 * and dragging the handle or header down dismisses it (the native pageSheet is only draggable on iOS).
 */
export function BottomSheet({visible, onClose, height, header, children}: Props) {
  const {t} = useT();
  const theme = useTheme();
  const {height: windowHeight} = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const sheetHeight = height ? Math.round(windowHeight * height) : measured || windowHeight;
  const [mounted, setMounted] = useState(visible);
  const offset = useSharedValue(sheetHeight); // 0 = open, sheetHeight = off screen
  const start = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      offset.value = withTiming(0, {duration: 280});
    } else {
      offset.value = withTiming(sheetHeight, {duration: 220}, done => { if (done) runOnJS(setMounted)(false); });
    }
  }, [visible, sheetHeight, offset]);

  const pan = Gesture.Pan()
    .onBegin(() => { start.value = offset.value; })
    .onUpdate(event => { offset.value = Math.max(0, start.value + event.translationY); })
    .onEnd(event => {
      if (offset.value > sheetHeight * 0.25 || event.velocityY > 900) runOnJS(onClose)();
      else offset.value = withSpring(0, {damping: 30, stiffness: 300});
    });

  const backdropStyle = useAnimatedStyle(() => ({opacity: Math.max(0, 1 - offset.value / sheetHeight)}));
  const sheetStyle = useAnimatedStyle(() => ({transform: [{translateY: offset.value}]}));

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable accessibilityLabel={t('close')} style={StyleSheet.absoluteFill} onPress={onClose}/>
        </Animated.View>
        <View pointerEvents="box-none" style={styles.dock}>
          <Animated.View style={[styles.sheet, height ? {height: sheetHeight} : null, {backgroundColor: theme.background}, sheetStyle]}
            onLayout={event => !height && setMeasured(Math.round(event.nativeEvent.layout.height))}>
            <GestureDetector gesture={pan}>
              <View style={styles.draggable}>
                <View style={[styles.handle, {backgroundColor: theme.border}]}/>
                {header}
              </View>
            </GestureDetector>
            {children}
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  backdrop: {...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)'},
  dock: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  sheet: {width: '100%', maxWidth: 720, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden'},
  draggable: {cursor: 'grab'} as object,
  handle: {alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginTop: 8},
});
