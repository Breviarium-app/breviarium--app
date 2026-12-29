import {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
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
  const {bottom} = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const current = options.find(option => option.value === value);
  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityState={{expanded: open}}
        onPress={() => { hapticLight(); setOpen(true); }}
        style={[styles.field, {backgroundColor: theme.background, borderColor: theme.border}]}>
        <Text numberOfLines={1} style={[styles.value, {color: theme.text}]}>{current?.label ?? ''}</Text>
        <Ionicons name="chevron-down" size={18} color={theme.tabIcon}/>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel={t('cancel')} style={styles.backdrop} onPress={close}/>
        <View style={[styles.sheet, {backgroundColor: theme.background, paddingBottom: bottom + 12}]}>
          <Text style={[styles.title, {color: theme.text}]}>{label}</Text>
          <ScrollView style={{maxHeight: 360}}>
            {options.map(option => {
              const active = option.value === value;
              return (
                <Pressable
                  key={option.value || 'default'}
                  accessibilityRole="menuitem"
                  accessibilityState={{selected: active}}
                  onPress={() => { hapticLight(); onChange(option.value); close(); }}
                  style={[styles.option, {borderTopColor: theme.border}]}>
                  <Text numberOfLines={1} style={[styles.value, {color: active ? theme.primary : theme.text, fontFamily: active ? fonts.bold : fonts.regular}]}>{option.label}</Text>
                  {active ? <Ionicons name="checkmark" size={20} color={theme.primary}/> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11},
  value: {flex: 1, fontFamily: fonts.regular, fontSize: 15},
  backdrop: {...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.35)'},
  sheet: {position: 'absolute', left: 0, right: 0, bottom: 0, maxWidth: 560, alignSelf: 'center', width: '100%', borderTopLeftRadius: 20, borderTopRightRadius: 20},
  title: {fontFamily: fonts.bold, fontSize: 15, textAlign: 'center', opacity: 0.7, padding: 14},
  option: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth},
});
