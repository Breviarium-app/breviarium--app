import {useEffect, useState} from 'react';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Hint, SettingBlock, SettingToggle} from '@/components/settings/rows';
import {translate, useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {TextToSpeechService, type TtsVoice} from '@/lib/tts';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useSettings, useSettingsStore} from '../settingsStore';
import {RangeSetting} from './ReadingSettings';

export function TtsSettings() {
  const {t} = useT();
  const theme = useTheme();
  const {showTextToSpeech, ttsFloatingButton, ttsVoice, ttsRate, ttsPitch} = useSettings();
  const update = useSettingsStore(state => state.update);
  const isSupported = TextToSpeechService.isSupported();
  const isAndroid = Platform.OS === 'android';
  const [voices, setVoices] = useState<TtsVoice[]>([]);

  useEffect(() => {
    if (isSupported) void TextToSpeechService.getSpanishVoices().then(setVoices);
    // Stop the sample if the user leaves while it's playing
    return () => {
      if (isSupported) void TextToSpeechService.stop();
    };
  }, [isSupported]);

  const testVoice = async () => {
    hapticLight();
    try {
      // The sample is spoken in Spanish like the prayers, whatever the app language
      await TextToSpeechService.speak(translate('es', 'settings.sample_text'));
    } catch (error) {
      console.error('Error testing TTS voice:', error);
    }
  };

  return (
    <>
      <SettingToggle
        label={t('settings.show_text_to_speech')}
        hint={isSupported ? t('settings.hints.show_text_to_speech') : t('settings.hints.tts_unsupported')}
        value={showTextToSpeech}
        disabled={!isSupported}
        onChange={value => update({showTextToSpeech: value})}
      />
      {isSupported && showTextToSpeech ? (
        <>
          <SettingToggle
            label={t('settings.tts_floating_button')}
            hint={t('settings.hints.tts_floating_button')}
            value={ttsFloatingButton}
            onChange={value => update({ttsFloatingButton: value})}
          />
          <SettingBlock label={t('settings.tts_voice')}>
            <View style={styles.voices}>
              {[{value: '', label: t('settings.tts_voice_default')}, ...voices].map(voice => {
                const active = ttsVoice === voice.value;
                return (
                  <Pressable
                    key={voice.value || 'default'}
                    accessibilityRole="radio"
                    accessibilityState={{checked: active}}
                    onPress={() => { hapticLight(); update({ttsVoice: voice.value}); }}
                    style={[styles.voice, {borderColor: active ? theme.primary : theme.border}]}>
                    <Text style={[styles.voiceName, {color: theme.text}]} numberOfLines={1}>{voice.label}</Text>
                    {active ? <Ionicons name="checkmark" size={18} color={theme.primary}/> : null}
                  </Pressable>
                );
              })}
            </View>
            <Hint>{t('settings.hints.tts_voice')}</Hint>
          </SettingBlock>
          <SettingBlock label={t('settings.tts_rate')} value={`${ttsRate.toFixed(1)}×`}>
            <RangeSetting label={t('settings.tts_rate')} value={ttsRate} min={0.5} max={2} step={0.1} start="play-outline" end="play-forward-outline" onChange={value => update({ttsRate: value})}/>
          </SettingBlock>
          <SettingBlock label={t('settings.tts_pitch')} value={ttsPitch.toFixed(1)}>
            <RangeSetting label={t('settings.tts_pitch')} value={ttsPitch} min={0.5} max={2} step={0.1} start="chevron-down-outline" end="chevron-up-outline" onChange={value => update({ttsPitch: value})}/>
          </SettingBlock>
          <SettingBlock>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={testVoice} style={[styles.button, {borderColor: theme.primary}]}>
                <Ionicons name="volume-high-outline" size={18} color={theme.primary}/>
                <Text style={[styles.buttonText, {color: theme.primary}]}>{t('settings.tts_test')}</Text>
              </Pressable>
              {isAndroid ? (
                <Pressable accessibilityRole="button" onPress={() => void TextToSpeechService.openInstall()} style={styles.button}>
                  <Ionicons name="download-outline" size={18} color={theme.primary}/>
                  <Text style={[styles.buttonText, {color: theme.primary}]}>{t('settings.tts_install')}</Text>
                </Pressable>
              ) : null}
            </View>
            {isAndroid ? <Hint>{t('settings.hints.tts_install')}</Hint> : null}
          </SettingBlock>
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  voices: {gap: 6},
  voice: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9},
  voiceName: {flex: 1, fontFamily: fonts.regular, fontSize: 14.5},
  actions: {flexDirection: 'row', flexWrap: 'wrap', gap: 10},
  button: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: 'transparent'},
  buttonText: {fontFamily: fonts.bold, fontSize: 14},
});
