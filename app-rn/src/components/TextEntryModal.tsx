import {type ReactNode, useEffect, useState} from 'react';
import {KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

interface Props {
  visible: boolean;
  title: string;
  placeholder: string;
  /** Text the field starts with (editing) */
  initialText?: string;
  hint?: string;
  rows?: number;
  /** Shown above the field, e.g. the reference card of a diary note */
  header?: ReactNode;
  /** When given, a trash button appears next to cancel */
  onDelete?: () => void;
  onSave: (text: string) => void;
  onClose: () => void;
}

/** Centered card with a multiline field: used by diary notes and prayer intentions. */
export function TextEntryModal({visible, title, placeholder, initialText = '', hint, rows = 4, header, onDelete, onSave, onClose}: Props) {
  const {t} = useT();
  const theme = useTheme();
  const hintColor = useHintColor();
  const [text, setText] = useState(initialText);
  useEffect(() => {
    if (visible) setText(initialText);
  }, [visible, initialText]);
  const canSave = text.trim().length > 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable accessibilityLabel={t('cancel')} style={StyleSheet.absoluteFill} onPress={onClose}/>
        <View style={[styles.card, {backgroundColor: theme.background, borderColor: theme.border}]}>
          <Text accessibilityRole="header" style={[styles.title, {color: theme.text}]}>{title}</Text>
          {header}
          <TextInput
            autoFocus
            multiline
            accessibilityLabel={title}
            placeholder={placeholder}
            placeholderTextColor={hintColor}
            value={text}
            onChangeText={setText}
            style={[styles.input, {color: theme.text, backgroundColor: theme.card, minHeight: rows * 24}]}
          />
          {hint ? <Text style={[styles.hint, {color: hintColor}]}>{hint}</Text> : null}
          <View style={styles.actions}>
            {onDelete ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} onPress={onDelete} style={styles.delete}>
                <Ionicons name="trash-outline" size={22} color={theme.primary}/>
              </Pressable>
            ) : null}
            <View style={{flex: 1}}/>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
              <Text style={[styles.buttonText, {color: theme.text}]}>{t('cancel')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={!canSave}
              onPress={() => onSave(text)}
              style={[styles.button, styles.save, {backgroundColor: theme.primary, opacity: canSave ? 1 : 0.4}]}>
              <Text style={[styles.buttonText, {color: '#fff'}]}>{t('save')}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)'},
  card: {width: '100%', maxWidth: 520, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 12},
  title: {fontFamily: fonts.bold, fontSize: 18},
  input: {fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, borderRadius: 12, padding: 12, textAlignVertical: 'top'},
  hint: {fontFamily: fonts.regular, fontSize: 12.5},
  actions: {flexDirection: 'row', alignItems: 'center', gap: 8},
  button: {paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18},
  save: {paddingHorizontal: 18},
  buttonText: {fontFamily: fonts.bold, fontSize: 15},
  delete: {padding: 8},
});
