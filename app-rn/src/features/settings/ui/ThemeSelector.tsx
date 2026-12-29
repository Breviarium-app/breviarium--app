import {Pressable, StyleSheet, Text, View} from 'react-native';
import Animated, {FadeIn, FadeOut, LinearTransition} from 'react-native-reanimated';
import {Ionicons} from '@expo/vector-icons';
import {SettingBlock} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useSettings, useSettingsStore} from '../settingsStore';

interface Swatch {
  value: string;
  background: string;
  card: string;
  accent: string;
  /** Split background used by "system" */
  gradient?: [string, string];
}

// Miniature of each theme's background, card and accent colours
const PAPER = {value: 'paper', background: '#f5e6d3', card: '#e1d0ba', accent: '#b1773c'};
const LIGHT = {value: 'light', background: '#f8f9fb', card: '#e9ebed', accent: '#be4747'};
const MOON = {value: 'moon', background: '#15202b', card: '#1b2e42', accent: '#4e82b8'};
const DARK = {value: 'dark', background: '#121212', card: '#222222', accent: '#be4747'};
const SYSTEM: Swatch = {value: 'system', background: '#f8f9fb', card: 'rgba(128,128,128,0.35)', accent: '#be4747', gradient: ['#f8f9fb', '#121212']};

const OPTIONS: Swatch[] = [SYSTEM, LIGHT, PAPER, MOON, DARK];
// Used when "system" resolves itself to the OS's light/dark appearance
const LIGHT_VARIANTS: Swatch[] = [PAPER, LIGHT];
const DARK_VARIANTS: Swatch[] = [MOON, DARK];

export function ThemeSelector() {
  const {t} = useT();
  const theme = useTheme();
  const {theme: current, lightVariant, darkVariant} = useSettings();
  const update = useSettingsStore(state => state.update);

  return (
    <>
      <SettingBlock label={t('settings.theme')}>
        <View accessibilityRole="radiogroup" style={styles.themes}>
          {OPTIONS.map(option => {
            const active = current === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{checked: active}}
                onPress={() => { hapticLight(); update({theme: option.value as never}); }}
                style={[styles.option, {borderColor: active ? theme.primary : 'transparent'}]}>
                <View style={[styles.swatch, {backgroundColor: option.background}]}>
                  {option.gradient ? <View style={[styles.half, {backgroundColor: option.gradient[1]}]}/> : null}
                  <View style={[styles.swatchCard, {backgroundColor: option.card}]}/>
                  <View style={[styles.swatchDot, {backgroundColor: option.accent}]}/>
                </View>
                <Text numberOfLines={1} style={[styles.name, {color: theme.text, fontFamily: active ? fonts.bold : fonts.regular}]}>{t(option.value)}</Text>
              </Pressable>
            );
          })}
        </View>
      </SettingBlock>
      {current === 'system' ? (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(120)} layout={LinearTransition}>
          <VariantList
            label={t('settings.customize_light_theme')}
            options={LIGHT_VARIANTS}
            value={lightVariant}
            onChange={value => update({lightVariant: value})}
          />
          <VariantList
            label={t('settings.customize_dark_theme')}
            options={DARK_VARIANTS}
            value={darkVariant}
            onChange={value => update({darkVariant: value})}
          />
        </Animated.View>
      ) : null}
    </>
  );
}

function VariantList({label, options, value, onChange}: {label: string; options: Swatch[]; value: string; onChange: (value: string) => void}) {
  const {t} = useT();
  const theme = useTheme();
  return (
    <SettingBlock label={label}>
      <View accessibilityRole="radiogroup" style={{gap: 6}}>
        {options.map(option => {
          const active = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{checked: active}}
              onPress={() => { hapticLight(); onChange(option.value); }}
              style={[styles.variant, {borderColor: active ? theme.primary : theme.border}]}>
              <View style={[styles.variantSwatch, {backgroundColor: option.background}]}>
                <View style={[styles.variantDot, {backgroundColor: option.accent}]}/>
              </View>
              <Text style={[styles.variantName, {color: theme.text}]}>{t(option.value)}</Text>
              {active ? <Ionicons name="checkmark" size={20} color={theme.primary}/> : null}
            </Pressable>
          );
        })}
      </View>
    </SettingBlock>
  );
}

const styles = StyleSheet.create({
  themes: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  option: {width: '18%', minWidth: 58, flexGrow: 1, alignItems: 'center', gap: 6, padding: 6, borderRadius: 14, borderWidth: 2},
  swatch: {width: '100%', aspectRatio: 1, borderRadius: 10, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(128,128,128,0.4)'},
  half: {position: 'absolute', top: 0, right: 0, bottom: 0, width: '50%'},
  swatchCard: {position: 'absolute', left: 6, right: 6, bottom: 6, height: '34%', borderRadius: 5},
  swatchDot: {position: 'absolute', top: 7, left: 7, width: 9, height: 9, borderRadius: 5},
  name: {fontSize: 12.5},
  variant: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 12, borderWidth: 1.5},
  variantSwatch: {width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(128,128,128,0.5)'},
  variantDot: {width: 10, height: 10, borderRadius: 5},
  variantName: {flex: 1, fontFamily: fonts.regular, fontSize: 15},
});
