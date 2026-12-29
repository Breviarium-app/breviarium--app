import {DynamicColorIOS} from 'react-native';
import {NativeTabs} from 'expo-router/native-tabs';
import {useT} from '@/i18n';
import {useTheme} from '@/theme/ThemeProvider';

/** iOS 26 Liquid Glass tab bar (the system one); it shrinks while scrolling down. */
export function NativeTabsLayout() {
  const {t} = useT();
  const theme = useTheme();
  return (
    <NativeTabs
      tintColor={theme.primary}
      iconColor={DynamicColorIOS({light: theme.tabIcon, dark: theme.tabIcon})}
      minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>{t('home')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{default: 'flame', selected: 'flame.fill'}} md="local_fire_department"/>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(intentions)">
        <NativeTabs.Trigger.Label>{t('prayer_intentions')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet" md="format_list_bulleted"/>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(diary)">
        <NativeTabs.Trigger.Label>{t('diary.tab')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{default: 'book.closed', selected: 'book.closed.fill'}} md="book"/>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(settings)">
        <NativeTabs.Trigger.Label>{t('settings.title')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{default: 'gearshape', selected: 'gearshape.fill'}} md="settings"/>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
