import {type ReactNode} from 'react';
import {Platform, type StyleProp, View, type ViewProps, type ViewStyle} from 'react-native';
import {GlassView, isLiquidGlassAvailable} from 'expo-glass-effect';

// Checked once: it does not change while the app runs. Older iOS, Android and web use the fallback.
export const HAS_GLASS = Platform.OS === 'ios' && isLiquidGlassAvailable();

interface Props extends Pick<ViewProps, 'accessibilityRole' | 'accessibilityLabel' | 'pointerEvents'> {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Plain background used where there is no Liquid Glass */
  fallbackColor: string;
  /** Colour the glass takes on (iOS 26+) */
  tintColor?: string;
  /** The glass reacts to touches; for surfaces that are tapped */
  interactive?: boolean;
}

/** iOS 26 Liquid Glass surface, or a flat coloured view elsewhere. */
export function GlassSurface({children, style, fallbackColor, tintColor, interactive, ...rest}: Props) {
  if (HAS_GLASS) {
    return <GlassView {...rest} glassEffectStyle="regular" tintColor={tintColor} isInteractive={interactive} style={style}>{children}</GlassView>;
  }
  return <View {...rest} style={[style, {backgroundColor: fallbackColor}]}>{children}</View>;
}
