import {useEffect, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View, useWindowDimensions} from 'react-native';
import Animated, {runOnJS, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

export interface ActionSheetOption {
  key: string;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

interface Props {
  visible: boolean;
  header?: string;
  options: ActionSheetOption[];
  onSelect: (key: string) => void;
  onClose: () => void;
}

/** Bottom sheet with a list of actions and a cancel button (the Ionic action sheet). */
export function ActionSheet({visible, header, options, onSelect, onClose}: Props) {
  const {t} = useT();
  const theme = useTheme();
  const {bottom} = useSafeAreaInsets();
  const {height} = useWindowDimensions();
  // The backdrop fades while the sheet slides, so the Modal itself does not animate; it stays mounted for the exit
  const [mounted, setMounted] = useState(visible);
  const progress = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      progress.value = withTiming(1, {duration: 260});
    } else {
      progress.value = withTiming(0, {duration: 200}, done => { if (done) runOnJS(setMounted)(false); });
    }
  }, [visible, progress]);
  const backdropStyle = useAnimatedStyle(() => ({opacity: progress.value}));
  const sheetStyle = useAnimatedStyle(() => ({transform: [{translateY: (1 - progress.value) * Math.min(height, 520)}]}));
  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable accessibilityLabel={t('cancel')} style={StyleSheet.absoluteFill} onPress={onClose}/>
      </Animated.View>
      <View pointerEvents="box-none" style={styles.dock}>
      <Animated.View style={[styles.sheet, sheetStyle, {backgroundColor: theme.background, paddingBottom: bottom + 12}]}>
        {header ? <Text style={[styles.header, {color: theme.text}]}>{header}</Text> : null}
        {options.map(option => (
          <Pressable key={option.key} accessibilityRole="button" onPress={() => onSelect(option.key)} style={[styles.option, {borderTopColor: theme.border}]}>
            {option.icon ? <Ionicons name={option.icon} size={22} color={theme.primary}/> : null}
            <Text style={[styles.label, {color: theme.text}]}>{option.label}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" onPress={onClose} style={[styles.option, {borderTopColor: theme.border, justifyContent: 'center'}]}>
          <Text style={[styles.label, {color: theme.primary, fontFamily: fonts.bold}]}>{t('cancel')}</Text>
        </Pressable>
      </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dock: {flex: 1, justifyContent: 'flex-end', alignItems: 'center'},
  backdrop: {...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)'},
  sheet: {borderTopLeftRadius: 20, borderTopRightRadius: 20, width: '100%', maxWidth: 560},
  header: {fontFamily: fonts.bold, fontSize: 14, textAlign: 'center', opacity: 0.7, padding: 14},
  option: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth},
  label: {fontFamily: fonts.regular, fontSize: 16},
});
