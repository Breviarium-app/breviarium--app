import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useState} from 'react';
import {ActivityIndicator, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Stack} from 'expo-router';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {Segmented} from '@/components/Segmented';
import {useAccountStore} from '../accountStore';
import {AccountDetails, AccountIdentityCard, ChangePasswordForm, NewsletterToggle, VerifyEmailStep} from './AccountSections';
import {LoginForm, SignupForm} from './AuthForms';
import {AccountButton} from './controls';

// TEMPORARY (same as the Vue app): set to true to restore the email confirmation step.
const SHOW_EMAIL_VERIFICATION = false as boolean;

/** `/profile`: sign in or sign up, and the account once signed in. */
export function ProfileScreen() {
  const {t} = useT();
  const theme = useTheme();
  const {account, signedIn, isReady, retryLoadAccount, logOut, setNewsletterSubscription} = useAccountStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [retrying, setRetrying] = useState(false);
  // The newsletter opt-in chosen at signup; applied once the emailed code verifies, since
  // /me/newsletter needs a verified email and signup doesn't have one yet.
  const [pendingOptIn, setPendingOptIn] = useState<boolean | null>(null);

  const onVerified = () => {
    if (pendingOptIn) setNewsletterSubscription(true).catch(error => console.error('Error applying newsletter opt-in:', error));
    setPendingOptIn(null);
  };
  const retry = async () => {
    setRetrying(true);
    try {
      await retryLoadAccount();
    } finally {
      setRetrying(false);
    }
  };
  const signOut = async () => {
    hapticLight();
    await logOut();
    setMode('login');
  };

  return (
    <ScrollView style={{backgroundColor: theme.background}} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: t('account.title'), headerBackTitle: t('settings.title')}}/>
      {!isReady ? (
        <View style={styles.center}><ActivityIndicator color={theme.primary}/></View>
      ) : !signedIn ? (
        <>
          <Segmented
            options={[{value: 'login' as const, label: t('account.login_tab')}, {value: 'signup' as const, label: t('account.signup_tab')}]}
            value={mode}
            onChange={setMode}
          />
          {mode === 'login' ? <LoginForm onSwitchToSignup={() => setMode('signup')}/> : <SignupForm onRegistered={setPendingOptIn} onSwitchToLogin={() => setMode('login')}/>}
        </>
      ) : account ? (
        <>
          <AccountIdentityCard account={account}/>
          {SHOW_EMAIL_VERIFICATION && !account.email_verified ? <VerifyEmailStep email={account.email} onVerified={onVerified}/> : null}
          <AccountDetails account={account}/>
          {account.email_verified ? <NewsletterToggle/> : null}
          {account.has_password ? <ChangePasswordForm/> : null}
          <AccountButton secondary label={t('account.logout')} onPress={signOut}/>
        </>
      ) : (
        <View style={{gap: 14}}>
          <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 15}}>{t('account.load_error')}</Text>
          <AccountButton busy={retrying} label={t('account.retry')} onPress={retry}/>
          <AccountButton secondary label={t('account.logout')} onPress={signOut}/>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 560, width: '100%', alignSelf: 'center'},
  center: {paddingVertical: 60, alignItems: 'center'},
});
