import {Platform} from 'react-native';
import {FloatingTabsLayout} from '@/components/tabbar/FloatingTabBar';
import {NativeTabsLayout} from '@/components/tabbar/NativeTabsLayout';

/** The iOS 26 Liquid Glass bar is the system one; everywhere else the app draws its own floating bar. */
const HAS_LIQUID_GLASS = Platform.OS === 'ios' && Number.parseInt(String(Platform.Version), 10) >= 26;

export default function TabsLayout() {
  return HAS_LIQUID_GLASS ? <NativeTabsLayout/> : <FloatingTabsLayout/>;
}
