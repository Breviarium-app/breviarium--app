import {useEffect} from 'react';
import {activateKeepAwakeAsync, deactivateKeepAwake} from 'expo-keep-awake';
import {useSettings} from '@/features/settings/settingsStore';

const TAG = 'breviarium-setting';

/** Keeps the screen on while the app is open when the setting is enabled. */
export function useKeepAwakeSetting() {
  const {keepAwake} = useSettings();
  useEffect(() => {
    if (keepAwake) activateKeepAwakeAsync(TAG).catch(() => undefined);
    else void deactivateKeepAwake(TAG).catch(() => undefined);
    return () => void deactivateKeepAwake(TAG).catch(() => undefined);
  }, [keepAwake]);
}
