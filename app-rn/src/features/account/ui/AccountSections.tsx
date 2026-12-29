import {useEffect, useState} from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {SettingToggle, useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useAccountStore} from '../accountStore';
import type {Account} from '../backendClient';
import {useRequest} from '../useRequest';
import {AccountButton, Card, Field, Message} from './controls';

export function AccountIdentityCard({account}: {account: Account}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const pictureUrl = useAccountStore(state => state.pictureUrl);
  const method =
    account.has_google && account.has_password
      ? t('account.sign_in_with_both')
      : account.has_google
        ? t('account.sign_in_with_google')
        : t('account.sign_in_with_password');
  return (
    <View style={{marginBottom: 22}}>
      <View style={[styles.identity, {backgroundColor: theme.card}]}>
        {pictureUrl ? <Image source={{uri: pictureUrl}} style={styles.avatar}/> : <Ionicons name="person-circle-outline" size={56} color={theme.tabIcon}/>}
        <View style={{flex: 1, gap: 2}}>
          <Text style={[styles.name, {color: theme.text}]}>{account.name}</Text>
          <Text style={[styles.small, {color: theme.text}]}>{account.email}</Text>
          <Text style={[styles.small, {color: hint}]}>{method}</Text>
        </View>
      </View>
    </View>
  );
}

export function AccountDetails({account}: {account: Account}) {
  const {t} = useT();
  const updateAccount = useAccountStore(state => state.updateAccount);
  const [name, setName] = useState(account.name);
  const [notice, setNotice] = useState('');
  useEffect(() => setName(account.name), [account]);
  const {busy, error, setError, run} = useRequest(status => (status === 422 ? t('account.errors.invalid_details') : undefined));

  const submit = () =>
    run(async () => {
      setNotice('');
      if (!name.trim()) return setError(t('account.errors.name_required'));
      await updateAccount({name: name.trim(), country: account.country ?? '', city: account.city ?? ''});
      setNotice(t('account.saved'));
    });

  return (
    <Card title={t('account.details_title')}>
      <Field label={t('account.name')} value={name} onChangeText={setName} maxLength={200} autoCapitalize="words" autoComplete="name"/>
      <AccountButton busy={busy} label={busy ? t('account.saving') : t('account.save')} onPress={submit}/>
      {error ? <Message kind="error">{error}</Message> : null}
      {notice ? <Message kind="notice">{notice}</Message> : null}
    </Card>
  );
}

export function ChangePasswordForm() {
  const {t} = useT();
  const changePassword = useAccountStore(state => state.changePassword);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [notice, setNotice] = useState('');
  const {busy, error, run} = useRequest(status => {
    if (status === 400) return t('account.errors.wrong_password');
    if (status === 422) return t('account.password_hint');
    return undefined;
  });

  const submit = () =>
    run(async () => {
      setNotice('');
      await changePassword({current_password: current, new_password: next});
      setCurrent('');
      setNext('');
      setNotice(t('account.password_changed'));
    });

  return (
    <Card title={t('account.password_title')}>
      <Field label={t('account.current_password')} value={current} onChangeText={setCurrent} password autoComplete="current-password"/>
      <Field label={t('account.new_password')} value={next} onChangeText={setNext} password maxLength={256} autoComplete="new-password" hint={t('account.password_hint')}/>
      <AccountButton busy={busy} label={busy ? t('account.password_submitting') : t('account.password_submit')} onPress={submit} disabled={!current || next.length < 8}/>
      {error ? <Message kind="error">{error}</Message> : null}
      {notice ? <Message kind="notice">{notice}</Message> : null}
    </Card>
  );
}

export function NewsletterToggle() {
  const {t} = useT();
  const {getNewsletterSubscription, setNewsletterSubscription} = useAccountStore();
  // null until known: showing "off" while it may be on would be wrong, and toggling it would act on a guess
  const [subscribed, setSubscribed] = useState<boolean | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [notice, setNotice] = useState('');
  const {busy, error, run} = useRequest();

  useEffect(() => {
    getNewsletterSubscription().then(setSubscribed).catch(() => setLoadFailed(true));
  }, []);

  const toggle = (next: boolean) => {
    setNotice('');
    void run(async () => {
      const value = await setNewsletterSubscription(next);
      setSubscribed(value);
      setNotice(value ? t('account.newsletter_on') : t('account.newsletter_off'));
    });
  };

  return (
    <View style={{marginBottom: 22, gap: 8}}>
      <Text accessibilityRole="header" style={[styles.title, {opacity: 0.7}]}>{t('account.newsletter_title')}</Text>
      <SettingToggleCard>
        <SettingToggle label={t('account.newsletter_label')} hint={t('account.newsletter_hint')} value={subscribed === true} disabled={subscribed === null || busy} onChange={toggle}/>
      </SettingToggleCard>
      {loadFailed ? <Message kind="error">{t('account.newsletter_load_failed')}</Message> : error ? <Message kind="error">{error}</Message> : null}
      {notice ? <Message kind="notice">{notice}</Message> : null}
    </View>
  );
}

function SettingToggleCard({children}: {children: React.ReactNode}) {
  const theme = useTheme();
  return <View style={{backgroundColor: theme.card, borderRadius: 16, overflow: 'hidden'}}>{children}</View>;
}

export function VerifyEmailStep({email, onVerified}: {email: string; onVerified: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const {verifyEmail, resendVerificationCode} = useAccountStore();
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState('');
  const {busy, error, run} = useRequest(status => (status === 400 ? t('account.errors.code_invalid') : undefined));

  return (
    <View style={[styles.banner, {borderColor: theme.primary, backgroundColor: theme.card}]}>
      <Text style={[styles.name, {color: theme.text}]}>{t('account.verify_title')}</Text>
      <Text style={[styles.small, {color: theme.text}]}>{t('account.verify_intro')} <Text style={{fontFamily: fonts.bold}}>{email}</Text>.</Text>
      <Field label={t('account.code')} value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={8}/>
      <AccountButton
        busy={busy}
        label={busy ? t('account.verifying') : t('account.verify')}
        disabled={!code.trim()}
        onPress={() => run(async () => { await verifyEmail(code.trim()); onVerified(); })}
      />
      {error ? <Message kind="error">{error}</Message> : null}
      {notice ? <Message kind="notice">{notice}</Message> : null}
      <AccountButton secondary busy={busy} label={t('account.resend_code')} onPress={() => run(async () => { setNotice(''); await resendVerificationCode(); setNotice(t('account.resent')); })}/>
    </View>
  );
}

const styles = StyleSheet.create({
  identity: {flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16},
  avatar: {width: 56, height: 56, borderRadius: 28},
  name: {fontFamily: fonts.bold, fontSize: 17},
  small: {fontFamily: fonts.regular, fontSize: 14, lineHeight: 20},
  title: {fontFamily: fonts.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', marginLeft: 6},
  banner: {borderWidth: 1.5, borderRadius: 16, padding: 16, gap: 12, marginBottom: 22},
});
