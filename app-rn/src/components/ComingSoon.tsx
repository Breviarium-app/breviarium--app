import {Stack} from 'expo-router';
import {Text, View} from 'react-native';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

/** Placeholder for screens of the Vue app that are not ported yet. */
export function ComingSoon({title}: {title: string}) {
  const theme = useTheme();
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background, padding: 32}}>
      <Stack.Screen options={{title}}/>
      <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 17, textAlign: 'center', opacity: 0.7}}>
        {title}: pendiente de migrar a React Native.
      </Text>
    </View>
  );
}
