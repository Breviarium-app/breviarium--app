import * as Haptics from 'expo-haptics';
import {Platform} from 'react-native';
import {useSettingsStore} from '@/features/settings/settingsStore';

/** Light tap feedback, only when the user turned vibration on in settings. */
export const hapticLight = () => {
  if (Platform.OS === 'web' || !useSettingsStore.getState().settings.hapticsActive) return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
};
