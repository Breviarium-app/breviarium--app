import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {Stack} from 'expo-router';
import {SettingsSection, useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {AlertsList} from './AlertsList';

/** `/settings/alerts`: the daily prayer reminders. */
export function AlertsScreen() {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: t('alerts.title'), headerBackTitle: t('settings.title')}}/>
      <Text style={[styles.intro, {color: hint}]}>{t('alerts.intro')}</Text>
      <SettingsSection>
        <AlertsList/>
      </SettingsSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center'},
  intro: {fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, marginBottom: 16, marginHorizontal: 6},
});
