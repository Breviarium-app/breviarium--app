import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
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
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel={t('cancel')} style={styles.backdrop} onPress={onClose}/>
      <View style={[styles.sheet, {backgroundColor: theme.background, paddingBottom: bottom + 12}]}>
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
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {flex: 1, backgroundColor: 'rgba(0,0,0,0.35)'},
  sheet: {borderTopLeftRadius: 20, borderTopRightRadius: 20, width: '100%', maxWidth: 560, alignSelf: 'center'},
  header: {fontFamily: fonts.bold, fontSize: 14, textAlign: 'center', opacity: 0.7, padding: 14},
  option: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 15, borderTopWidth: StyleSheet.hairlineWidth},
  label: {fontFamily: fonts.regular, fontSize: 16},
});
