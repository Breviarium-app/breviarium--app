import {StyleSheet, Text, View} from 'react-native';
import Slider from '@react-native-community/slider';
import {Ionicons} from '@expo/vector-icons';
import {Hint, SettingBlock, SettingToggle} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useSettings, useSettingsStore} from '../settingsStore';

interface RangeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  start: ReactIcon;
  end: ReactIcon;
}
type ReactIcon = React.ComponentProps<typeof Ionicons>['name'] | 'A-small' | 'A-large';

/** Range with an icon (or a small/large "A") at each end, like ion-range with start/end slots. */
export function RangeSetting({label, value, min, max, step, onChange, start, end}: RangeProps) {
  const theme = useTheme();
  const cap = (kind: ReactIcon, size: number) =>
    kind === 'A-small' || kind === 'A-large'
      ? <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: kind === 'A-small' ? 13 : 22}}>A</Text>
      : <Ionicons name={kind} size={size} color={theme.tabIcon}/>;
  return (
    <View style={styles.range}>
      {cap(start, 18)}
      <Slider
        accessibilityLabel={label}
        style={{flex: 1, height: 36}}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        minimumTrackTintColor={theme.primary}
        maximumTrackTintColor={theme.border}
        thumbTintColor={theme.primary}
        onSlidingComplete={next => { hapticLight(); onChange(Number(next.toFixed(2))); }}
      />
      {cap(end, 18)}
    </View>
  );
}

/** Font size with a preview that uses the same scale as the prayer text. */
export function FontSizeSelector() {
  const {t} = useT();
  const theme = useTheme();
  const {fontSize} = useSettings();
  const update = useSettingsStore(state => state.update);
  return (
    <SettingBlock label={t('settings.font_size')}>
      <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: fontSize * 1.2, lineHeight: fontSize * 1.7}}>{t('settings.sample_text')}</Text>
      <RangeSetting label={t('settings.font_size')} value={fontSize} min={12} max={30} step={1} start="A-small" end="A-large" onChange={value => update({fontSize: value})}/>
    </SettingBlock>
  );
}

export function AutoScrollSelector() {
  const {t} = useT();
  const {showAutoScroll, autoScrollSpeed} = useSettings();
  const update = useSettingsStore(state => state.update);
  return (
    <>
      <SettingToggle
        label={t('settings.show_auto_scroll')}
        hint={t('settings.hints.show_auto_scroll')}
        value={showAutoScroll}
        onChange={value => update({showAutoScroll: value})}
      />
      {showAutoScroll ? (
        <SettingBlock label={t('settings.auto_scroll_speed')}>
          <RangeSetting label={t('settings.auto_scroll_speed')} value={autoScrollSpeed} min={1} max={20} step={1} start="play-outline" end="play-forward-outline" onChange={value => update({autoScrollSpeed: value})}/>
        </SettingBlock>
      ) : null}
    </>
  );
}

export {Hint};

const styles = StyleSheet.create({
  range: {flexDirection: 'row', alignItems: 'center', gap: 10},
});
