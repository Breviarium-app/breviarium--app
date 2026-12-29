import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {Platform, ScrollView, StyleSheet} from 'react-native';
import {Stack, useRouter} from 'expo-router';
import {Segmented} from '@/components/Segmented';
import {SettingBlock, SettingLink, SettingsSection, SettingToggle} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {useAccountStore} from '@/features/account/accountStore';
import {ALERT_KEYS} from '@/features/alerts/alerts';
import {useBibleTrailStore} from '@/features/bible/bibleTrailStore';
import {useAlertsStore} from '@/features/alerts/alertsStore';
import {useTextsStore} from '@/features/texts/runtime';
import {useTheme} from '@/theme/ThemeProvider';
import {type Settings, useSettings, useSettingsStore} from './settingsStore';
import {AutoScrollSelector, FontSizeSelector} from './ui/ReadingSettings';
import {PrayerWeek} from './ui/PrayerWeek';
import {SocialLinks} from './ui/SocialLinks';
import {TextsUpdateRow} from './ui/TextsUpdateRow';
import {ThemeSelector} from './ui/ThemeSelector';
import {TtsSettings} from './ui/TtsSettings';
import {VersionNumber} from './ui/VersionNumber';

type BooleanKey = {[K in keyof Settings]: Settings[K] extends boolean ? K : never}[keyof Settings];

// Label keys live under settings.*, hints under settings.hints.*
const PRAYER_TOGGLES: {key: BooleanKey; i18n: string}[] = [
  {key: 'laudesEvangelium', i18n: 'laudes_and_evangelium'},
  {key: 'laudesOfficium', i18n: 'laudes_and_office'},
  {key: 'vesperaeOfficium', i18n: 'vesperae_and_office'},
  {key: 'hideInvitatorium', i18n: 'hide_invitatorium'},
  {key: 'bienalOfficiumDefault', i18n: 'bienal_office_by_default'},
  {key: 'deceased', i18n: 'office_deceased'},
];

export function SettingsScreen() {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  const settings = useSettings();
  const update = useSettingsStore(state => state.update);
  const {account, signedIn, pictureUrl} = useAccountStore();
  const alerts = useAlertsStore(state => state.alerts);
  const alertsSupported = useAlertsStore(state => state.isSupported);
  const textsEnabled = useTextsStore(state => state.enabled);

  const enabledAlerts = ALERT_KEYS.filter(key => alerts[key].enabled).length;
  const alertsSummary = !alertsSupported ? undefined : enabledAlerts ? t('alerts.summary_active', {n: enabledAlerts}) : t('alerts.summary_off');

  const toggle = (key: BooleanKey) => (value: boolean) => {
    update({[key]: value});
    // A path through the references makes no sense once they are hidden
    if (key === 'showCrossReferences' && !value) useBibleTrailStore.getState().clear();
  };

  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: t('settings.title')}}/>

      <SettingsSection>
        <SettingLink
          avatarUrl={signedIn ? pictureUrl : undefined}
          label={t('account.title')}
          hint={signedIn ? account?.email : t('account.settings_hint')}
          value={signedIn ? account?.name : t('account.login_tab')}
          onPress={() => router.push('/profile')}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.sections.prayer')}>
        {PRAYER_TOGGLES.map(({key, i18n}) => (
          <SettingToggle key={key} label={t(`settings.${i18n}`)} hint={t(`settings.hints.${i18n}`)} value={settings[key]} onChange={toggle(key)}/>
        ))}
        <SettingToggle
          label={t('settings.prefer_latin_prayers')}
          hint={t('settings.hints.prefer_latin_prayers')}
          value={settings.latinPrayers === 'la'}
          // Same value the language selectors inside each prayer read and write
          onChange={value => update({latinPrayers: value ? 'la' : 'es'})}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.sections.alerts')}>
        <SettingLink label={t('alerts.title')} hint={t('alerts.settings_hint')} value={alertsSummary} onPress={() => router.push('/settings/alerts')}/>
      </SettingsSection>

      <SettingsSection title={t('settings.sections.reading')}>
        <FontSizeSelector/>
        <AutoScrollSelector/>
        <SettingToggle label={t('settings.keepAwake')} hint={t('settings.hints.keepAwake')} value={settings.keepAwake} onChange={toggle('keepAwake')}/>
        <SettingToggle
          label={t('settings.show_cross_references')}
          hint={t('settings.hints.show_cross_references')}
          value={settings.showCrossReferences}
          onChange={toggle('showCrossReferences')}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.sections.text_to_speech')}>
        <TtsSettings/>
      </SettingsSection>

      <SettingsSection title={t('settings.sections.appearance')}>
        <ThemeSelector/>
        <SettingBlock label={t('settings.language')}>
          <Segmented
            options={[{value: 'es', label: t('common.languages.es')}, {value: 'en', label: t('common.languages.en')}]}
            value={settings.language}
            onChange={value => update({language: value})}
          />
        </SettingBlock>
      </SettingsSection>

      {textsEnabled ? (
        <SettingsSection title={t('settings.sections.texts')}>
          <TextsUpdateRow/>
        </SettingsSection>
      ) : null}

      <SettingsSection title={t('settings.sections.prayer_week')}>
        <PrayerWeek/>
      </SettingsSection>

      {/* Vibration only exists in the native app */}
      {Platform.OS !== 'web' ? (
        <SettingsSection title={t('settings.sections.general')}>
          <SettingToggle label={t('settings.haptics_active')} hint={t('settings.hints.haptics_active')} value={settings.hapticsActive} onChange={toggle('hapticsActive')}/>
        </SettingsSection>
      ) : null}

      <VersionNumber/>
      <SocialLinks/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center'},
});
