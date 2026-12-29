import {ActivityIndicator, View} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';

export function Loading() {
  const theme = useTheme();
  return (
    <View style={{paddingVertical: 48}}>
      <ActivityIndicator color={theme.primary}/>
    </View>
  );
}
