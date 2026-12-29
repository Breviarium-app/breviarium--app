import {createContext, type ReactNode, useContext, useMemo} from 'react';
import {useSettings} from '@/features/settings/settingsStore';

/** Reading size derived from the font size setting (the Vue app used fontSize * 1.2 and * 1.7 line height). */
const Scale = createContext({unit: 16.8, lineHeight: 23.8});

export function ReaderScaleProvider({children}: {children: ReactNode}) {
  const {fontSize} = useSettings();
  const value = useMemo(() => ({unit: fontSize * 1.2, lineHeight: fontSize * 1.7}), [fontSize]);
  return <Scale.Provider value={value}>{children}</Scale.Provider>;
}

export const useReaderScale = () => useContext(Scale);
