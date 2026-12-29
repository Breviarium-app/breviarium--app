import {useState} from 'react';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {showToast} from '@/lib/toast';
import {useAlertsStore} from './alertsStore';
import type {AlertKey} from './alerts';

/** Shared by the settings card and the prayer page sheet */
export function usePrayerAlerts() {
  const {t} = useT();
  const store = useAlertsStore();
  // Bumped to re-render the toggles when a change is refused, as their value prop didn't change
  const [renderKey, setRenderKey] = useState(0);

  const setEnabled = async (key: AlertKey, enabled: boolean) => {
    hapticLight();
    const applied = await store.setEnabled(key, enabled);
    if (applied) return;
    setRenderKey(value => value + 1);
    showToast(t('alerts.permission_denied'), 3000);
  };

  const setTime = async (key: AlertKey, time: string) => {
    hapticLight();
    await store.setTime(key, time);
  };

  return {store, renderKey, setEnabled, setTime};
}
