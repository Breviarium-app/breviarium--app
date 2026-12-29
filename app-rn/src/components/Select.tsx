import {type ComponentRef, useRef, useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** A field showing the current choice; tapping it opens the list of options in a sheet. */
export function Select<T extends string>({label, options, value, onChange}: Props<T>) {
  const {t} = useT();
  const theme = useTheme();
  const fieldRef = useRef<ComponentRef<typeof View>>(null);
  const {height: windowHeight} = useWindowDimensions();
  const [anchor, setAnchor] = useState<{x: number; y: number; width: number; height: number} | null>(null);
  const current = options.find(option => option.value === value);
  const close = () => setAnchor(null);

  const open = () => {
    hapticLight();
    fieldRef.current?.measureInWindow((x, y, width, height) => setAnchor({x, y, width, height}));
  };

  // Opens below the field, or above it when there is not enough room underneath
  const room = anchor ? windowHeight - (anchor.y + anchor.height) - 12 : 0;
  const above = !!anchor && room < 200 && anchor.y > room;
  const maxHeight = anchor ? Math.min(300, Math.max(140, (above ? anchor.y : room) - 12)) : 0;

  return (
    <>
      <Pressable
        ref={fieldRef}
        collapsable={false}
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityState={{expanded: !!anchor}}
        onPress={open}
        style={[styles.field, {backgroundColor: theme.background, borderColor: theme.border}]}>
        <Text numberOfLines={1} style={[styles.value, {color: theme.text}]}>{current?.label ?? ''}</Text>
        <Ionicons name={anchor ? 'chevron-up' : 'chevron-down'} size={18} color={theme.tabIcon}/>
      </Pressable>
      <Modal visible={!!anchor} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel={t('cancel')} style={StyleSheet.absoluteFill} onPress={close}/>
        {anchor ? (
          <View
            style={[
              styles.menu,
              {backgroundColor: theme.background, borderColor: theme.border, left: anchor.x, width: anchor.width, maxHeight},
              above ? {bottom: windowHeight - anchor.y + 4} : {top: anchor.y + anchor.height + 4},
            ]}>
            <ScrollView>
              {options.map((option, index) => {
                const active = option.value === value;
                return (
                  <Pressable
                    key={option.value || 'default'}
                    accessibilityRole="menuitem"
                    accessibilityState={{selected: active}}
                    onPress={() => { hapticLight(); onChange(option.value); close(); }}
                    style={[styles.option, index > 0 && {borderTopColor: theme.border, borderTopWidth: StyleSheet.hairlineWidth}]}>
                    <Text numberOfLines={1} style={[styles.value, {color: active ? theme.primary : theme.text, fontFamily: active ? fonts.bold : fonts.regular}]}>{option.label}</Text>
                    {active ? <Ionicons name="checkmark" size={18} color={theme.primary}/> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11},
  value: {flex: 1, fontFamily: fonts.regular, fontSize: 15},
  menu: {position: 'absolute', borderWidth: 1, borderRadius: 12, overflow: 'hidden', elevation: 8, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: {width: 0, height: 6}},
  option: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13},
});
