import {useState} from 'react';
import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

const BENEFITS = [
  {key: 'landing.info.why_complete', icon: 'today-outline'},
  {key: 'landing.info.why_hour', icon: 'time-outline'},
  {key: 'landing.info.why_offline', icon: 'cloud-offline-outline'},
] as const;

const CHURCH_QUOTES = [
  {text: 'landing.info.quote_sc', ref: 'landing.info.quote_sc_ref'},
  {text: 'landing.info.quote_cec', ref: 'landing.info.quote_cec_ref'},
];

/** Badge next to "Horas" that explains what the Liturgy of the Hours is. */
export function LiturgyHoursInfo() {
  const {t} = useT();
  const theme = useTheme();
  const {bottom} = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const toggle = (value: boolean) => { hapticLight(); setOpen(value); };
  const body = {color: theme.text, fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23};

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={t('landing.info.title')} onPress={() => toggle(true)} style={[styles.badge, {backgroundColor: withAlpha(theme.primary, 0.12)}]}>
        <Ionicons name="information-circle-outline" size={16} color={theme.primary}/>
        <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 12.5}}>{t('landing.info.badge')}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => toggle(false)}>
        <View style={{flex: 1, backgroundColor: theme.background}}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.title, {color: theme.primary}]}>{t('landing.info.title')}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} onPress={() => toggle(false)}>
              <Ionicons name="close" size={26} color={theme.text}/>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: bottom + 24, gap: 14}}>
            <View style={[styles.quote, {borderLeftColor: theme.primary}]}>
              <Text style={[body, {fontFamily: fonts.italic}]}>«{t('landing.info.psalm_quote')}»</Text>
              <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 13}}>{t('landing.info.psalm_ref')}</Text>
            </View>
            <Text style={body}>{t('landing.info.what')}</Text>
            <Text style={body}>{t('landing.info.hours')}</Text>
            <Text accessibilityRole="header" style={[styles.section, {color: theme.text}]}>{t('landing.info.church_title')}</Text>
            {CHURCH_QUOTES.map(quote => (
              <View key={quote.text} style={[styles.quote, {borderLeftColor: theme.primary}]}>
                <Text style={[body, {fontFamily: fonts.italic}]}>«{t(quote.text)}»</Text>
                <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 13}}>{t(quote.ref)}</Text>
              </View>
            ))}
            <Text accessibilityRole="header" style={[styles.section, {color: theme.text}]}>{t('landing.info.why_title')}</Text>
            {BENEFITS.map(benefit => (
              <View key={benefit.key} style={styles.benefit}>
                <Ionicons name={benefit.icon} size={22} color={theme.primary}/>
                <Text style={[body, {flex: 1}]}>{t(benefit.key)}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4},
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20},
  title: {fontFamily: fonts.bold, fontSize: 22, flex: 1},
  section: {fontFamily: fonts.bold, fontSize: 17, marginTop: 6},
  quote: {borderLeftWidth: 3, paddingLeft: 12, gap: 4},
  benefit: {flexDirection: 'row', alignItems: 'center', gap: 12},
});
