import {Platform} from 'react-native';

/**
 * The iOS 26 bar is the system one (Liquid Glass, collapses into a small circle on scroll); everywhere else the app
 * draws its own floating bar. Decided by the OS version, as the system bar is used whenever it exists, whether or
 * not the glass effect itself is available.
 */
export const NATIVE_TABS = Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) >= 26;
