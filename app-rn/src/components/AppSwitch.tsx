import {Switch, type SwitchProps} from 'react-native';
import {withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

/** Toggle whose knob shares the hue of its track: tinted when off, solid accent when on. */
export function AppSwitch({value, ...props}: Omit<SwitchProps, 'trackColor' | 'thumbColor' | 'ios_backgroundColor'>) {
  const theme = useTheme();
  const track = {false: withAlpha(theme.primary, 0.2), true: withAlpha(theme.primary, 0.5)};
  const thumb = value ? theme.primary : withAlpha(theme.primary, 0.55);
  return (
    <Switch
      {...props}
      value={value}
      trackColor={track}
      thumbColor={thumb}
      // @ts-expect-error react-native-web only
      activeThumbColor={theme.primary}
      ios_backgroundColor={track.false}
    />
  );
}
