import * as Speech from 'expo-speech';
import {Platform} from 'react-native';
import {useSettingsStore} from '@/features/settings/settingsStore';

// The liturgical texts are in Spanish whatever the app language is
export const TTS_LANG = 'es-ES';

/** Speeds offered by the player and its quick settings; the settings page allows any value in between */
export const RATE_STEPS = [0.8, 1, 1.2, 1.5, 2];

export interface TtsVoice {
  value: string;
  label: string;
}

export const TextToSpeechService = {
  isSupported: () => true,

  /** Spanish voices installed on the device; names that repeat get their identifier appended. */
  async getSpanishVoices(): Promise<TtsVoice[]> {
    try {
      const voices = (await Speech.getAvailableVoicesAsync()).filter(voice => voice.language?.toLowerCase().startsWith('es'));
      return voices.map(voice => {
        const repeated = voices.filter(other => other.name === voice.name).length > 1;
        return {value: voice.identifier, label: repeated ? `${voice.name} (${voice.identifier})` : voice.name};
      });
    } catch (error) {
      console.error('Error loading TTS voices:', error);
      return [];
    }
  },

  /** Speaks with the voice, rate and pitch from settings. Resolves when the utterance ends or is stopped. */
  speak(text: string): Promise<void> {
    const {ttsRate, ttsPitch, ttsVoice} = useSettingsStore.getState().settings;
    return new Promise(resolve => {
      Speech.speak(text, {
        language: TTS_LANG,
        rate: ttsRate,
        pitch: ttsPitch,
        voice: ttsVoice || undefined,
        onDone: () => resolve(),
        onStopped: () => resolve(),
        onError: () => resolve(),
      });
    });
  },

  stop: () => Speech.stop(),

  /** Android only: opens the system screen to install voice data */
  async openInstall() {
    if (Platform.OS !== 'android') return;
    const {startActivityAsync} = await import('expo-intent-launcher').catch(() => ({startActivityAsync: undefined}));
    await startActivityAsync?.('com.android.settings.TTS_SETTINGS');
  },
};
