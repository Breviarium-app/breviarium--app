import {Platform} from 'react-native';

/**
 * The iOS 26 bar is the system one (Liquid Glass, collapses into a small circle on scroll); everywhere else the app
 * draws its own floating bar. Decided by the OS version, as the system bar is used whenever it exists, whether or
 * not the glass effect itself is available.
 */
export const NATIVE_TABS = Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) >= 26;

/**
 * Inside a native tabs screen the safe area bottom inset already includes the tab bar (about 83pt while it is
 * open, less once it collapses into its circle), so floating elements are placed relative to it and need no
 * scroll heuristics to know where the bar is.
 */
const COLLAPSED_BELOW = 50;

export function nativeTabsClearance(insetBottom: number) {
  const collapsed = insetBottom < COLLAPSED_BELOW;
  return {
    collapsed,
    /** Bottom offset for small controls that sit above an open bar, or on the line of the collapsed circle */
    controls: collapsed ? 16 : insetBottom + 12,
    /** Bottom offset for wide panels, which stay above the collapsed circle as well */
    panels: collapsed ? 76 : insetBottom + 12,
  };
}

/** Bottom padding of scrolling screens: the floating bar needs room, the system bar insets the content itself. */
export const TAB_PADDING = NATIVE_TABS ? 24 : 140;
