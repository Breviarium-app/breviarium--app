import {type ReactNode, useEffect, useState} from 'react';
import {KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, View} from 'react-native';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {formatPassage, getPassageVerses, parsePassage, type Passage} from '../reference';

export function EsButton({label, onPress, primary, disabled, icon}: {label: string; onPress: () => void; primary?: boolean; disabled?: boolean; icon?: ReactNode}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => { hapticLight(); onPress(); }}
      style={[styles.button, primary ? {backgroundColor: theme.primary} : {backgroundColor: theme.card}, disabled && {opacity: 0.4}]}>
      {icon}
      <Text style={{color: primary ? '#fff' : theme.text, fontFamily: fonts.bold, fontSize: 15}}>{label}</Text>
    </Pressable>
  );
}

export function EsInput(props: TextInputProps) {
  const theme = useTheme();
  const hint = useHintColor();
  return <TextInput placeholderTextColor={hint} {...props} style={[styles.input, {color: theme.text, backgroundColor: theme.card}, props.multiline && {minHeight: 110, textAlignVertical: 'top'}, props.style]}/>;
}

export function Field({label, optional, children, hint}: {label: string; optional?: string; children: ReactNode; hint?: string}) {
  const theme = useTheme();
  const hintColor = useHintColor();
  return (
    <View style={{gap: 6}}>
      <Text style={{color: theme.text, fontFamily: fonts.bold, fontSize: 14}}>
        {label} {optional ? <Text style={{color: hintColor, fontFamily: fonts.regular}}>{optional}</Text> : null}
      </Text>
      {children}
      {hint ? <Text style={{color: hintColor, fontFamily: fonts.regular, fontSize: 12.5}}>{hint}</Text> : null}
    </View>
  );
}

/** Card modal with eyebrow, title, body and a footer of actions. */
export function BaseModal({visible, onClose, eyebrow, title, children, footer}: {visible: boolean; onClose: () => void; eyebrow: string; title: string; children: ReactNode; footer?: ReactNode}) {
  const {t} = useT();
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
        <Pressable accessibilityLabel={t('escrute.close')} style={StyleSheet.absoluteFill} onPress={onClose}/>
        <View style={[styles.card, {backgroundColor: theme.background, borderColor: theme.border}]}>
          <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase'}}>{eyebrow}</Text>
          <Text accessibilityRole="header" style={{color: theme.text, fontFamily: fonts.bold, fontSize: 20}}>{title}</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{gap: 12}} style={{maxHeight: 420}}>{children}</ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const PREVIEW_VERSES = 2;

/** A reference typed as text, with a preview of the passage it points to. `onChange` gets undefined while the text is not valid. */
export function PassageInput({label, placeholder = 'Mt 1,1-5', initial = '', value, onChange, onSubmit}: {label: string; placeholder?: string; initial?: string; value: Passage | undefined; onChange: (passage: Passage | undefined) => void; onSubmit?: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const [text, setText] = useState(initial);
  useEffect(() => { onChange(parsePassage(initial)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Clearing the value from outside (after adding a lecture) clears the field
  useEffect(() => { if (!value && parsePassage(text)) setText(''); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const verses = value ? Object.entries(getPassageVerses(value)) : [];
  return (
    <Field label={label} hint={value ? undefined : text.trim() ? t('escrute.passage_unknown') : t('escrute.passage_hint')}>
      <EsInput
        value={text}
        onChangeText={next => { setText(next); onChange(parsePassage(next)); }}
        placeholder={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={() => value && onSubmit?.()}
      />
      {value ? (
        <View style={[styles.preview, {backgroundColor: theme.card}]}>
          <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 14}}>{formatPassage(value, 'long')}</Text>
          <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21}}>
            {verses.slice(0, PREVIEW_VERSES).map(([number, verse]) => `${number} ${verse} `).join('')}
            {verses.length > PREVIEW_VERSES ? <Text style={{color: hint}}>{t('escrute.more_verses', {n: verses.length - PREVIEW_VERSES})}</Text> : null}
          </Text>
        </View>
      ) : null}
    </Field>
  );
}

/** Asks which reading an escrute starts from. */
export function StartEscruteModal({visible, onClose, onStart, initial, hint}: {visible: boolean; onClose: () => void; onStart: (title: string, passage: Passage) => void; initial?: string; hint?: string}) {
  const {t} = useT();
  const hintColor = useHintColor();
  const [passage, setPassage] = useState<Passage>();
  const [title, setTitle] = useState('');
  // Every opening starts clean
  useEffect(() => { if (visible) { setTitle(''); setPassage(undefined); } }, [visible]);
  const start = () => {
    if (!passage) return;
    onStart(title.trim() || formatPassage(passage, 'long'), passage);
    onClose();
  };
  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      eyebrow={t('escrute.new')}
      title={t('escrute.start_question')}
      footer={<><EsButton label={t('cancel')} onPress={onClose}/><EsButton primary disabled={!passage} label={t('escrute.start')} onPress={start}/></>}>
      <Field label={t('escrute.title_label')} optional={t('escrute.optional')}>
        <EsInput value={title} onChangeText={setTitle} placeholder={passage ? formatPassage(passage, 'long') : ''} onSubmitEditing={start}/>
      </Field>
      {/* Remounted on each opening so the initial reference is parsed again */}
      {visible ? <PassageInput label={t('escrute.start_passage')} initial={initial} value={passage} onChange={setPassage} onSubmit={start}/> : null}
      {hint ? <Text style={{color: hintColor, fontFamily: fonts.regular, fontSize: 12.5}}>{hint}</Text> : null}
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  button: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20},
  input: {fontFamily: fonts.regular, fontSize: 16, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10},
  overlay: {flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)'},
  card: {width: '100%', maxWidth: 520, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 10},
  footer: {flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 4},
  preview: {borderRadius: 12, padding: 12, gap: 4},
});
