import {createContext, type ReactNode, useContext, useMemo} from 'react';
import {useColorScheme} from 'react-native';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {type Palette, palettes, type ThemeName} from './themes';

const ThemeContext = createContext<Palette>(palettes.paper);

/** Resolves the chosen theme ("system" picks the light/dark variant from the OS appearance). */
export function useResolvedThemeName(): ThemeName {
  const scheme = useColorScheme();
  const {theme, lightVariant, darkVariant} = useSettingsStore(state => state.settings);
  if (theme === 'system') return (scheme === 'dark' ? darkVariant : lightVariant) as ThemeName;
  return theme as ThemeName;
}

export function ThemeProvider({children}: {children: ReactNode}) {
  const name = useResolvedThemeName();
  const palette = useMemo(() => palettes[name] ?? palettes.paper, [name]);
  return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
