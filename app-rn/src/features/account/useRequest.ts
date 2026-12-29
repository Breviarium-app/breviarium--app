import {useState} from 'react';
import {useT} from '@/i18n';
import {ApiError} from './backendClient';

/** Runs an async request, tracking a busy/error pair. `messageFor` maps an HTTP status to a specific message. */
export function useRequest(messageFor: (status: number) => string | undefined = () => undefined) {
  const {t} = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (request: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await request();
    } catch (e) {
      if (e instanceof ApiError) setError(messageFor(e.status) ?? (e.status === 429 ? t('account.errors.too_many') : t('account.errors.generic')));
      else setError(t('account.errors.network'));
    } finally {
      setBusy(false);
    }
  };

  return {busy, error, setError, run};
}
