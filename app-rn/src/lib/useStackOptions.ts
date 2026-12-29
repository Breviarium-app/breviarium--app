import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

/** Header look shared by the stack of every tab (large translucent glass header on iOS 26). */
export function useStackOptions() {
  const theme = useTheme();
  return {
    headerTintColor: theme.primary,
    headerTitleStyle: {color: theme.text, fontFamily: fonts.bold},
    headerStyle: {backgroundColor: theme.background},
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal' as const,
    contentStyle: {backgroundColor: theme.background},
  };
}
