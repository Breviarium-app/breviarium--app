import {Platform} from 'react-native';

/**
 * The iOS 26 bar is the system one (Liquid Glass, collapses into a small circle on scroll); everywhere else the app
 * draws its own floating bar. Decided by the OS version, as the system bar is used whenever it exists, whether or
 * not the glass effect itself is available.
 */
export const NATIVE_TABS = Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) >= 26;

const COLLAPSED_BELOW = 50;
const OPEN_BAR_HEIGHT = 83;

/**
 * `scrollHidden` is the scroll-direction guess (the bar collapses on scroll down); the safe area inset is a second
 * signal for when the bar collapses without our scroll handler seeing it. Either one means collapsed.
 */
export function nativeTabsClearance(insetBottom: number, scrollHidden = false) {
  const collapsed = scrollHidden || insetBottom < COLLAPSED_BELOW;
  const open = Math.max(insetBottom, OPEN_BAR_HEIGHT) + 12;
  return {
    collapsed,
    /** Bottom offset for small controls that sit above an open bar, or on the line of the collapsed circle */
    controls: collapsed ? 16 : open,
    /** Bottom offset for wide panels, which stay above the collapsed circle as well */
    panels: collapsed ? 76 : open,
  };
}

/** Bottom padding of scrolling screens: the floating bar needs room, the system bar insets the content itself. */
export const TAB_PADDING = NATIVE_TABS ? 24 : 140;
