import {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {SettingToggle, useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useAccountStore} from '../accountStore';
import {isGoogleAccountCodeSent} from '../backendClient';
import {googleSignInEnabled} from '../googleSignIn';
import {useRequest} from '../useRequest';
import {AccountButton, Field, LinkText, Message} from './controls';

function GoogleButton({mode, busy, onError}: {mode: 'login' | 'signup'; busy: boolean; onError: (message: string) => void}) {
  const {t, locale} = useT();
  const signIn = useAccountStore(state => state.signInWithGoogleAndContinue);
  if (!googleSignInEnabled) return null;
  return (
    <>
      <AccountButton
        secondary
        icon="logo-google"
        busy={busy}
        label={t(mode === 'signup' ? 'account.google_signup' : 'account.google_login')}
        onPress={() => signIn(locale).catch(() => onError(t('account.errors.generic')))}
      />
      <Divider/>
    </>
  );
}

function Divider() {
  const {t} = useT();
  const hint = useHintColor();
  return <Text style={[styles.divider, {color: hint}]}>{t('account.or')}</Text>;
}

export function LoginForm({onSwitchToSignup}: {onSwitchToSignup: () => void}) {
  const {t} = useT();
  const logIn = useAccountStore(state => state.logIn);
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {busy, error, setError, run} = useRequest(status => (status === 401 ? t('account.errors.invalid_credentials') : undefined));
  const submit = () => run(async () => { await logIn({email: email.trim(), password}); });

  return (
    <View style={styles.form}>
      <GoogleButton mode="login" busy={busy} onError={setError}/>
      <Field label={t('account.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress"/>
      <Field label={t('account.password')} value={password} onChangeText={setPassword} password autoComplete="current-password" textContentType="password" onSubmitEditing={submit}/>
      <AccountButton busy={busy} label={busy ? t('account.login_submitting') : t('account.login_submit')} onPress={submit} disabled={!email.trim() || !password}/>
      {error ? <Message kind="error">{error}</Message> : null}
      <View style={styles.row}>
        <Text style={{color: theme.text, fontFamily: fonts.regular}}>{t('account.no_account')}</Text>
        <LinkText label={t('account.signup_tab')} onPress={onSwitchToSignup}/>
      </View>
    </View>
  );
}

export function SignupForm({onRegistered, onSwitchToLogin}: {onRegistered: (newsletterOptIn: boolean) => void; onSwitchToLogin: () => void}) {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const {register, completeGoogleAddPassword} = useAccountStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [addingPassword, setAddingPassword] = useState(false);
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState('');
  const {busy, error, setError, run} = useRequest(status => {
    if (status === 409) return t('account.errors.email_taken');
    if (status === 422) return t('account.errors.invalid_input');
    return undefined;
  });

  const doRegister = () => register({name: name.trim(), email: email.trim(), password, locale});

  const submit = () =>
    run(async () => {
      try {
        await doRegister();
      } catch (e) {
        // The email already has a Google account: the password is added to it once the emailed code confirms it
        if (!isGoogleAccountCodeSent(e)) throw e;
        setAddingPassword(true);
        return;
      }
      onRegistered(newsletterOptIn);
    });

  const submitCode = () =>
    run(async () => {
      await completeGoogleAddPassword({email: email.trim(), code: code.trim(), new_password: password});
      onRegistered(newsletterOptIn);
    });

  const resend = () =>
    run(async () => {
      setNotice('');
      try {
        await doRegister();
      } catch (e) {
        if (!isGoogleAccountCodeSent(e)) throw e;
      }
      setNotice(t('account.resent'));
    });

  if (addingPassword) {
    return (
      <View style={styles.form}>
        <Text style={[styles.text, {color: hint}]}>
          {t('account.add_password_intro')} <Text style={{fontFamily: fonts.bold}}>{email.trim()}</Text>. {t('account.add_password_keeps')}
        </Text>
        <Field label={t('account.code')} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={8} onSubmitEditing={submitCode}/>
        <AccountButton busy={busy} label={busy ? t('account.add_password_submitting') : t('account.add_password_submit')} onPress={submitCode} disabled={!code.trim()}/>
        {error ? <Message kind="error">{error}</Message> : null}
        {notice ? <Message kind="notice">{notice}</Message> : null}
        <View style={styles.row}>
          <LinkText label={t('account.resend_code')} onPress={resend}/>
          <Text style={{color: theme.text}}>·</Text>
          <LinkText label={t('account.back')} onPress={() => setAddingPassword(false)}/>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.form}>
      <GoogleButton mode="signup" busy={busy} onError={setError}/>
      <Field label={t('account.name')} value={name} onChangeText={setName} maxLength={200} autoCapitalize="words" autoComplete="name" textContentType="name"/>
      <Field label={t('account.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress"/>
      <Field label={t('account.password')} value={password} onChangeText={setPassword} password maxLength={256} autoComplete="new-password" textContentType="newPassword" hint={t('account.password_hint')}/>
      <SettingToggle label={t('account.newsletter_label')} hint={t('account.newsletter_hint')} value={newsletterOptIn} onChange={setNewsletterOptIn}/>
      <AccountButton busy={busy} label={busy ? t('account.signup_submitting') : t('account.signup_submit')} onPress={submit} disabled={!name.trim() || !email.trim() || password.length < 8}/>
      {error ? <Message kind="error">{error}</Message> : null}
      <View style={styles.row}>
        <Text style={{color: theme.text, fontFamily: fonts.regular}}>{t('account.has_account')}</Text>
        <LinkText label={t('account.login_tab')} onPress={onSwitchToLogin}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {gap: 14},
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap'},
  divider: {textAlign: 'center', fontFamily: fonts.regular, fontSize: 13},
  text: {fontFamily: fonts.regular, fontSize: 14, lineHeight: 20},
});
