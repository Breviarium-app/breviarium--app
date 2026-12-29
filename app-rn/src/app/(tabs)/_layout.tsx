import {NATIVE_TABS} from '@/components/tabbar/nativeTabs';
import {FloatingTabsLayout} from '@/components/tabbar/FloatingTabBar';
import {NativeTabsLayout} from '@/components/tabbar/NativeTabsLayout';

export default function TabsLayout() {
  return NATIVE_TABS ? <NativeTabsLayout/> : <FloatingTabsLayout/>;
}
