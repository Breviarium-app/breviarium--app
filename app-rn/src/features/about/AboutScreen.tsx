import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Stack} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {ReleaseNotesLink} from '@/features/settings/ui/ReleaseNotesModal';
import {SocialLinks} from '@/features/settings/ui/SocialLinks';
import {VersionNumber} from '@/features/settings/ui/VersionNumber';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

const FEATURES = [
  {icon: 'flash-outline', text: 'about.feature_fast'},
  {icon: 'leaf-outline', text: 'about.feature_light'},
  {icon: 'checkmark-circle-outline', text: 'about.feature_complete'},
  {icon: 'list-outline', text: 'about.feature_intentions'},
  {icon: 'journal-outline', text: 'about.feature_diary'},
] as const;

// Same two citations shown in the "¿Qué es la Liturgia de las Horas?" panel on Home
const CHURCH_QUOTES = [
  {text: 'landing.info.quote_sc', ref: 'landing.info.quote_sc_ref'},
  {text: 'landing.info.quote_cec', ref: 'landing.info.quote_cec_ref'},
];

/** `/about` */
export function AboutScreen() {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: t('about.title')}}/>
      <View style={styles.masthead}>
        <Image source={require('../../../assets/logo.png')} style={styles.logo} accessibilityIgnoresInvertColors/>
        <Text style={[styles.appName, {color: theme.text}]}>{t('title')}</Text>
        <Text style={[styles.subtitle, {color: hint}]}>{t('landing.subtitle')}</Text>
        <VersionNumber hideOpenSource/>
      </View>
      <View style={{alignItems: 'center', marginBottom: 12}}>
        <ReleaseNotesLink/>
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{t('about.what_title')}</Text>
      <Text style={[styles.body, {color: theme.text}]}>{t('about.what_text')}</Text>
      <View style={{gap: 10, marginVertical: 12}}>
        {FEATURES.map(feature => (
          <View key={feature.text} style={styles.feature}>
            <Ionicons name={feature.icon} size={20} color={theme.primary}/>
            <Text style={[styles.body, {color: theme.text, flex: 1}]}>{t(feature.text)}</Text>
          </View>
        ))}
      </View>

      <Text accessibilityRole="header" style={[styles.sectionTitle, {color: theme.text}]}>{t('about.mission_title')}</Text>
      <Text style={[styles.body, {color: theme.text}]}>{t('about.mission_text')}</Text>
      {CHURCH_QUOTES.map(quote => (
        <View key={quote.text} style={[styles.quote, {borderLeftColor: theme.primary}]}>
          <Text style={[styles.quoteText, {color: theme.text}]}>«{t(quote.text)}»</Text>
          <Text style={[styles.quoteRef, {color: hint}]}>{t(quote.ref)}</Text>
        </View>
      ))}

      <SocialLinks/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 20, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center'},
  masthead: {alignItems: 'center', gap: 6, marginBottom: 12},
  logo: {width: 64, height: 64, borderRadius: 14},
  appName: {fontFamily: fonts.bold, fontSize: 26},
  subtitle: {fontFamily: fonts.italic, fontSize: 15, textAlign: 'center'},
  sectionTitle: {fontFamily: fonts.bold, fontSize: 18, marginTop: 18, marginBottom: 6},
  body: {fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 23},
  feature: {flexDirection: 'row', alignItems: 'center', gap: 10},
  quote: {borderLeftWidth: 3, paddingLeft: 14, marginTop: 14, gap: 4},
  quoteText: {fontFamily: fonts.italic, fontSize: 15, lineHeight: 22},
  quoteRef: {fontFamily: fonts.regular, fontSize: 13},
});
