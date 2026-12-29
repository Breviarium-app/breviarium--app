import {create} from 'zustand';
import type {NativeScrollEvent, NativeSyntheticEvent} from 'react-native';

/** Whether the floating tab bar is shown. Reading screens hide it while scrolling down. */
export const useTabbarStore = create<{visible: boolean; setVisible: (visible: boolean) => void}>(set => ({
  visible: true,
  setVisible: visible => set({visible}),
}));

const THRESHOLD = 10;

/** `onScroll` handler for secondary/reading screens: hides the bar on scroll down, shows it on scroll up. */
export function createTabbarScrollHandler() {
  let last = 0;
  let lastInset = 0;
  return (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const {contentOffset, contentInset} = event.nativeEvent;
    const y = Math.max(contentOffset.y, 0);
    // The native tab bar changes the scroll view's bottom inset when it collapses or expands, and iOS nudges the
    // offset with it: that is not the person scrolling, so it must not flip the state back.
    const inset = contentInset?.bottom ?? 0;
    if (inset !== lastInset) {
      lastInset = inset;
      last = y;
      return;
    }
    const delta = y - last;
    if (Math.abs(delta) > THRESHOLD) {
      useTabbarStore.getState().setVisible(delta < 0 || y < 40);
      last = y;
    }
  };
}
